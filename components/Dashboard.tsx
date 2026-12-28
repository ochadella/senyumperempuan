'use client';
import { useState } from 'react';
import { Data, Reg, rupiah, tanggal, photoOf } from './shared';
import '../app/dashboard.css';

type Row = Reg & { createdAt: string };
const day = (d: Date) => d.toLocaleDateString('en-CA');
const ago = (iso: string) => {
  const h = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 36e5));
  return h < 1 ? 'baru saja' : h < 24 ? `${h} jam` : `${Math.floor(h / 24)} hari`;
};

function Ring({ percent, label, color }: { percent: number; label: string; color: string }) {
  return (
    <div className="ring" style={{ background: `conic-gradient(${color} ${percent * 3.6}deg, #fbe0ec 0)` }}>
      <div>
        <b>{percent}%</b>
        <span>{label}</span>
      </div>
    </div>
  );
}

function Trend({ points }: { points: { label: string; value: number }[] }) {
  if (points.length < 2) return <p className="muted">Grafik muncul setelah ada data 2 bulan.</p>;
  const max = Math.max(1, ...points.map((p) => p.value));
  const xy = points.map((p, i) => [8 + (i * 284) / (points.length - 1), 70 - (p.value / max) * 60]);
  const line = 'M' + xy.map((p) => p.join(' ')).join(' L');
  return (
    <svg viewBox="0 0 300 92" className="trend" role="img" aria-label="Tren pemasukan per bulan">
      <path d={`${line} L292 74 L8 74Z`} fill="#f7b8d1" opacity=".45" />
      <path d={line} fill="none" stroke="#c2366f" strokeWidth="2" />
      {xy.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="#c2366f">
            <title>{`${points[i].label}: ${rupiah(points[i].value)}`}</title>
          </circle>
          <text x={x} y="88" textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}>
            {points[i].label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Dashboard({ data, go }: { data: Data; go: (tab: string) => void }) {
  const [query, setQuery] = useState('');
  const regs = data.regs! as Row[];
  const today = day(new Date());
  const eventOf = (id: string) => data.events.find((e) => e.id === id);
  const upcoming = data.events.filter((e) => e.date >= today && e.status !== 'canceled');
  const pending = regs.filter((r) => r.status === 'pending').sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const shown = pending
    .filter((r) => `${r.user?.name} ${r.code}`.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 5);
  const recent = regs.filter((r) => Date.now() - Date.parse(r.createdAt) < 864e5);
  const confirmed = regs.filter((r) => r.status === 'confirmed');
  const attended = confirmed.filter((r) => r.attendedAt).length;

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 864e5);
    return {
      label: i === 6 ? 'Hari ini' : d.toLocaleDateString('id-ID', { weekday: 'short' }),
      value: regs.filter((r) => day(new Date(r.createdAt)) === day(d)).length,
    };
  });
  const weekTotal = week.reduce((a, d) => a + d.value, 0);
  const weekMax = Math.max(1, ...week.map((d) => d.value));

  const next = upcoming.find((e) => e.filled > 0) || upcoming[0];
  const limited = upcoming.filter((e) => e.quota);
  const seats = limited.reduce((a, e) => a + e.quota, 0);
  const filled = limited.reduce((a, e) => a + e.filled, 0);
  const nextFill = next?.quota ? Math.min(100, Math.round((next.filled / next.quota) * 100)) : 0;
  const waitDays = pending.map((r) => (Date.now() - Date.parse(r.createdAt)) / 864e5);
  const ages: [string, number, string][] = [
    ['< 1 hari', waitDays.filter((d) => d < 1).length, '#f3a3c3'],
    ['1–3 hari', waitDays.filter((d) => d >= 1 && d <= 3).length, '#d6407c'],
    ['> 3 hari', waitDays.filter((d) => d > 3).length, '#6d1a3f'],
  ];
  const money: [string, number, string][] = [
    ['Masuk', data.finance!.total.ticket + data.finance!.total.income, '#c2366f'],
    ['Keluar', data.finance!.total.expense, '#c98500'],
  ];
  const moneyMax = Math.max(1, ...money.map((m) => m[1]));
  const rated = data.reviews!;
  const rating = rated.length
    ? (rated.reduce((a, r) => a + r.rating, 0) / rated.length).toLocaleString('id-ID', { maximumFractionDigits: 1 })
    : '–';
  const finance = data.finance!;
  const trend = finance.byMonth.slice(-5).map((r) => ({
    label: new Date(r.key + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'short' }),
    value: r.ticket + r.income,
  }));

  return (
    <div className="dash">
      <div className="dash-head">
        <div>
          <p className="eyebrow">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h2>Halo, Mbak Syahnil</h2>
        </div>
        <input
          type="search"
          placeholder="Cari nama atau kode yang menunggu…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Cari pendaftar"
        />
      </div>

      <div className="brief">
        <p className="brief-label">Ringkasan hari ini</p>
        <h3>
          {recent.length} pendaftaran masuk dalam 24 jam. <b>{pending.length} menunggu ACC kamu.</b>
        </h3>
        <div className="brief-cards">
          <button onClick={() => go('Event')}>
            <span className="kpi-title">Event terdekat</span>
            <span className="kpi-row">
              <span
                className="mini-ring"
                style={{ background: `conic-gradient(#c2366f ${nextFill * 3.6}deg, #fbe0ec 0)` }}
              >
                <span>{nextFill}%</span>
              </span>
              <span className="kpi-text">
                <b>{next ? next.title : 'Belum ada event'}</b>
                <small>{next ? tanggal(next.date) : 'Tambah event baru'}</small>
                {next && (
                  <small>
                    {next.filled}
                    {next.quota ? ` dari ${next.quota} kursi` : ' pendaftar'}
                  </small>
                )}
              </span>
            </span>
          </button>
          <button onClick={() => go('Peserta')}>
            <span className="kpi-title">Antrean verifikasi</span>
            <span className="kpi-big">
              {pending.length} <small>bukti</small>
            </span>
            <span className="stack">
              {ages.map(
                ([label, n, color]) =>
                  n > 0 && <i key={label} style={{ flexGrow: n, background: color }} title={`${label}: ${n}`} />,
              )}
            </span>
            <span className="stack-keys">
              {ages.map(([label, n, color]) => (
                <small key={label}>
                  <i style={{ background: color }} />
                  {label} <b>{n}</b>
                </small>
              ))}
            </span>
          </button>
          <button onClick={() => go('Keuangan')}>
            <span className="kpi-title">Keuangan</span>
            <span className="kpi-big">
              {rupiah(finance.total.net)} <small>profit</small>
            </span>
            {money.map(([label, n, color]) => (
              <span className="hbar" key={label}>
                <small>{label}</small>
                <span>
                  <i style={{ width: `${(n / moneyMax) * 100}%`, background: color }} />
                </span>
                <b>{rupiah(n)}</b>
              </span>
            ))}
          </button>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-main">
          <div className="panel">
            <div className="panel-head">
              <h3>
                Perlu keputusan <span className="pill">{pending.length}</span>
              </h3>
              <button className="link" onClick={() => go('Peserta')}>
                Lihat semua →
              </button>
            </div>
            <p className="muted small-text">Diurutkan dari yang paling lama menunggu.</p>
            {shown.map((r, i) => {
              const e = eventOf(r.eventId);
              const urgent = !!e && (Date.parse(e.date) - Date.parse(today)) / 864e5 <= 3;
              return (
                <div className="task" key={r.id}>
                  {e && <img src={photoOf(e)} alt="" />}
                  <div>
                    <b>Cek bukti transfer {r.user?.name}</b>
                    <span>
                      {e?.title} · {rupiah(r.amount)}{' '}
                      <em className={urgent ? 'warn' : ''}>{urgent ? 'Mendesak' : 'Menunggu'}</em>
                    </span>
                  </div>
                  <small>{ago(r.createdAt)}</small>
                  <button className={i === 0 ? '' : 'ghost'} onClick={() => go('Peserta')}>
                    Review
                  </button>
                </div>
              );
            })}
            {!shown.length && <p className="muted">{query ? 'Tidak ketemu.' : 'Semua sudah dicek. 🎉'}</p>}
          </div>

          <div className="panel duo">
            <div>
              <p className="small-text muted">Pendaftaran · 7 hari terakhir</p>
              <p className="big">
                {weekTotal} <small>orang</small>
              </p>
              <div className="pillbars">
                {week.map((d, i) => (
                  <div key={i} title={`${d.label}: ${d.value} pendaftar`}>
                    <b>{d.value}</b>
                    <span>
                      <i style={{ height: `${(d.value / weekMax) * 100}%` }} />
                    </span>
                    <small>{d.label}</small>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="small-text muted">Kehadiran</p>
              <Ring
                percent={confirmed.length ? Math.round((attended / confirmed.length) * 100) : 0}
                label="hadir"
                color="#c2366f"
              />
              <ul className="keys">
                <li>
                  <i style={{ background: '#c2366f' }} />
                  Sudah hadir <b>{attended}</b>
                </li>
                <li>
                  <i style={{ background: '#fbe0ec' }} />
                  Belum hadir <b>{confirmed.length - attended}</b>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="dash-side">
          <div className="panel">
            <div className="panel-head">
              <h3>Agenda</h3>
              <button className="link" onClick={() => go('Event')}>
                Kelola →
              </button>
            </div>
            {upcoming.slice(0, 3).map((e) => (
              <div className="agenda" key={e.id}>
                <time>
                  {new Date(e.date + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </time>
                <img src={photoOf(e)} alt="" />
                <div>
                  <b>{e.title}</b>
                  <span>{e.place || 'Tempat menyusul'}</span>
                </div>
              </div>
            ))}
            {!upcoming.length && <p className="muted">Belum ada agenda.</p>}
          </div>
          <div className="panel">
            <h3>Denyut komunitas</h3>
            <div className="pulse">
              <Ring percent={seats ? Math.round((filled / seats) * 100) : 0} label="terisi" color="#a82860" />
              <ul className="keys">
                <li>
                  Kursi terisi <b>{filled}</b>
                </li>
                <li>
                  Kursi kosong <b>{Math.max(0, seats - filled)}</b>
                </li>
                <li>
                  Rating acara <b>★ {rating}</b>
                </li>
              </ul>
            </div>
            <p className="small-text muted">Pemasukan per bulan</p>
            <Trend points={trend} />
          </div>
          {rated.some((r) => r.feedback) && (
            <div className="panel">
              <h3>Saran terbaru</h3>
              {rated
                .filter((r) => r.feedback)
                .slice(0, 3)
                .map((r, i) => (
                  <p className="quote" key={i}>
                    {r.feedback}
                    <span>
                      {r.name} · {'★'.repeat(r.rating)}
                    </span>
                  </p>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
