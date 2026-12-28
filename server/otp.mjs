import { randomInt } from 'node:crypto';
import nodemailer from 'nodemailer';
import * as store from './store.mjs';
import * as auth from './auth.mjs';
import { fail } from './rules.mjs';

export async function kirim(email, tujuan, benaran = true) {
  const kunci = `${tujuan}:${email}`;
  const kode = String(randomInt(1e6)).padStart(6, '0');
  const { SMTP_USER, SMTP_PASS, NODE_ENV } = process.env;
  const smtp = SMTP_USER && SMTP_PASS;
  if (!smtp && NODE_ENV === 'production') fail('Pengiriman email belum diatur', 503);
  await store.update((s) => {
    s.otp ||= {};
    const kini = Date.now();
    for (const k of Object.keys(s.otp)) if (kini - s.otp[k].mulai > 36e5 && s.otp[k].habis < kini) delete s.otp[k];
    const lama = s.otp[kunci];
    if (lama && kini - lama.dikirim < 60000) fail('Tunggu 1 menit sebelum minta kode lagi', 429);
    const sejam = lama && kini - lama.mulai < 36e5;
    if (sejam && lama.jumlah >= 5) fail('Terlalu sering minta kode. Coba lagi 1 jam.', 429);
    if (Object.values(s.otp).reduce((n, o) => n + o.jumlah, 0) >= 100) fail('Sedang ramai, coba lagi nanti', 429);
    s.otp[kunci] = {
      hash: benaran ? auth.hash(kode) : '',
      dikirim: kini,
      mulai: sejam ? lama.mulai : kini,
      jumlah: sejam ? lama.jumlah + 1 : 1,
      coba: 0,
      habis: kini + 6e5,
    };
  });
  if (!benaran) return;
  if (!smtp) return console.log(`\n>>> KODE OTP untuk ${email}: ${kode}\n`);
  try {
    await nodemailer.createTransport({ service: 'gmail', auth: { user: SMTP_USER, pass: SMTP_PASS } }).sendMail({
      from: `Senyum Perempuan <${SMTP_USER}>`,
      to: email,
      subject: `${kode} adalah kode Senyum Perempuan kamu`,
      text: `Kode kamu: ${kode}\n\nBerlaku 10 menit. Jangan bagikan ke siapa pun. Kalau kamu tidak memintanya, abaikan email ini.`,
    });
  } catch (e) {
    console.error('Gagal kirim email:', e.message);
    await store.update((s) => void delete s.otp[kunci]);
    fail('Gagal mengirim email, coba lagi', 502);
  }
}

export async function cek(email, tujuan, kode) {
  const cocok = await store.update((s) => {
    const o = s.otp?.[`${tujuan}:${email}`];
    if (!o?.hash || o.habis < Date.now() || o.coba >= 5) return false;
    o.coba += 1;
    return auth.verify(String(kode || '').trim(), o.hash);
  });
  if (!cocok) fail('Kode salah atau sudah kedaluwarsa');
}
