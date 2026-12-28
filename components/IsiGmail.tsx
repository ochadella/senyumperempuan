'use client';
import { useState } from 'react';
import { Act, values } from './shared';
import KotakKode from './KotakKode';
import '../app/sandi.css';

export default function IsiGmail({ act }: { act: Act }) {
  const [buka, setBuka] = useState(false);
  const [gmail, setGmail] = useState('');
  const [putaran, setPutaran] = useState(0);
  const [info, setInfo] = useState('');
  const galat = () => (window as unknown as { galat?: string }).galat || 'Gagal, coba lagi';
  const kirim = async (alamat: string) => {
    setInfo('');
    if (!(await act('gmail/code', { gmail: alamat }))) return setInfo(galat());
    setBuka(true);
    setPutaran(putaran + 1);
  };
  return (
    <form
      className="profil-kotak isi-gmail"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!buka) return kirim(gmail);
        setInfo('');
        if (!(await act('gmail', values(e.currentTarget)))) setInfo(galat());
      }}
    >
      <h3>Tambahkan Gmail kamu</h3>
      <div className="profil-form">
        <label className="lebar">
          Gmail
          <input name="gmail" type="email" autoCapitalize="none" placeholder="nama@gmail.com" value={gmail} onChange={(e) => setGmail(e.target.value)} required />
        </label>
      </div>
      {info && !buka && <p role="status">{info}</p>}
      <button>Kirim kode ke Gmail</button>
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
            <button type="button" className="sandi-ulang" onClick={() => kirim(gmail)}>
              Kirim ulang kode
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
