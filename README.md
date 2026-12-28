# Senyum Perempuan (prototype)

Next.js + TypeScript. Butuh Node.js 20.9 ke atas (disarankan 22 LTS).

## Jalankan di VS Code
    npm install
    npm run dev
Buka http://localhost:3000

## Akun testing (role)
Role yang ada cuma 2: **admin** dan **peserta** (tidak ada login volunteer khusus; volunteer lewat form gabung yang diproses admin di tab `Volunteer`).

- Admin: `syahrinasyahnil2002@gmail.com` / `1234` — kelola event, verifikasi pembayaran, Absensi QR, keuangan.
- Peserta (dummy utama): `peserta` / `1234` (alias `dinda.melati@example.test` / `1234`) — punya 5 event hadir untuk tes rating/kios bunga; bisa langsung tes daftar Yoga for Mama Vol. 2 → verifikasi admin → QR → scan.
- Peserta baru: daftar sendiri lewat menu Masuk > Daftar (kode OTP dikirim ke email).

Salin `.env.example` jadi `.env.local` untuk lokal.

## Deploy ke Vercel (wajib Supabase)
Di `server/store.mjs`, saat `VERCEL` aktif **semua** `/api/*` (termasuk `/api/login`) butuh Supabase; kalau belum diisi, responsnya `503 SUPABASE_URL dan SUPABASE_SECRET_KEY belum diisi di Vercel`.

Isi Environment Variables di Vercel lalu **Redeploy**:
- `ADMIN_EMAIL=syahrinasyahnil2002@gmail.com`, `ADMIN_PASSWORD=1234`, `SESSION_SECRET` (minimal 32 karakter)
- `SUPABASE_URL` dan `SUPABASE_SECRET_KEY` (service role key, dari Project Settings > API)
- `APP_URL=https://domain-vercel-kamu` (opsional, untuk cookie Secure & redirect Google)

Di Supabase SQL Editor:
```sql
create table if not exists app_state (id int primary key, data jsonb not null default '{}'::jsonb, versi int not null default 0);
insert into app_state (id, data, versi) values (1, '{"users":[],"events":[],"regs":[],"ledger":[],"settings":{"payInfo":"","qris":""}}'::jsonb, 0) on conflict (id) do nothing;
```
Buat juga Storage bucket private bernama `berkas`. Ganti password admin sebelum dipakai sungguhan.

## Foto
`public/foto/` berisi foto dokumentasi asli. Minta izin orang di foto sebelum repo publik atau website online.
Galeri di Tiket Saya masih memakai foto yang sama untuk semua event.

## Sebelum push ke GitHub
`.env.local` dan isi `private/` sudah ada di `.gitignore`. Cek dengan `git status`.
Push pakai git / VS Code Source Control. **Jangan drag-and-drop di web GitHub**, karena `.gitignore` tidak berlaku di sana.

## Penyimpanan
Lokal: `private/state.json` dan `private/uploads/` (hapus keduanya untuk reset).
Vercel: tabel `app_state` + bucket `berkas` di Supabase.

## Belum ada (sebelum online)
- Backup otomatis Supabase
- Reset password, verifikasi email, pembatas pendaftaran spam
- Login Google sudah disiapkan (isi GOOGLE_CLIENT_ID/SECRET), belum diuji dengan akun Google asli
- Teks halaman Komunitas dan Tentang Kami
- Scan kamera di HP butuh HTTPS; belum diuji dengan kamera sungguhan
