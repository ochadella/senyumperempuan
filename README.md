# Senyum Perempuan (prototype)

Next.js + TypeScript. Butuh Node.js 20.9 ke atas (disarankan 22 LTS).

## Jalankan di VS Code
    npm install
    npm run dev
Buka http://localhost:3000

## Login admin
Salin `.env.example` jadi `.env.local`. Untuk testing lokal tersedia dummy: `admin` / `1234` (ganti sebelum online).

## Login peserta (dummy testing)
Peserta: daftar sendiri lewat menu Masuk > Daftar, atau pakai dummy `peserta` / `1234` (juga `dinda.melati@example.test` / `1234`).
Supaya data contohnya aktif: salin `private/contoh.json` ke `private/state.json` (isi 5 pendaftaran hadir untuk testing rating + event `Yoga for Mama Vol. 2` yang dibuka untuk testing daftar, QR, dan scan).
Untuk testing QR: daftar di `Yoga for Mama Vol. 2` unggah bukti → admin menu `Peserta` setujui → QR muncul di `Tiket Saya` → admin `Absensi QR` pindai/masukkan kode.

## Foto
`public/foto/` berisi foto dokumentasi asli. Minta izin orang di foto sebelum repo publik atau website online.
Galeri di Tiket Saya masih memakai foto yang sama untuk semua event.

## Sebelum push ke GitHub
`.env.local`, `private/state.json`, dan `private/uploads/` sudah ada di `.gitignore`; hanya `private/contoh.json` (data dummy) yang ikut. Cek dengan `git status`.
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
