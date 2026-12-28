'use client';
import { useState } from 'react';
import { Act, Data, values } from './shared';
import KotakKode from './KotakKode';
import '../app/sandi.css';

export default function DataDiri({ user, act }: { user: NonNullable<Data['user']>; act: Act }) {
  const { perluGmail } = user as { perluGmail?: boolean };
  const [buka, setBuka] = useState(false);
  const [gmail, setGmail] = useState('');
  const [putaran, setPutaran] = useState(0);
  const [info, setInfo] = useState('');
  const galat = () => (window as unknown as { galat?: string }).galat || 'Gagal, coba lagi';
  const kirim = async () => {
    setInfo('');
    if (!(await act('gmail/code', { gmail }))) return setInfo(galat());
    setBuka(true);
    setPutaran(putaran + 1);
  };
  return (
    <form
      className="profil-kotak"
      onSubmit={async (e) => {
        e.preventDefault();
        const isi = values(e.currentTarget);
        setInfo('');
        if (buka) {
          if (!(await act('gmail', isi))) return setInfo(galat());
          return setBuka(false);
        }
        if (!(await act('profile', isi))) return setInfo(galat());
        if (perluGmail && gmail) await kirim();
      }}
    >
      <h3>Data diri</h3>
      <div className="profil-form">
        <label className={user.name ? '' : 'kosong'}>
          Nama
          <input name="name" defaultValue={user.name} required />
        </label>
        <label className={user.phone ? '' : 'kosong'}>
          No. HP
          <input name="phone" defaultValue={user.phone} required />
        </label>
        <label className={perluGmail ? '' : 'lebar'}>
          Email
          <input value={user.email} readOnly />
        </label>
        {perluGmail && (
          <label className={gmail ? '' : 'kosong'}>
            Gmail
            <input name="gmail" type="email" autoCapitalize="none" placeholder="nama@gmail.com" value={gmail} onChange={(e) => setGmail(e.target.value)} />
          </label>
        )}
        <label className={user.address ? 'lebar' : 'lebar kosong'}>
          Alamat
          <textarea name="address" rows={2} defaultValue={user.address} required />
        </label>
      </div>
      {info && !buka && <p role="status">{info}</p>}
      <button>Simpan perubahan</button>
      {buka && (
        <div className="sandi-latar">
          <div className="sandi-popup" role="dialog" aria-modal="true" aria-label="Masukkan kode">
            <button type="button" className="sandi-tutup" aria-label="Tutup" onClick={() => setBuka(false)}>
              ✕
            </button>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18v12H3zM3 7l9 7 9-7" />
            </svg>
            <h3>Masukkan kode</h3>
            <p>Kami kirim 6 angka ke {gmail}. Cek juga folder spam.</p>
            <KotakKode key={putaran} />
            {info && <p className="sandi-galat" role="alert">{info}</p>}
            <button>Simpan Gmail</button>
            <button type="button" className="sandi-ulang" onClick={kirim}>
              Kirim ulang kode
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
