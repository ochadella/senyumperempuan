// Penyimpanan lokal (prototype): satu file JSON di private/. Ganti dengan database sebelum online.
import { readFile, writeFile, rename, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';

const dir = () => process.env.DATA_DIR || path.join(process.cwd(), 'private');
const empty = () => ({ users: [], events: [], regs: [], ledger: [], settings: { payInfo: '', qris: '' } });
let queue = Promise.resolve();

export async function read() {
  try {
    return { ...empty(), ...JSON.parse(await readFile(path.join(dir(), 'state.json'), 'utf8')) };
  } catch (e) {
    if (e.code === 'ENOENT') return empty();
    throw e;
  }
}

// Semua perubahan diantrekan supaya kuota tidak bisa ditembus oleh pendaftar bersamaan.
export function update(fn) {
  const run = queue.then(async () => {
    const state = await read();
    const result = await fn(state);
    await mkdir(dir(), { recursive: true });
    const tmp = path.join(dir(), 'state.tmp');
    await writeFile(tmp, JSON.stringify(state, null, 2));
    await rename(tmp, path.join(dir(), 'state.json'));
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

export async function saveFile(name, buffer) {
  await mkdir(path.join(dir(), 'uploads'), { recursive: true });
  await writeFile(path.join(dir(), 'uploads', name), buffer);
}
export const loadFile = (name) => readFile(path.join(dir(), 'uploads', path.basename(name)));
export const removeFile = (name) => unlink(path.join(dir(), 'uploads', path.basename(name))).catch(() => {});
