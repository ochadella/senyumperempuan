'use client';
import { useState } from 'react';
import IkonMenu from './IkonMenu';
import { fotoSaya } from './FotoProfil';
import { Act, Data } from './shared';
import '../app/sisi.css';

const kelompok = [
  { judul: '', isi: [['Ringkasan', 'Ringkasan']] },
  { judul: 'Acara', isi: [['Event', 'Buat event'], ['Peserta', 'Pendaftar & bayar'], ['Absensi QR', 'Scan QR'], ['Kehadiran', 'Daftar hadir']] },
  { judul: 'Orang', isi: [['Customer', 'Data peserta'], ['Pengingat', 'Pengingat'], ['Volunteer', 'Volunteer']] },
  { judul: 'Uang', isi: [['Verifikasi', 'Uang masuk'], ['Campaign', 'Campaign donasi'], ['Keuangan', 'Laporan'], ['Pembayaran', 'Rekening & QRIS']] },
  { judul: 'Pengaturan', isi: [['Tim admin', 'Tim admin']] },
];

export default function Sisi(p: {
  data: Data;
  act: Act;
  go: (p: string) => void;
  tab: string;
  setTab: (t: string) => void;
  badge: Record<string, number>;
}) {
  const [kecil, setKecil] = useState(false);
  const angka = (n?: number) => !!n && <em>{n}</em>;

  return (
    <aside className={kecil ? 'sisi kecil' : 'sisi'}>
      <div className="kepala-sisi">
        <img src="/aset/logo.webp" alt="Senyum Perempuan" />
        <button className="lipat" onClick={() => setKecil(!kecil)} aria-label={kecil ? 'Lebarkan' : 'Kecilkan'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={kecil ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
          </svg>
        </button>
      </div>
      <button className={p.tab === 'Profil' ? 'saya aktif' : 'saya'} title="Profil saya" onClick={() => p.setTab('Profil')}>
        <i>{fotoSaya(p.data.user!) ? <img src={fotoSaya(p.data.user!)} alt="" /> : p.data.user!.name.charAt(0).toUpperCase()}</i>
        <span>
          <b>{p.data.user!.name}</b>
          <small>Lihat profil</small>
        </span>
      </button>
      <nav>
        {kelompok.map((k) => (
          <div key={k.judul} style={{ display: 'contents' }}>
            {k.judul && <h6>{k.judul}</h6>}
            {k.isi.map(([t, sebut]) => (
              <div key={t} className={p.tab === t ? 'grup aktif' : 'grup'}>
                <button className="induk" title={sebut} onClick={() => p.setTab(t)}>
                  <IkonMenu nama={t} />
                  <span>{sebut}</span>
                  {angka(p.badge[t])}
                </button>
              </div>
            ))}
          </div>
        ))}
      </nav>
      <div className="bawah">
        <button className="induk" onClick={() => p.go('beranda')}>
          <IkonMenu nama="Website" />
          <span>Lihat website</span>
        </button>
        <button className="induk" onClick={() => p.act('logout')}>
          <IkonMenu nama="Keluar" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
