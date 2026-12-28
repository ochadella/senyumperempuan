'use client';
import { useState } from 'react';
import Dashboard from './Dashboard';
import { Bars } from './Charts';
import { Data, Sum, rupiah } from './shared';
import '../app/bayar.css';

const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const nol: Sum = { ticket: 0, income: 0, subsidy: 0, expense: 0, net: 0, balance: 0 };

export default function Bulanan({ data, go }: { data: Data; go: (tab: string) => void }) {
  const finance = data.finance!;
  const sekarang = new Date().toLocaleDateString('en-CA').slice(0, 4);
  const tahunAda = [sekarang, ...finance.byMonth.map((r) => r.key!), ...data.events.map((e) => e.date)];
  const tahun = [...new Set(tahunAda.map((k) => k.slice(0, 4)))].sort();
  const [th, setTh] = useState(sekarang);
  const [bl, setBl] = useState('');
  const kunci = bl && `${th}-${bl}`;
  const regs = data.regs! as (NonNullable<Data['regs']>[number] & { createdAt: string })[];
  const dipakai = kunci
    ? regs.filter((r) => new Date(r.createdAt).toLocaleDateString('en-CA').startsWith(kunci))
    : regs;
  const acara = kunci
    ? data.events.filter((e) => e.date.startsWith(kunci) || dipakai.some((r) => r.eventId === e.id))
    : data.events;
  const saring: Data = kunci
    ? {
        ...data,
        regs: dipakai,
        events: acara,
        reviews: data.reviews!.filter((r) => acara.some((e) => e.id === r.eventId)),
        finance: {
          ...finance,
          total: finance.byMonth.find((r) => r.key === kunci) || nol,
          byMonth: finance.byMonth.filter((r) => r.key! <= kunci),
        },
      }
    : data;
  const baris = finance.byMonth.filter((r) => r.key!.startsWith(th));

  return (
    <>
      <div className="bulan">
        <select value={th} onChange={(e) => setTh(e.target.value)} aria-label="Tahun">
          {tahun.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button className={bl ? '' : 'aktif'} onClick={() => setBl('')}>
          Semua
        </button>
        {bulan.map((b, i) => {
          const n = String(i + 1).padStart(2, '0');
          return (
            <button key={b} className={bl === n ? 'aktif' : ''} onClick={() => setBl(n)}>
              {b}
            </button>
          );
        })}
      </div>
      <Dashboard key={kunci || 'semua'} data={saring} go={go} />
      <div className="lacak">
        <h3>Lacak keuangan {th}</h3>
        <Bars rows={baris} />
        <div className="geser">
          <table>
            <thead>
              <tr>
                {['Bulan', 'Tiket', 'Donasi', 'Subsidi', 'Pengeluaran', 'Profit', 'Saldo'].map((j) => (
                  <th key={j}>{j}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {baris.map((r) => (
                <tr key={r.key} className={r.key === kunci ? 'aktif' : ''} onClick={() => setBl(r.key!.slice(5))}>
                  <td>{bulan[Number(r.key!.slice(5)) - 1]}</td>
                  {[r.ticket, r.income, r.subsidy, r.expense, r.net, r.balance].map((n, i) => (
                    <td key={i}>{rupiah(n)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
