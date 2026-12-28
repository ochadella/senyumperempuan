import { readFile, writeFile, rename, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { AppError } from './rules.mjs';

const dir = () => process.env.DATA_DIR || path.join(process.cwd(), 'private');
const empty = () => ({ users: [], events: [], regs: [], ledger: [], settings: { payInfo: '', qris: '' } });
let queue = Promise.resolve();

const online = () => {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.SUPABASE_SECRET_KEY;
  if (url && key) return { url, key };
  if (process.env.VERCEL) throw new AppError('SUPABASE_URL dan SUPABASE_SECRET_KEY belum diisi di Vercel', 503);
  return null;
};

async function minta(db, alamat, { headers = {}, ...opsi } = {}) {
  const res = await fetch(db.url + alamat, {
    ...opsi,
    cache: 'no-store',
    headers: { apikey: db.key, Authorization: `Bearer ${db.key}`, ...headers },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res;
}

async function baris(db) {
  const [ada] = await (await minta(db, '/rest/v1/app_state?id=eq.1&select=data,versi')).json();
  if (!ada) throw new Error('Tabel app_state belum berisi baris id 1');
  return ada;
}

async function bacaFile() {
  try {
    return { ...empty(), ...JSON.parse(await readFile(path.join(dir(), 'state.json'), 'utf8')) };
  } catch (e) {
    if (e.code === 'ENOENT') return empty();
    throw e;
  }
}

export async function read() {
  const db = online();
  return db ? { ...empty(), ...(await baris(db)).data } : bacaFile();
}

async function ubahOnline(db, fn) {
  for (let coba = 0; coba < 25; coba++) {
    const { data, versi } = await baris(db);
    const state = { ...empty(), ...data };
    const result = await fn(state);
    const res = await minta(db, `/rest/v1/app_state?id=eq.1&versi=eq.${versi}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ data: state, versi: versi + 1 }),
    });
    if ((await res.json()).length) return result;
    await new Promise((r) => setTimeout(r, Math.random() * Math.min(1000, 50 * (coba + 1))));
  }
  throw new Error('Data sedang ramai diubah, coba lagi');
}

async function ubahFile(fn) {
  const state = await bacaFile();
  const result = await fn(state);
  await mkdir(dir(), { recursive: true });
  const tmp = path.join(dir(), 'state.tmp');
  await writeFile(tmp, JSON.stringify(state, null, 2));
  await rename(tmp, path.join(dir(), 'state.json'));
  return result;
}

export function update(fn) {
  const run = queue.then(() => {
    const db = online();
    return db ? ubahOnline(db, fn) : ubahFile(fn);
  });
  queue = run.catch(() => {});
  return run;
}

const objek = (name) => `/storage/v1/object/berkas/${encodeURIComponent(path.basename(name))}`;
const jenis = { jpg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

export async function saveFile(name, buffer) {
  const db = online();
  if (db) {
    await minta(db, objek(name), { method: 'POST', headers: { 'Content-Type': jenis[name.split('.').pop()] || 'application/octet-stream' }, body: buffer });
    return;
  }
  await mkdir(path.join(dir(), 'uploads'), { recursive: true });
  await writeFile(path.join(dir(), 'uploads', name), buffer);
}

export async function loadFile(name) {
  const db = online();
  if (db) return Buffer.from(await (await minta(db, objek(name))).arrayBuffer());
  return readFile(path.join(dir(), 'uploads', path.basename(name)));
}

export async function removeFile(name) {
  const db = online();
  if (db) return void (await minta(db, objek(name), { method: 'DELETE' }).catch(() => {}));
  await unlink(path.join(dir(), 'uploads', path.basename(name))).catch(() => {});
}
