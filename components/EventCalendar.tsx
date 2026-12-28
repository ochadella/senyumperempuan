'use client';
import { ReactNode, useRef, useState } from 'react';
import { Event, rupiah, tanggal, photoOf } from './shared';
import '../app/calendar.css';

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const monthKey = (d: Date) => d.toLocaleDateString('en-CA').slice(0, 7);

export default function EventCalendar({
  events,
  open,
  actions,
  start,
}: {
  events: Event[];
  open?: (id: string) => void;
  actions?: (e: Event) => ReactNode;
  start?: string;
}) {
  const [month, setMonth] = useState(() => {
    if (start) return start;
    const now = new Date().toLocaleDateString('en-CA');
    const next = events
      .filter((e) => e.date >= now && e.status !== 'canceled')
      .map((e) => e.date)
      .sort()[0];
    return next ? next.slice(0, 7) : now.slice(0, 7);
  });
  const [selected, setSelected] = useState('');
  const detail = useRef<HTMLDivElement>(null);
  const [y, m] = month.split('-').map(Number);
  const today = new Date().toLocaleDateString('en-CA');
  const list = events.filter((e) => e.date.startsWith(month) && e.status !== 'canceled');
  const chosen = list.filter((e) => e.date === selected);
  const others = list.filter((e) => e.date !== selected);
  const lead = new Date(y, m - 1, 1).getDay();
  const total = new Date(y, m, 0).getDate();
  const cells = Math.ceil((lead + total) / 7) * 7;

  const go = (d: Date) => {
    setMonth(monthKey(d));
    setSelected('');
  };
  const pick = (date: string) => {
    setSelected(date);
    setTimeout(() => {
      if (window.innerWidth <= 820) detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  return (
    <section className={`cal ${chosen.length ? 'split-view' : ''}`}>
      <div className="cal-head">
        {[1, 2, 3, 4, 5].map((n) => (
          <img key={n} className={`cal-petal p${n}`} src="/petal.png" alt="" />
        ))}
        <div>
          <p>{list.length ? `${list.length} acara bulan ini` : 'Belum ada acara bulan ini'}</p>
          <h2>
            {new Date(y, m - 1).toLocaleDateString('id-ID', { month: 'long' })} <i>{y}</i>
          </h2>
        </div>
        <div className="cal-nav">
          <button aria-label="Bulan sebelumnya" onClick={() => go(new Date(y, m - 2, 1))}>
            ‹
          </button>
          <button onClick={() => go(new Date())}>Hari ini</button>
          <button aria-label="Bulan berikutnya" onClick={() => go(new Date(y, m, 1))}>
            ›
          </button>
        </div>
      </div>

      <div className="cal-body">
        <div>
          <div className="cal-grid">
            {DAYS.map((d) => (
              <b key={d}>{d}</b>
            ))}
            {Array.from({ length: cells }, (_, i) => {
              const d = new Date(y, m - 1, i - lead + 1);
              const date = d.toLocaleDateString('en-CA');
              const outside = d.getMonth() !== m - 1;
              const here = outside ? [] : list.filter((e) => e.date === date);
              if (!here.length)
                return (
                  <span
                    key={i}
                    className={`day ${outside ? 'outside' : ''} ${date === today && !outside ? 'today' : ''}`}
                  >
                    {d.getDate()}
                  </span>
                );
              return (
                <button
                  key={i}
                  className={`day has ${date === selected ? 'selected' : ''}`}
                  aria-pressed={date === selected}
                  aria-label={`${tanggal(date)}: ${here.map((e) => e.title).join(', ')}`}
                  onClick={() => pick(date)}
                >
                  <img src={photoOf(here[0])} alt="" />
                  <em>{d.getDate()}</em>
                  <span>
                    {here[0].title}
                    {here.length > 1 && ` +${here.length - 1}`}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="cal-hint">
            {chosen.length
              ? '● Dipilih   ○ Ada acara'
              : list.length
                ? 'Ketuk tanggal berfoto untuk melihat detail acara.'
                : 'Coba lihat bulan berikutnya.'}
          </p>
        </div>

        {chosen.length > 0 && (
          <div className="cal-detail" ref={detail}>
            <button className="cal-close" onClick={() => setSelected('')}>
              Tutup ×
            </button>
            {chosen.map((e) => (
              <article className="feature" key={e.id}>
                <img src={photoOf(e)} alt="" />
                <div>
                  <span className="tag">{tanggal(e.date)}</span>
                  <h3>{e.title}</h3>
                  <p>
                    {e.time} · {e.place || 'Tempat menyusul'}
                    <br />
                    {e.price ? rupiah(e.price) : 'Gratis'}
                    {e.quota > 0 && ` · sisa ${Math.max(0, e.quota - e.filled)} dari ${e.quota} kursi`}
                  </p>
                  <div className="row">
                    {actions ? actions(e) : <button onClick={() => open?.(e.id)}>Daftar →</button>}
                  </div>
                </div>
              </article>
            ))}
            {others.length > 0 && <h4>Acara lain bulan ini</h4>}
            {others.map((e) => (
              <button className="other" key={e.id} onClick={() => pick(e.date)}>
                <img src={photoOf(e)} alt="" />
                <span>
                  <b>{e.title}</b>
                  <small>
                    {tanggal(e.date)} · {e.price ? rupiah(e.price) : 'Gratis'}
                  </small>
                  {e.quota > 0 && (
                    <i>
                      <u style={{ width: `${Math.min(100, (e.filled / e.quota) * 100)}%` }} />
                    </i>
                  )}
                </span>
                →
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
