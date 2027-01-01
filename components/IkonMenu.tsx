const garis: Record<string, string> = {
  Ringkasan: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  Event: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  Verifikasi: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6',
  'Absensi QR': 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 17v3h-3',
  Peserta: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 010 7M18 14c3 1 4 3 4 7',
  Campaign: 'M3 11h4v9H3zM7 12l5-1 4 2-1 2-4-1M7 18l6 2 8-4-2-2-4 2M15 8s-4-2-4-4a2 2 0 014-1 2 2 0 014 1c0 2-4 4-4 4z',
  Keuangan: 'M3 7h18v13H3zM3 7l13-4v4M16 13h5',
  Pembayaran: 'M3 5h18v14H3zM3 10h18M7 15h4',
  Volunteer: 'M12 20S3 15 3 8.500a4.500 4.500 0 019-1 4.500 4.500 0 019 1C21 15 12 20 12 20z',
  Akun: 'M12 12a5 5 0 100-10 5 5 0 000 10zM3 22c0-5 4-8 9-8s9 3 9 8',
  Kehadiran: 'M5 4h14v17H5zM9 3h6v3H9zM8.500 13l2.500 2.500 4.500-5',
  Pengingat: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4',
  Customer: 'M4 5h16v14H4zM9 11a2 2 0 100-4 2 2 0 000 4zM6 16c0-2 1-3 3-3s3 1 3 3M14 9h4M14 13h4',
  'Tim admin': 'M12 12a5 5 0 100-10 5 5 0 000 10zM3 22c0-5 4-8 9-8s9 3 9 8',
  Website: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z',
  Keluar: 'M10 4H4v16h6M15 8l5 4-5 4M20 12H9',
};

export default function IkonMenu({ nama }: { nama: string }) {
  return (
    <svg className="ikon-menu" viewBox="0 0 24 24" aria-hidden="true">
      <path d={garis[nama]} />
    </svg>
  );
}
