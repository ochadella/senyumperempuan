'use client';
import { CSSProperties, MouseEvent, useEffect, useRef, useState } from 'react';
import { suaraKertas } from './suara';
import { Event, rupiah, tanggal, photoOf } from './shared';
import '../app/meja.css';

type Intip = { date: string; x: number; y: number } | null;

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const TAHUN = 2027;
const namaBulan = (m: number) => new Date(TAHUN, m, 1).toLocaleDateString('id-ID', { month: 'long' });
const tanggalKey = (m: number, d: number) => `${TAHUN}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

function Lembar({
  month,
  events,
  pick,
  intip,
}: {
  month: number;
  events: Event[];
  pick?: (date: string, e: MouseEvent) => void;
  intip?: (data: Intip) => void;
}) {
  const lead = new Date(TAHUN, month, 1).getDay();
  const total = new Date(TAHUN, month + 1, 0).getDate();
  return (
    <div className="lembar">
      <img className="lembar-bunga" src="/aset/bunga.jpg" alt="" />
      <img className="lembar-logo" src="/aset/logo.webp" alt="" />
      <h3>
        <i>{namaBulan(month)}</i> {TAHUN}
      </h3>
      <div className="lembar-grid">
        {DAYS.map((d) => (
          <b key={d}>{d}</b>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={'x' + i} />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const date = tanggalKey(month, i + 1);
          return events.some((e) => e.date === date) ? (
            <button
              key={i}
              aria-label={`Acara ${tanggal(date)}`}
              onMouseEnter={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                intip?.({ date, x: r.left + r.width / 2, y: r.top });
              }}
              onMouseLeave={() => intip?.(null)}
              onClick={(e) => {
                intip?.(null);
                e.stopPropagation();
                pick?.(date, e);
              }}
            >
              {i + 1}
            </button>
          ) : (
            <span key={i}>{i + 1}</span>
          );
        })}
      </div>
    </div>
  );
}

type Balik = { dari: number; ke: number; arah: 'maju' | 'mundur' } | null;

export default function FlipCalendar({ events, open }: { events: Event[]; open: (id: string) => void }) {
  const tampil = events.filter((e) => e.status !== 'canceled' && !e.title.startsWith('[Contoh]'));
  const [month, setMonth] = useState(-1);
  const [balik, setBalik] = useState<Balik>(null);
  const [selected, setSelected] = useState('');
  const [lirik, setLirik] = useState<Intip>(null);
  const [asal, setAsal] = useState({ x: 0, y: 0 });
  const chosen = tampil.filter((e) => e.date === selected);
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);

  useEffect(() => {
    const el = stage.current!;
    const ukur = new ResizeObserver(() => setScale(el.clientWidth / 1519));
    ukur.observe(el);
    return () => ukur.disconnect();
  }, []);

  useEffect(() => {
    ['dasar', 'halaman', 'belakang', 'spiral'].forEach((n) => (new Image().src = `/aset/${n}.webp`));
  }, []);

  const pindah = (ke: number, arah: 'maju' | 'mundur') => {
    if (balik) return;
    suaraKertas();
    setLirik(null);
    setSelected('');
    setBalik({ dari: month, ke, arah });
  };
  const maju = () => {
    const now = new Date();
    const awal = now.getFullYear() === TAHUN ? now.getMonth() : 0;
    pindah(month < 0 ? awal : month === 11 ? -1 : month + 1, 'maju');
  };
  const mundur = () => pindah(month - 1, 'mundur');
  const selesai = () => {
    setMonth(balik!.ke);
    setBalik(null);
  };
  const pick = (date: string, e: MouseEvent) => {
    setAsal({ x: e.clientX - window.innerWidth / 2, y: e.clientY - window.innerHeight / 2 });
    setSelected(date);
  };

  const lihat = month >= 0 ? month : new Date().getFullYear() === TAHUN ? new Date().getMonth() : 0;
  const bulanIni = tampil.filter((e) => e.date.startsWith(tanggalKey(lihat, 1).slice(0, 7))).sort((a, b) => a.date.localeCompare(b.date));

  const bawah = !balik ? month : balik.arah === 'maju' ? balik.ke : balik.dari;
  const atas = !balik ? null : balik.arah === 'maju' ? balik.dari : balik.ke;

  return (
    <section className="meja">
      <img className="hiasan mawar" src="/aset/mawar.webp" alt="" />
      {[1, 2, 3].map((n) => (
        <img key={n} className={`hiasan kelopak k${n}`} src="/aset/kelopak.webp" alt="" />
      ))}
      <aside className="tempel">
        <b>Agenda terdekat</b>
        {tampil
          .filter((e) => e.date >= new Date().toLocaleDateString('en-CA') && e.status !== 'canceled')
          .slice(0, 3)
          .map((e) => (
            <button type="button" key={e.id} onClick={() => open(e.id)}>
              <span>{tanggal(e.date)}</span>
              {e.title}
            </button>
          ))}
      </aside>
      <div className="meja-stage" ref={stage}>
        <div className="meja-kanvas" style={{ transform: `scale(${scale})` }}>
          <button
            className="ketuk maju"
            onClick={maju}
            aria-label={month < 0 ? 'Buka kalender' : month === 11 ? 'Tutup kalender' : 'Bulan berikutnya'}
          />
          {month >= 0 && <button className="ketuk mundur" onClick={mundur} aria-label="Bulan sebelumnya" />}
          {month < 0 && !balik ? (
            <img className="lapis sampul" src="/aset/kalender.webp" alt="Kalender Senyum Perempuan 2027" />
          ) : (
            <>
              <img className="lapis" src="/aset/dasar.webp" alt="" />
              {bawah >= 0 ? (
                <Lembar month={bawah} events={tampil} pick={pick} intip={setLirik} />
              ) : (
                <img className="lapis" src="/aset/halaman.webp" alt="" />
              )}
              {balik && atas !== null && (
                <div className={`balik ${balik.arah}`}>
                  <img className="lapis putar" src="/aset/belakang.webp" alt="" />
                  <div className="lapis putar muka" onAnimationEnd={selesai}>
                    {atas >= 0 ? (
                      <Lembar month={atas} events={tampil} />
                    ) : (
                      <img className="lapis" src="/aset/halaman.webp" alt="" />
                    )}
                  </div>
                </div>
              )}
              <img className="lapis tembus" src="/aset/spiral.webp" alt="" />
            </>
          )}
        </div>
      </div>
      {month >= 0 && bulanIni.length > 0 && (
        <ul className="meja-catatan">
          {bulanIni.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={(ev) => pick(e.date, ev)}>
                <b>{Number(e.date.slice(8))}</b>
                {e.title}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="meja-petunjuk">
        {month < 0 ? 'Ketuk kalender untuk membuka' : 'Ketuk kertas untuk bulan berikutnya, ketuk spiral untuk kembali'}
      </p>

      <div className="acara-bulan">
        <h3 className="judul-bagian">
          Acara <i>{namaBulan(lihat)}</i>
        </h3>
        <div>
          {bulanIni.map((e) => (
            <button type="button" key={e.id} onClick={() => open(e.id)}>
              <img src={photoOf(e)} alt="" />
              <b>{e.title}</b>
              <small>{tanggal(e.date)}</small>
            </button>
          ))}
        </div>
        {!bulanIni.length && <p>Belum ada acara bulan ini.</p>}
      </div>

      {lirik && (
        <div className="intip" style={{ left: lirik.x, top: lirik.y }} role="tooltip">
          {tampil
            .filter((e) => e.date === lirik.date)
            .map((e) => (
              <div key={e.id}>
                <img src={photoOf(e)} alt="" />
                <p>
                  <b>{e.title}</b>
                  <span>
                    {e.time} · {e.place || 'Tempat menyusul'}
                  </span>
                  <em>{e.price ? rupiah(e.price) : 'Gratis'}</em>
                </p>
              </div>
            ))}
        </div>
      )}

      {chosen.length > 0 && (
        <div className="muncul-latar" onClick={() => setSelected('')}>
          <div
            className="muncul"
            style={{ '--x': `${asal.x}px`, '--y': `${asal.y}px` } as CSSProperties}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="silang" aria-label="Tutup" onClick={() => setSelected('')}>
              ✕
            </button>
            {chosen.map((e) => (
              <article key={e.id}>
                <img src={photoOf(e)} alt="" />
                <div>
                  <span>{tanggal(e.date)}</span>
                  <h3>{e.title}</h3>
                  <p>
                    {e.time} · {e.place || 'Tempat menyusul'}
                    <br />
                    {e.price ? rupiah(e.price) : 'Gratis'}
                    {e.quota > 0 && ` · sisa ${Math.max(0, e.quota - e.filled)} dari ${e.quota} kursi`}
                  </p>
                  <button onClick={() => open(e.id)}>Daftar →</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
