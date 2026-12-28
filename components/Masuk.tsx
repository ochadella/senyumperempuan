'use client';
import { FormEvent, MouseEvent, useState } from 'react';
import { Act, Data, values } from './shared';
import '../app/masuk.css';
import '../app/kotak.css';

type Mode = 'masuk' | 'daftar' | 'lupa';

function KotakKode() {
  const [angka, setAngka] = useState(['', '', '', '', '', '']);
  const pindah = (el: HTMLInputElement, i: number) => (el.parentElement!.children[i] as HTMLInputElement | undefined)?.focus();
  const isi = (el: HTMLInputElement, i: number) => {
    const baru = el.value.replace(/\D/g, '');
    const hasil = [...angka];
    if (!baru) hasil[i] = '';
    else baru.slice(0, 6 - i).split('').forEach((n, j) => (hasil[i + j] = n));
    setAngka(hasil);
    if (baru) pindah(el, Math.min(5, i + baru.length));
  };
  return (
    <div className="kotak-kode">
      {angka.map((n, i) => (
        <input
          key={i}
          value={n}
          inputMode="numeric"
          autoComplete={i ? 'off' : 'one-time-code'}
          aria-label={`Angka ke-${i + 1}`}
          placeholder=""
          autoFocus={!i}
          required
          onFocus={(e) => e.target.select()}
          onChange={(e) => isi(e.target, i)}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !n && i) pindah(e.currentTarget, i - 1);
          }}
        />
      ))}
      <input type="hidden" name="code" value={angka.join('')} />
    </div>
  );
}

export default function Masuk({ data, act, error, balik }: { data: Data; act: Act; error: string; balik: () => void }) {
  const [mode, setMode] = useState<Mode>('masuk');
  const [terkirim, setTerkirim] = useState(false);
  const [lihat, setLihat] = useState(false);
  const [email, setEmail] = useState('');
  const [info, setInfo] = useState('');
  const [putaran, setPutaran] = useState(0);
  const daftar = mode === 'daftar';
  const lupa = mode === 'lupa';
  const ganti = (m: Mode) => {
    setMode(m);
    setTerkirim(false);
    setInfo('');
  };
  const ulang = async (e: MouseEvent<HTMLButtonElement>) => {
    setInfo('');
    if (await act(daftar ? 'signup/code' : 'forgot/code', values(e.currentTarget.form!))) {
      setPutaran(putaran + 1);
      setInfo('Kode baru sudah dikirim.');
    }
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isi = values(e.currentTarget);
    setInfo('');
    if (mode === 'masuk') await act('login', isi);
    else if (!terkirim) {
      if (await act(daftar ? 'signup/code' : 'forgot/code', isi)) {
        setEmail(isi.email);
        setTerkirim(true);
      }
    } else await act(daftar ? 'signup' : 'forgot/reset', isi);
  };
  return (
    <main className="masuk-halaman">
      <button type="button" className="masuk-balik" onClick={balik}>
        ← Beranda
      </button>
      <form className="masuk-kaca" onSubmit={submit} key={lupa ? 'lupa' : 'akun'}>
        <img src="/logo.png" alt="Senyum Perempuan" />
        <h1>{terkirim ? 'Masukkan kode' : daftar ? 'Buat akun baru' : lupa ? 'Lupa password' : 'Selamat datang!'}</h1>
        <p>
          {terkirim
            ? `Kami kirim 6 angka ke ${email}. Cek juga folder spam.`
            : daftar
            ? 'Sekali daftar untuk semua event.'
            : lupa
              ? 'Kami kirim kode ke email akunmu.'
              : 'Masuk untuk daftar event dan lihat tiketmu.'}
        </p>
        <div className="masuk-isian" hidden={daftar && terkirim}>
        {daftar && (
          <>
            <label>
              Nama lengkap
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Alamat
              <input name="address" autoComplete="street-address" required />
            </label>
            <label>
              No. HP / WhatsApp
              <input name="phone" type="tel" autoComplete="tel" pattern="[0-9+ \-]{9,20}" placeholder="0812xxxxxxxx" required />
            </label>
          </>
        )}
        <label>
          {mode === 'masuk' ? 'Email atau username' : 'Email'}
          <input
            name="email"
            type={mode === 'masuk' ? 'text' : 'email'}
            autoComplete={mode === 'masuk' ? 'username' : 'email'}
            autoCapitalize="none"
            placeholder="nama@email.com"
            onChange={() => setTerkirim(false)}
            required
          />
        </label>
        {(!lupa || terkirim) && (
          <label>
            {lupa ? 'Password baru' : 'Password'}
            <span className="sandi">
              <input
                name="password"
                type={lihat ? 'text' : 'password'}
                autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
                required
                minLength={mode === 'masuk' ? 1 : 8}
              />
              <button type="button" onClick={() => setLihat(!lihat)}>
                {lihat ? 'Sembunyikan' : 'Lihat'}
              </button>
            </span>
          </label>
        )}
        </div>
        {mode !== 'masuk' && terkirim && <KotakKode key={putaran} />}
        {info && <p className="masuk-info" role="status">{info}</p>}
        {error && (
          <p className="masuk-salah" role="alert">
            {error}
          </p>
        )}
        <button className="masuk-utama">
          {mode === 'masuk' ? 'Masuk' : !terkirim ? 'Kirim kode ke email' : daftar ? 'Daftar' : 'Simpan password baru'}
        </button>
        {mode !== 'masuk' && terkirim && (
          <>
            <button type="button" className="masuk-tautan" onClick={ulang}>
              Belum dapat kode? Kirim ulang
            </button>
            <button type="button" className="masuk-tautan" onClick={() => setTerkirim(false)}>
              Ubah email atau data
            </button>
          </>
        )}
        {mode === 'masuk' && (
          <button type="button" className="masuk-tautan" onClick={() => ganti('lupa')}>
            Lupa password?
          </button>
        )}
        {!lupa && !terkirim && (
          <button
            type="button"
            className="masuk-google"
            onClick={() => (data.google ? location.assign(`/api/auth/google/start?mode=${daftar ? 'daftar' : 'masuk'}`) : setInfo('Login Google belum disambungkan.'))}
          >
            <img src="https://developers.google.com/static/identity/images/g-logo.png" alt="" />
            {daftar ? 'Daftar dengan Google' : 'Masuk dengan Google'}
          </button>
        )}
        <p className="masuk-ganti">
          {mode === 'masuk' ? 'Belum punya akun?' : daftar ? 'Sudah punya akun?' : 'Sudah ingat?'}
          <button type="button" onClick={() => ganti(mode === 'masuk' ? 'daftar' : 'masuk')}>
            {mode === 'masuk' ? 'Daftar' : 'Masuk'}
          </button>
        </p>
      </form>
    </main>
  );
}
