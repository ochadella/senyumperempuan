'use client';
import { useCallback, useEffect, useState } from 'react';
import { Data, Act } from '../components/shared';
import { Home, Events, Account } from '../components/Public';
import { Tickets } from '../components/Kenangan';
import Admin from '../components/Admin';
import { Kontak, Past, Collab } from '../components/Info';
import FlipCalendar from '../components/FlipCalendar';
import Kaki from '../components/Kaki';
import Masuk from '../components/Masuk';
import { useRiwayat } from '../components/riwayat';
import { fotoSaya } from '../components/FotoProfil';
import { Petals } from '../components/Decor';
import './tema.css';
import './rapi.css';
import './popup.css';

export default function Page() {
  const [data, setData] = useState<Data>();
  const [rute, setRute] = useRiwayat('rute', 'beranda');
  const [page, open = ''] = rute.split('|');
  const setOpen = (id: string) => (id ? setRute(`event|${id}`) : window.history.back());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pesan, setPesan] = useState<string[]>();

  const load = useCallback(async () => {
    const res = await fetch('/api/data');
    const body = await res.json();
    if (res.ok) setData(body);
    else setError(body.error);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const go = (p: string, ganti = false) => {
    setRute(p, ganti);
    setMenu(false);
    setError('');
    scrollTo(0, 0);
  };
  useEffect(() => {
    const kode = new URLSearchParams(location.search).get('galat');
    const isi = {
      belum: ['Akun belum terdaftar', 'Daftar dulu ya, baru bisa masuk pakai Google.'],
      sudah: ['Akun sudah terdaftar', 'Langsung masuk aja ya.'],
      batal: ['Login dibatalkan', 'Kamu belum jadi masuk pakai Google.'],
      gagal: ['Login Google gagal', 'Coba sekali lagi ya.'],
    }[kode || ''];
    if (!isi) return;
    window.history.replaceState(window.history.state, '', location.pathname);
    go('masuk');
    setPesan(isi);
  }, []);

  const act: Act = async (path, body = {}) => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/' + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      await load();
      if (path === 'login' || path === 'signup') go(result.role === 'admin' ? 'admin' : 'beranda', true);
      if (path === 'logout') go('beranda', true);
      return result;
    } catch (e) {
      (window as any).galat = (e as Error).message;
      setError((e as Error).message || 'Gagal menghubungi server');
      return null;
    } finally {
      setBusy(false);
    }
  };

  if (!data)
    return (
      <main>
        <p>{error || 'Memuat…'}</p>
      </main>
    );
  const user = data.user;
  const kurang = user?.role === 'peserta' && (!user.name || !user.address || !user.phone || !!(user as { perluGmail?: boolean }).perluGmail);
  const nav = [
    ['beranda', 'Beranda'],
    ['event', 'Event'],
    ['kalender', 'Kalender'],
    ['selesai', 'Event Selesai'],
    ['kolaborasi', 'Kolaborasi'],
    ['tentang', 'Kontak'],
    ...(user?.role === 'peserta' ? [['tiket', 'Tiket Saya']] : []),
    ...(user ? [['akun', 'Profil']] : []),
  ];

  const buka = (id: string) => {
    if (id !== 'akun' || user?.role !== 'admin') return go(id);
    go('admin');
    window.history.replaceState({ ...window.history.state, tab: 'Profil' }, '');
  };

  const openEvent = (id: string) => {
    setRute(`event|${id}`);
    setMenu(false);
    scrollTo(0, 0);
  };
  if (page === 'admin' && user?.role === 'admin')
    return (
      <main className="full" aria-busy={busy}>
        {error && (
          <p className="error toast" role="alert">
            {error}
          </p>
        )}
        <Admin data={data} act={act} go={go} />
      </main>
    );

  const halaman =
    (page === 'masuk' && user) || (!user && (page === 'tiket' || page === 'akun' || page === 'admin'))
      ? 'beranda'
      : page;
  if (halaman === 'masuk')
    return (
      <>
        <Masuk data={data} act={act} error={error} balik={() => go('beranda')} />
        {pesan && (
          <div className="popup-latar" onClick={() => setPesan(undefined)}>
            <div className="popup-pesan" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
              <b>!</b>
              <h3>{pesan[0]}</h3>
              <p>{pesan[1]}</p>
              <button type="button" autoFocus onClick={() => setPesan(undefined)}>
                Oke
              </button>
            </div>
          </div>
        )}
      </>
    );

  return (
    <>
      {halaman === 'beranda' && <Petals />}
      <header>
        <button className="brand" onClick={() => go('beranda')}>
          <img src="/logo.png" alt="Senyum Perempuan" />
        </button>
        <button className="ghost menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          {menu ? 'Tutup ×' : 'Menu ☰'}
        </button>
        <nav className={menu ? 'buka' : ''}>
          {nav.map(([id, label]) => (
            <button
              key={id}
              className={`${halaman === id ? 'active' : ''}${id === 'akun' ? ' ikon-profil' : ''}`}
              aria-label={label}
              title={label}
              onClick={() => buka(id)}
            >
              {id === 'akun' && kurang && <b className="tanda-seru">!</b>}
              {id === 'akun' && user && fotoSaya(user) ? (
                <img className="foto-nav" src={fotoSaya(user)} alt={label} />
              ) : id === 'akun' ? (
                <>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c1.5-4 4.5-6 8-6s6.500 2 8 6" />
                  </svg>
                  <span>{label}</span>
                </>
              ) : (
                label
              )}
            </button>
          ))}
          <button className="masuk" onClick={() => (user ? act('logout') : go('masuk'))}>
            {user ? 'Keluar' : 'Masuk'}
          </button>
        </nav>
      </header>
      <main aria-busy={busy}>
        {error && (
          <p className="error toast" role="alert">
            {error}
          </p>
        )}
        {halaman === 'beranda' && <Home data={data} act={act} go={go} open={openEvent} />}
        {halaman === 'event' && <Events data={data} act={act} go={go} open={open} setOpen={setOpen} />}
        {halaman === 'kalender' && <FlipCalendar events={data.events} open={openEvent} />}
        {halaman === 'selesai' && <Past data={data} go={go} />}
        {halaman === 'tentang' && <Kontak />}
        {halaman === 'kolaborasi' && <Collab act={act} />}
        {halaman === 'tiket' && user && <Tickets data={data} act={act} />}
        {halaman === 'akun' && user && <Account data={data} act={act} />}
      </main>
      <Kaki nav={nav} go={buka} />
    </>
  );
}
