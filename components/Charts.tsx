'use client';
import '../app/grafik.css';
import { rupiah, Sum } from './shared';

export function Bars({ rows }: { rows: Sum[] }) {
  const data = rows.slice(-6).map((r) => ({
    label: new Date(r.key + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'short' }),
    in: r.ticket + r.income,
    out: r.expense,
  }));
  if (!data.length) return <p className="muted">Belum ada data keuangan.</p>;
  const max = Math.max(1, ...data.flatMap((d) => [d.in, d.out]));
  const atas = Math.ceil(max / 500000) * 500000;
  const short = (n: number) =>
    n >= 1e6 ? `${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt` : n ? `${Math.round(n / 1000)} rb` : '0';
  return (
    <div className="grafik-bulan">
      <p>
        <span className="masuk">Pemasukan (tiket + donasi)</span>
        <span className="keluar">Pengeluaran</span>
      </p>
      <div className="bidang">
        <div className="sumbu">
          {[1, 0.75, 0.5, 0.25, 0].map((f) => (
            <span key={f}>{short(atas * f)}</span>
          ))}
        </div>
        <div className="kolom">
          {data.map((d, i) => (
            <div key={i}>
              <div className="pasang">
                {[d.in, d.out].map((v, j) => (
                  <i key={j} className={j ? 'keluar' : 'masuk'} style={{ height: `${(v / atas) * 100}%` }} title={'Rp' + v.toLocaleString('id-ID')} />
                ))}
              </div>
              <b>{d.label}</b>
              <small className="masuk">+ {short(d.in)}</small>
              <small className="keluar">− {short(d.out)}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Donut({ items }: { items: [string, number, string][] }) {
  const total = items.reduce((a, x) => a + x[1], 0);
  let offset = 0;
  return (
    <div className="center">
      <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Status pendaftar">
        <circle r="70" cx="90" cy="90" fill="none" stroke="#fbe0ec" strokeWidth="26" />
        {items.map(([label, value, color]) => {
          const part = total ? (value / total) * 439.8 : 0;
          const el = (
            <circle
              key={label}
              r="70"
              cx="90"
              cy="90"
              fill="none"
              stroke={color}
              strokeWidth="26"
              strokeDasharray={`${Math.max(0, part - 2)} 439.8`}
              strokeDashoffset={-offset}
              transform="rotate(-90 90 90)"
            >
              <title>{`${label}: ${value}`}</title>
            </circle>
          );
          offset += part;
          return el;
        })}
        <text x="90" y="100" textAnchor="middle" fontSize="30">
          {total}
        </text>
      </svg>
      <p className="legend">
        {items.map(([l, v, c]) => (
          <span key={l}>
            <i style={{ background: c }} />
            {l} {v}{' '}
          </span>
        ))}
      </p>
    </div>
  );
}

export const Meter = ({ label, value, max }: { label: string; value: number; max: number }) => (
  <div className="meter">
    <div className="row between">
      <b>{label}</b>
      <span className="muted">
        {value}
        {max ? `/${max}` : ''}
      </span>
    </div>
    <div>
      <span style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
    </div>
  </div>
);
