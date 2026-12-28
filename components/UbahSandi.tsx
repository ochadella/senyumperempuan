'use client';
import { useState } from 'react';
import { Act, Data, values } from './shared';
import KotakKode from './KotakKode';
import '../app/sandi.css';

export default function UbahSandi({ data, act }: { data: Data; act: Act }) {
  const user = data.user!;
  const punya = (user as { punyaSandi?: boolean }).punyaSandi;
  const [terkirim, setTerkirim] = useState(false);
  const [buka, setBuka] = useState(false);
  const [putaran, setPutaran] = useState(0);
  const [info, setInfo] = useState('');
  const tujuan = (user as { emailKode?: string }).emailKode || user.email;
  const galat = () => (window as unknown as { galat?: string }).galat || 'Gagal, coba lagi';
  const kirim = async () => {
    setInfo('');
    if (!(await act('password/code'))) return setInfo(galat());
    setTerkirim(true);
    setBuka(true);
    setPutaran(putaran + 1);
  };
  return (
    <form
      className="profil-kotak"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const isi = values(form);
        setInfo('');
        if (isi.baru !== isi.ulangi) return setInfo('Ulangan password belum sama');
        if (!buka) return terkirim ? setBuka(true) : kirim();
        if (!(await act('password', isi))) return setInfo(galat());
        form.reset();
        setTerkirim(false);
        setBuka(false);
        setInfo('✓ Password tersimpan.');
      }}
    >
      <h3>{punya ? 'Ubah password' : 'Buat password'}</h3>
      <div className="profil-form">
        <label className="lebar">
          Password baru (minimal 8 karakter)
          <input name="baru" type="password" autoComplete="new-password" minLength={8} required />
        </label>
        <label className="lebar">
          Ulangi password baru
          <input name="ulangi" type="password" autoComplete="new-password" minLength={8} required />
        </label>
      </div>
      {info && !buka && <p role="status">{info}</p>}
      <button>{punya ? 'Ubah password' : 'Buat password'}</button>
      {buka && (
        <div className="sandi-latar">
          <div className="sandi-popup" role="dialog" aria-modal="true" aria-label="Masukkan kode">
            <button type="button" className="sandi-tutup" aria-label="Tutup" onClick={() => setBuka(false)}>
              ✕
            </button>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18v12H3zM3 7l9 7 9-7" />
            </svg>
            <h3>Cek emailmu</h3>
            <p>
              Kami kirim 6 angka ke <b>{tujuan}</b>
            </p>
            <KotakKode key={putaran} />
            {info && (
              <p className="sandi-galat" role="alert">
                {info}
              </p>
            )}
            <button>Konfirmasi</button>
            <button type="button" className="sandi-ulang" onClick={kirim}>
              Belum dapat kode? Kirim ulang
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
