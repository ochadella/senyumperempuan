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

Salin `.env.example` jadi `.env.local` untuk lokal; di Vercel isi Environment Variables `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET` lalu redeploy (ganti sebelum online).

## Foto
`public/foto/` berisi foto dokumentasi asli. Minta izin orang di foto sebelum repo publik atau website online.
Galeri di Tiket Saya masih memakai foto yang sama untuk semua event.

## Sebelum push ke GitHub
`.env.local` dan isi `private/` sudah ada di `.gitignore`. Cek dengan `git status`.
Push pakai git / VS Code Source Control. **Jangan drag-and-drop di web GitHub**, karena `.gitignore` tidak berlaku di sana.

## Penyimpanan
Data: `private/state.json`. Bukti transfer: `private/uploads/`. Hapus keduanya untuk reset.
Ini HANYA untuk lokal: di Vercel/Cloudflare file tidak tersimpan permanen.

## Belum ada (sebelum online)
- Database dan storage cloud (mis. Supabase) plus backup
- Reset password, verifikasi email, pembatas pendaftaran spam
- Login Google sudah disiapkan (isi GOOGLE_CLIENT_ID/SECRET), belum diuji dengan akun Google asli
- Teks halaman Komunitas dan Tentang Kami
- Scan kamera di HP butuh HTTPS; belum diuji dengan kamera sungguhan
