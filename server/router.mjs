import { randomUUID, randomBytes } from 'node:crypto';
import * as store from './store.mjs';
import * as auth from './auth.mjs';
import * as otp from './otp.mjs';
import { AppError, fail, register, review, attend, finance, taken, terimaDonasi, closedReason, addDays, today } from './rules.mjs';

const MAX = 2 * 1024 * 1024;
const tries = new Map();
const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
const secure = () => (process.env.APP_URL?.startsWith('https') ? '; Secure' : '');
const cookie = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure()}`;
const session = (user) => ({ 'Set-Cookie': cookie('sp_session', auth.token({ id: user.id, role: user.role }), 604800) });
const getCookie = (req, name) => req.headers.get('cookie')?.match(new RegExp(`(?:^|; )${name}=([^;]+)`))?.[1];

const text = (v, label, max = 200, required = true) => {
  const s = String(v ?? '').trim();
  if (required && !s) fail(`${label} wajib diisi`);
  if (s.length > max) fail(`${label} terlalu panjang`);
  return s;
};
const hp = (v) => {
  const s = text(v, 'No. HP', 20);
  return /^[0-9+ -]{9,20}$/.test(s) ? s : fail('No. HP tidak valid');
};
const num = (v, label) => {
  const n = Number(v || 0);
  if (!Number.isInteger(n) || n < 0 || n > 1e12) fail(`${label} tidak valid`);
  return n;
};
const date = (v, label) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) ? v : fail(`${label} tidak valid`));
const url = (v, label) => {
  const s = text(v, label, 500, false);
  if (s && !/^https?:\/\//i.test(s)) fail(`${label} harus diawali https://`);
  return s;
};

// Hanya terima JPG/PNG asli (dicek dari isi file, bukan nama).
const daftar = (v, label) =>
  text(v, label, 600, false).split('\n').map((b) => b.trim()).filter(Boolean).map((b) => {
    const m = /^(.+?)\s*[=:]\s*(?:Rp)?\s*([\d.]+)$/i.exec(b);
    if (!m) fail(label + ' ditulis per baris, contoh: Nama = 50000');
    return [m[1], num(m[2].replace(/\./g, ''), label)];
  });

async function saveDoc(dataUrl) {
  const buf = Buffer.from(String(dataUrl).split(',')[1] || '', 'base64');
  if (!buf.length) fail('Upload berkas PDF atau DOC dulu');
  if (buf.length > MAX) fail('Ukuran berkas maksimal 2 MB');
  const awal = buf.subarray(0, 4).toString('hex');
  const ext = awal === '25504446' ? 'pdf' : awal === 'd0cf11e0' ? 'doc' : awal === '504b0304' ? 'docx' : fail('Berkas harus PDF atau DOC');
  const name = `${randomUUID()}.${ext}`;
  await store.saveFile(name, buf);
  return name;
}

async function saveImage(dataUrl) {
  const m = /^data:image\/(?:jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl));
  if (!m) fail('Gambar harus JPG atau PNG');
  const buf = Buffer.from(m[1], 'base64');
  if (buf.length > MAX) fail('Ukuran gambar maksimal 2 MB');
  const ext = buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'jpg'
    : buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? 'png' : fail('Isi file bukan gambar');
  const name = `${randomUUID()}.${ext}`;
  await store.saveFile(name, buf);
  return name;
}
const image = async (name) => new Response(await store.loadFile(name), {
  headers: { 'Content-Type': name.endsWith('png') ? 'image/png' : 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
});

function publicUser(u) { const { password, ...rest } = u; return rest; }
const perluGmail = (u) => !u.gmail && !u.google && !/@gmail\.com$/i.test(u.email);
const cari = (s, email) => s.users.find((u) => u.email === email || u.gmail === email);
const dipakai = (s, email) => email === process.env.ADMIN_EMAIL?.toLowerCase() || !!cari(s, email);
const gmailValid = (v) => {
  const s = text(v, 'Gmail').toLowerCase();
  return /^[a-z0-9.+_-]+@gmail\.com$/.test(s) ? s : fail('Isi alamat Gmail, contoh nama@gmail.com');
};

function snapshot(state, user) {
  const admin = user?.role === 'admin';
  const mine = user ? state.regs.filter((r) => r.userId === user.id) : [];
  const events = state.events.filter((e) => !e.dihapus && (admin || e.status !== 'canceled')).map((e) => {
    const reg = mine.find((r) => r.eventId === e.id);
    const { waLink, docLink, materialLink, ...open } = e;
    return {
      ...open,
      ...(admin || (reg?.status === 'confirmed') ? { waLink } : {}),
      ...(admin || reg?.attendedAt ? { docLink, materialLink } : {}),
      filled: taken(state, e.id), closed: closedReason(state, e),
      grup: (e.grup || []).map((g) => ({ ...g, isi: taken(state, e.id, g.nama) })),
    };
  }).sort((a, b) => a.date.localeCompare(b.date));
  return {
    user: user || null, events,
    myRegs: mine.map(({ proof, ...r }) => r),
    settings: { payInfo: state.settings.payInfo, hasQris: !!state.settings.qris },
    google: !!process.env.GOOGLE_CLIENT_ID,
    ...(user ? { totalDonasi: state.regs.filter((r) => r.status === 'confirmed').reduce((n, r) => n + (r.donasi || 0), 0) + (state.donasiKampanye || []).filter((d) => d.status === 'masuk').reduce((n, d) => n + d.jumlah, 0) } : {}),
    campaigns: (state.campaigns || []).filter((c) => !c.dihapus && (admin || c.aktif)).map(({ foto, ...c }) => ({ ...c, hasFoto: !!foto, versi: foto ? foto.slice(0, 8) : '' })),
    testimoni: state.regs.filter((r) => r.tampil && r.rating && r.feedback).slice(-6).reverse().map((r) => ({
      rating: r.rating, feedback: r.feedback, buket: r.buket || [], pita: r.pita || '',
      name: r.anonymous ? 'Anonim' : state.users.find((u) => u.id === r.userId)?.name || 'Peserta',
      event: state.events.find((e) => e.id === r.eventId)?.title || '',
    })),
    ...(admin ? {
      regs: state.regs.map(({ proof, rating, feedback, anonymous, ...r }) => ({ ...r, hasProof: !!proof, user: publicUser(state.users.find((u) => u.id === r.userId) || {}) })),
      users: state.users.map(publicUser), pesan: state.settings.pesanIngat || '', ledger: state.ledger, hitung: state.hitung || {}, finance: finance(state), joins: state.joins || [],
      donasiMasuk: (state.donasiKampanye || []).map(({ proof, ...d }) => ({ ...d, judul: state.campaigns?.find((c) => c.id === d.campaignId)?.judul || '' })),
      reviews: state.regs.filter((r) => r.rating).map((r) => ({ eventId: r.eventId, rating: r.rating, feedback: r.feedback, name: r.anonymous ? 'Anonim' : state.users.find((u) => u.id === r.userId)?.name || '' }))
        // yang ada sarannya tampil dulu
        .sort((a, b) => Number(!!b.feedback) - Number(!!a.feedback)),
    } : {}),
  };
}

const emailAdmin = () =>
  String(process.env.ADMIN_EMAIL).includes('@') ? process.env.ADMIN_EMAIL : process.env.SMTP_USER || process.env.ADMIN_EMAIL;

async function currentUser(req, state) {
  const data = auth.readToken(getCookie(req, 'sp_session'));
  if (!data) return null;
  if (data.id === 'admin') return { id: 'admin', role: 'admin', name: state.settings.namaAdmin || 'Admin', email: process.env.ADMIN_EMAIL, emailKode: emailAdmin(), punyaSandi: true, foto: state.settings.fotoAdmin, sampul: state.settings.sampulAdmin };
  const u = state.users.find((x) => x.id === data.id);
  return u ? { ...publicUser(u), punyaSandi: !!u.password, perluGmail: perluGmail(u), emailKode: u.gmail || u.email } : null;
}

async function google(req, step, origin) {
  const id = process.env.GOOGLE_CLIENT_ID, secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!id || !secret) fail('Login Google belum dikonfigurasi', 404);
  const redirect = `${origin}/api/auth/google/callback`;
  if (step === 'start') {
    const state = randomBytes(16).toString('hex');
    const mode = new URL(req.url).searchParams.get('mode') === 'daftar' ? 'daftar' : 'masuk';
    const q = new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: 'code', scope: 'openid email profile', state });
    return new Response(null, { status: 302, headers: { Location: `https://accounts.google.com/o/oauth2/v2/auth?${q}`, 'Set-Cookie': cookie('sp_oauth', `${state}.${mode}`, 600) } });
  }
  const q = new URL(req.url).searchParams;
  const [simpan, mode] = String(getCookie(req, 'sp_oauth') || '').split('.');
  if (!q.get('state') || q.get('state') !== simpan) fail('Sesi Google kedaluwarsa, coba lagi');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ code: q.get('code') || '', client_id: id, client_secret: secret, redirect_uri: redirect, grant_type: 'authorization_code' }),
  });
  const data = await res.json();
  if (!data.id_token) fail('Login Google gagal');
  // Token diterima langsung dari server Google lewat HTTPS.
  const claim = JSON.parse(Buffer.from(data.id_token.split('.')[1], 'base64url').toString());
  if (claim.aud !== id || !claim.email_verified) fail('Akun Google tidak valid');
  const user = await store.update((s) => {
    const email = claim.email.toLowerCase();
    const ada = cari(s, email);
    if (mode !== 'daftar') return ada || null;
    if (dipakai(s, email)) return null;
    const u = { id: randomUUID(), createdAt: new Date().toISOString(), role: 'peserta', name: claim.name || email, email, google: true, address: '', phone: '', password: '' };
    s.users.push(u);
    return u;
  });
  if (!user) return new Response(null, { status: 302, headers: { Location: `${origin}/?galat=${mode === 'daftar' ? 'sudah' : 'belum'}` } });
  return new Response(null, { status: 302, headers: { Location: origin, ...session(user) } });
}

export async function handle(req, parts) {
  const route = parts.join('/');
  const origin = process.env.APP_URL || new URL(req.url).origin;
  try {
    if (route === 'auth/google/start') return await google(req, 'start', origin);
    if (route === 'auth/google/callback') return await google(req, 'callback', origin);

    const state = await store.read();
    const user = await currentUser(req, state);
    const needUser = () => user || fail('Silakan login dulu', 401);
    const needAdmin = () => (needUser().role === 'admin' ? user : fail('Khusus admin', 403));

    if (req.method === 'GET') {
      if (route === 'data') return json(snapshot(state, user));
      if (parts[0] === 'img') {
        const event = state.events.find((e) => e.id === parts[1]);
        const nama = event && [event.photo, ...(event.fotos || [])][Number(new URL(req.url).searchParams.get('n')) || 0];
        return nama ? await image(nama) : fail('Tidak ada foto', 404);
      }
      if (parts[0] === 'foto') {
        const nama = needUser()[parts[1] === 'sampul' ? 'sampul' : 'foto'];
        return nama ? await image(nama) : fail('Belum ada foto', 404);
      }
      if (parts[0] === 'kampanye') {
        const c = (state.campaigns || []).find((x) => x.id === parts[1] && !x.dihapus);
        return c?.foto ? await image(c.foto) : fail('Tidak ada foto', 404);
      }
      if (parts[0] === 'donasi-bukti') {
        needAdmin();
        const d = (state.donasiKampanye || []).find((x) => x.id === parts[1]);
        return d?.proof ? await image(d.proof) : fail('Bukti tidak ada', 404);
      }
      if (route === 'qris') return state.settings.qris ? await image(state.settings.qris) : fail('Belum ada QRIS', 404);
      if (parts[0] === 'berkas') {
        needAdmin();
        const j = (state.joins || []).find((x) => x.id === parts[1]);
        if (!j?.file) fail('Berkas tidak ada', 404);
        return new Response(await store.loadFile(j.file), {
          headers: { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="berkas.${j.file.split('.').pop()}"`, 'X-Content-Type-Options': 'nosniff' },
        });
      }
      if (parts[0] === 'proof') {
        needAdmin();
        const reg = state.regs.find((r) => r.id === parts[1]);
        return reg?.proof ? await image(reg.proof) : fail('Bukti tidak ada', 404);
      }
      fail('Tidak ditemukan', 404);
    }

    if (!req.headers.get('content-type')?.startsWith('application/json')) fail('Format permintaan salah', 415);
    if (Number(req.headers.get('content-length') || 0) > MAX * 1.5) fail('Ukuran gambar maksimal 2 MB', 413);
    const body = await req.json();

    if (route === 'logout') return json({ ok: true }, 200, { 'Set-Cookie': cookie('sp_session', '', 0) });

    if (route === 'login') {
      const email = text(body.email, 'Email').toLowerCase();
      const password = text(body.password, 'Password');
      const t = tries.get(email);
      if (t && t.n >= 8 && Date.now() - t.at < 9e5) fail('Terlalu banyak percobaan. Coba lagi 15 menit.', 429);
      const found = auth.isAdminLogin(email, password, state.settings.sandiAdmin) ? { id: 'admin', role: 'admin' }
        : state.users.find((u) => (u.email === email || u.gmail === email) && auth.verify(password, u.password));
      if (!found) {
        tries.set(email, { n: t && Date.now() - t.at < 9e5 ? t.n + 1 : 1, at: Date.now() });
        fail('Email atau password salah', 401);
      }
      tries.delete(email);
      return json({ ok: true, role: found.role }, 200, session(found));
    }

    if (route === 'signup/code' || route === 'forgot/code' || route === 'forgot/reset') {
      const email = text(body.email, 'Email').toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) fail('Email tidak valid');
      const ada = !!cari(state, email);
      if (route === 'signup/code') {
        if (dipakai(state, email)) fail('Email sudah terdaftar');
        await otp.kirim(email, 'daftar');
        return json({ ok: true });
      }
      if (route === 'forgot/code') {
        await otp.kirim(email, 'lupa', ada);
        return json({ ok: true });
      }
      if (String(body.password || '').length < 8) fail('Password minimal 8 karakter');
      await otp.cek(email, 'lupa', body.code);
      const u = await store.update((s) => {
        const found = cari(s, email) || fail('Akun tidak ditemukan', 404);
        found.password = auth.hash(String(body.password));
        delete s.otp[`lupa:${email}`];
        return found;
      });
      tries.delete(email);
      return json({ ok: true }, 200, session(u));
    }

    if (route === 'signup') {
      await otp.cek(text(body.email, 'Email').toLowerCase(), 'daftar', body.code);
      const u = await store.update((s) => {
        const email = text(body.email, 'Email').toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) fail('Email tidak valid');
        if (dipakai(s, email)) fail('Email sudah terdaftar');
        if (String(body.password || '').length < 8) fail('Password minimal 8 karakter');
        const nu = { id: randomUUID(), createdAt: new Date().toISOString(), role: 'peserta', name: text(body.name, 'Nama', 100), email, address: text(body.address, 'Alamat', 300), phone: hp(body.phone), password: auth.hash(String(body.password)) };
        s.users.push(nu);
        delete s.otp[`daftar:${email}`];
        return nu;
      });
      return json({ ok: true }, 200, session(u));
    }

    if (route === 'admin/add' || route === 'admin/role') {
      if (needUser().id !== 'admin') fail('Khusus admin utama', 403);
      await store.update((s) => {
        if (route === 'admin/role') {
          const u = s.users.find((x) => x.id === body.userId) || fail('Akun tidak ditemukan', 404);
          u.role = body.admin === true ? 'admin' : 'peserta';
          return;
        }
        const email = text(body.email, 'Email').toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) fail('Email tidak valid');
        if (dipakai(s, email)) fail('Email sudah terdaftar');
        if (String(body.password || '').length < 8) fail('Password minimal 8 karakter');
        s.users.push({ id: randomUUID(), createdAt: new Date().toISOString(), role: 'admin', name: text(body.name, 'Nama', 100), email, address: '', phone: '', password: auth.hash(String(body.password)) });
      });
      return json({ ok: true });
    }

    if (route === 'profile/foto') {
      needUser();
      const jenis = body.jenis === 'sampul' ? 'sampul' : 'foto';
      const nama = await saveImage(body.data);
      const lama = user[jenis];
      await store.update((s) => {
        if (user.id === 'admin') s.settings[jenis + 'Admin'] = nama;
        else (s.users.find((x) => x.id === user.id) || fail('Akun tidak ditemukan', 404))[jenis] = nama;
      });
      if (lama) await store.removeFile(lama);
      return json({ ok: true });
    }

    if (route === 'profile') {
      needUser();
      await store.update((s) => {
        if (user.id === 'admin') {
          s.settings.namaAdmin = text(body.name, 'Nama', 100);
          return;
        }
        const u = s.users.find((x) => x.id === user.id) || fail('Akun tidak ditemukan', 404);
        u.name = text(body.name, 'Nama', 100);
        u.address = text(body.address, 'Alamat', 300);
        u.phone = hp(body.phone);
      });
      return json({ ok: true });
    }

    if (route === 'gmail/code' || route === 'gmail') {
      needUser();
      if (user.role === 'admin') fail('Khusus peserta');
      const gmail = gmailValid(body.gmail);
      if (dipakai(state, gmail)) fail('Gmail itu sudah dipakai akun lain');
      const tujuan = 'gmail-' + user.id;
      if (route === 'gmail/code') {
        await otp.kirim(gmail, tujuan);
        return json({ ok: true });
      }
      await otp.cek(gmail, tujuan, body.code);
      await store.update((s) => {
        if (dipakai(s, gmail)) fail('Gmail itu sudah dipakai akun lain');
        (s.users.find((x) => x.id === user.id) || fail('Akun tidak ditemukan', 404)).gmail = gmail;
        delete s.otp[`${tujuan}:${gmail}`];
      });
      return json({ ok: true });
    }

    if (route === 'password/code') {
      needUser();
      if (user.perluGmail) fail('Isi Gmail dulu di halaman Profil');
      await otp.kirim(user.emailKode || user.email, 'ganti');
      return json({ ok: true });
    }

    if (route === 'password') {
      needUser();
      const baru = String(body.baru || '');
      if (baru.length < 8) fail('Password minimal 8 karakter');
      if (baru !== body.ulangi) fail('Ulangan password tidak sama');
      const tujuan = user.emailKode || user.email;
      await otp.cek(tujuan, 'ganti', body.code);
      await store.update((s) => {
        if (user.id === 'admin') {
          s.settings.sandiAdmin = auth.hash(baru);
          delete s.otp['ganti:' + tujuan];
          return;
        }
        const u = s.users.find((x) => x.id === user.id) || fail('Akun tidak ditemukan', 404);
        u.password = auth.hash(baru);
        delete s.otp['ganti:' + tujuan];
      });
      return json({ ok: true });
    }

    if (route === 'register') {
      needUser();
      if (user.role === 'admin') fail('Admin tidak bisa mendaftar event');
      if (!user.address || !user.phone) fail('Lengkapi alamat dan No. HP di menu Profil dulu');
      if (user.perluGmail) fail('Isi Gmail di menu Profil dulu');
      const event = state.events.find((e) => e.id === body.eventId && !e.dihapus) || fail('Event tidak ditemukan', 404);
      const harga = event.paket?.find((p) => p.nama === body.paket)?.harga ?? event.price;
      const donasi = num(body.donasi, 'Donasi');
      const usia = num(body.usia, 'Usia');
      if (usia < 5 || usia > 100) fail('Usia tidak valid');
      if (!harga && donasi < 5000) fail('Donasi minimal Rp5.000');
      const proof = harga + donasi > 0 ? await saveImage(body.proof) : '';
      const pernah = body.pernah === 'Sudah' ? 'Sudah' : 'Belum';
      try {
        const job = text(body.job, 'Status', 100), source = text(body.source, 'Sumber info', 50);
        await store.update((s) => Object.assign(register(s, { eventId: event.id, userId: user.id, proof, paket: body.paket, grup: body.grup, donasi, id: randomUUID(), code: `SP-${randomBytes(4).toString('hex').toUpperCase()}` }), { job, source, pernah, usia }));
      } catch (e) {
        if (proof) await store.removeFile(proof);
        throw e;
      }
      return json({ ok: true });
    }

    if (route === 'feedback') {
      needUser();
      await store.update((s) => {
        const r = s.regs.find((x) => x.id === body.regId && x.userId === user.id) || fail('Tidak ditemukan', 404);
        if (!r.attendedAt) fail('Hanya peserta yang hadir bisa memberi rating');
        r.rating = Math.min(5, Math.max(1, num(body.rating, 'Rating')));
        r.feedback = text(body.feedback, 'Saran', 1000, false);
        r.anonymous = body.anonymous === 'on';
        const ev = s.events.find((e) => e.id === r.eventId);
        if (!ev?.docLink) fail('Dokumentasi belum keluar');
        const angka = (n, a, z) => Math.min(z, Math.max(a, Number(n) || 0));
        r.buket = (Array.isArray(body.buket) ? body.buket : []).slice(0, 15).filter((b) => /^[a-z-]{3,20}$/.test(b?.id)).map((b, i) => ({
          kunci: i + 1, id: b.id, x: angka(b.x, 0, 100), y: angka(b.y, 0, 100), putar: angka(b.putar, -360, 360), besar: angka(b.besar, 0.6, 1.5),
        }));
        r.pita = ['pink', 'marun', 'putih', 'emas'].includes(body.pita) ? body.pita : '';
        r.tampil = true;
      });
      return json({ ok: true });
    }

    if (route === 'join') {
      const file = ['Mentor', 'Fasilitator'].includes(body.role) ? await saveDoc(body.berkas) : '';
      await store.update((s) => {
        s.joins ||= [];
        if (s.joins.length >= 500) fail('Pendaftaran sedang penuh, hubungi kami lewat WhatsApp', 429);
        s.joins.push({ id: randomUUID(), name: text(body.name, 'Nama', 100), phone: text(body.phone, 'No. WhatsApp', 30), role: text(body.role, 'Peran', 30), note: text(body.note, 'Cerita', 500, false), date: today(), file });
      });
      return json({ ok: true });
    }

    if (route === 'kirim-donasi') {
      const nama = text(body.nama, 'Nama', 60);
      const jumlah = num(body.jumlah, 'Nominal');
      if (jumlah < 5000) fail('Donasi minimal Rp5.000');
      const periksa = (s) => {
        if (!(s.campaigns || []).some((c) => c.id === body.campaignId && c.aktif && !c.dihapus)) fail('Campaign tidak ditemukan', 404);
        if ((s.donasiKampanye || []).filter((d) => d.status === 'menunggu').length >= 300) fail('Sedang ramai, coba lagi nanti', 429);
      };
      periksa(state);
      const proof = await saveImage(body.proof);
      try {
        await store.update((s) => {
          periksa(s);
          (s.donasiKampanye ||= []).push({ id: randomUUID(), campaignId: body.campaignId, nama, jumlah, proof, status: 'menunggu', createdAt: new Date().toISOString(), verifiedAt: '' });
        });
      } catch (e) {
        await store.removeFile(proof);
        throw e;
      }
      return json({ ok: true });
    }

    needAdmin();

    if (route === 'campaign') {
      const foto = body.foto ? await saveImage(body.foto) : '';
      let buang = '';
      await store.update((s) => {
        s.campaigns ||= [];
        const data = { judul: text(body.judul, 'Judul', 120), cerita: text(body.cerita, 'Cerita', 1500, false), aktif: body.aktif === true };
        if (foto) data.foto = foto;
        if (body.id) {
          const c = s.campaigns.find((x) => x.id === body.id) || fail('Campaign tidak ditemukan', 404);
          buang = foto ? c.foto || '' : '';
          Object.assign(c, data);
        } else s.campaigns.push({ id: randomUUID(), ...data });
      });
      if (buang) await store.removeFile(buang);
      return json({ ok: true });
    }

    if (route === 'campaign/delete') {
      await store.update((s) => {
        const c = (s.campaigns || []).find((x) => x.id === body.id) || fail('Campaign tidak ditemukan', 404);
        if ((s.donasiKampanye || []).some((d) => d.campaignId === c.id)) Object.assign(c, { aktif: false, dihapus: true }); // catatan uangnya tetap disimpan
        else s.campaigns.splice(s.campaigns.indexOf(c), 1);
      });
      return json({ ok: true });
    }

    if (route === 'donasi-campaign') {
      let buang = '';
      await store.update((s) => {
        const d = (s.donasiKampanye || []).find((x) => x.id === body.id && x.status === 'menunggu') || fail('Donasi tidak ditemukan', 404);
        if (body.terima === true) Object.assign(d, { status: 'masuk', verifiedAt: new Date().toISOString() });
        else {
          buang = d.proof;
          s.donasiKampanye.splice(s.donasiKampanye.indexOf(d), 1);
        }
      });
      if (buang) await store.removeFile(buang);
      return json({ ok: true });
    }

    if (route === 'join/status' || route === 'join/delete') {
      await store.update((s) => {
        const j = (s.joins || []).find((x) => x.id === body.id) || fail('Data tidak ditemukan', 404);
        if (route === 'join/delete') s.joins.splice(s.joins.indexOf(j), 1);
        else j.status = ['baru', 'dihubungi', 'diterima', 'ditolak'].includes(body.status) ? body.status : 'baru';
      });
      return json({ ok: true });
    }

    if (route === 'donasi' || route === 'ingatkan' || route === 'pesan') {
      await store.update((s) => {
        if (route === 'donasi') return terimaDonasi(s, body.regId, body.terima === true);
        if (route === 'pesan') return void (s.settings.pesanIngat = text(body.pesan, 'Pesan', 500));
        const u = s.users.find((x) => x.id === body.userId) || fail('Akun tidak ditemukan', 404);
        u.diingatkan = new Date().toISOString();
      });
      return json({ ok: true });
    }

    if (route === 'event') {
      const fotos = [];
      for (const f of (Array.isArray(body.fotos) ? body.fotos : []).slice(0, 6)) fotos.push(await saveImage(f));
      let lama = [];
      await store.update((s) => {
        const eventDate = date(body.date, 'Tanggal');
        const paket = daftar(body.paket, 'Paket tiket').map(([nama, harga]) => ({ nama, harga }));
        const grup = daftar(body.grup, 'Kelompok kuota').map(([nama, kuota]) => ({ nama, kuota }));
        const price = paket.length ? Math.min(...paket.map((p) => p.harga)) : num(body.price, 'Harga');
        const data = {
          title: text(body.title, 'Judul', 150), date: eventDate, kategori: text(body.kategori, 'Kategori', 60, false),
          time: text(body.time, 'Jam', 30, false), place: text(body.place, 'Tempat', 200, false),
          description: text(body.description, 'Deskripsi', 2000, false),
          status: ['soon', 'open', 'closed', 'canceled'].includes(body.status) ? body.status : 'soon',
          quota: grup.length ? grup.reduce((n, g) => n + g.kuota, 0) : num(body.quota, 'Kuota'), price, paket, grup, maps: url(body.maps, 'Link Google Maps'), donasi: 0,
          // Berbayar: default tutup H-3 supaya ada waktu verifikasi sebelum H-2.
          deadline: body.deadline ? date(body.deadline, 'Batas daftar') : price > 0 ? addDays(eventDate, -3) : eventDate,
          waLink: url(body.waLink, 'Link WA'), docLink: url(body.docLink, 'Link dokumentasi'), materialLink: url(body.materialLink, 'Link sertifikat'),
        };
        if (fotos.length) [data.photo, ...data.fotos] = fotos;
        if (data.deadline > eventDate) fail('Batas daftar tidak boleh setelah tanggal event');
        if (body.id) {
          const e = s.events.find((x) => x.id === body.id) || fail('Event tidak ditemukan', 404);
          lama = fotos.length ? [e.photo, ...(e.fotos || [])].filter(Boolean) : [];
          Object.assign(e, data);
        } else s.events.push({ id: randomUUID(), ...data });
      });
      for (const nama of lama) await store.removeFile(nama);
    } else if (route === 'event/cancel') {
      await store.update((s) => {
        const e = s.events.find((x) => x.id === body.id) || fail('Event tidak ditemukan', 404);
        e.status = 'canceled';
      });
    } else if (route === 'event/delete') {
      await store.update((s) => {
        const e = s.events.find((x) => x.id === body.id) || fail('Event tidak ditemukan', 404);
        if (s.regs.some((r) => r.eventId === e.id)) Object.assign(e, { status: 'canceled', dihapus: true }); // data pendaftar tetap disimpan
        else s.events.splice(s.events.indexOf(e), 1);
      });
    } else if (route === 'review') {
      await store.update((s) => review(s, body.regId, body.approve === true));
    } else if (route === 'attend') {
      const name = await store.update((s) => {
        const reg = body.regId ? s.regs.find((r) => r.id === body.regId) : null;
        const done = attend(s, body.eventId, reg?.code || body.code);
        return s.users.find((u) => u.id === done.userId)?.name;
      });
      return json({ ok: true, name });
    } else if (route === 'ledger') {
      await store.update((s) => {
        if (!['income', 'subsidy', 'expense'].includes(body.type)) fail('Jenis tidak valid');
        const amount = num(body.amount, 'Nominal');
        if (!amount) fail('Nominal wajib diisi');
        s.ledger.push({ id: randomUUID(), type: body.type, amount, eventId: text(body.eventId, 'Event', 50, false), note: text(body.note, 'Keterangan', 200), date: body.date ? date(body.date, 'Tanggal') : today() });
      });
    } else if (route === 'hitung') {
      await store.update((s) => {
        s.hitung ||= {};
        const id = text(body.eventId, 'Event', 50);
        if (body.hapus) return void delete s.hitung[id];
        const e = s.events.find((x) => x.id === id) || fail('Event tidak ditemukan', 404);
        s.hitung[id] = { judul: e.title, tanggal: e.date, htm: num(body.htm, 'Uang HTM'), ss: num(body.ss, 'Uang SS'), implementasi: num(body.implementasi, 'Implementasi') };
      });
    } else if (route === 'ledger/delete') {
      await store.update((s) => { s.ledger = s.ledger.filter((x) => x.id !== body.id); });
    } else if (route === 'settings') {
      const qris = body.qris ? await saveImage(body.qris) : '';
      await store.update((s) => {
        s.settings.payInfo = text(body.payInfo, 'Info pembayaran', 500, false);
        if (qris) s.settings.qris = qris;
      });
    } else fail('Tidak ditemukan', 404);
    return json({ ok: true });
  } catch (e) {
    if (route.startsWith('auth/google/')) {
      if (!(e instanceof AppError)) console.error(e);
      const kode = new URL(req.url).searchParams.get('error') === 'access_denied' ? 'batal' : 'gagal';
      return new Response(null, { status: 302, headers: { Location: `${origin}/?galat=${kode}` } });
    }
    if (e instanceof AppError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: 'Terjadi kesalahan di server' }, 500);
  }
}
