'use client';
import { FormEvent, useState } from 'react';
import { konfirmasi } from './konfirmasi';
import { Act, Data, rupiah, tanggal } from './shared';
import '../app/hitung.css';

const kosong = { htm: '', ss: '', implementasi: '' };
const kolom = [
  ['htm', 'Uang HTM'],
  ['ss', 'Uang SS'],
  ['implementasi', 'Implementasi (pengeluaran)'],
] as const;

export default function HitungEvent({ data, act }: { data: Data; act: Act }) {
  const [eventId, setEventId] = useState('');
  const [isi, setIsi] = useState(kosong);
  const tersimpan = data.hitung || {};
  const daftar = Object.entries(tersimpan).sort((a, b) => b[1].tanggal.localeCompare(a[1].tanggal));
  const profit = Number(isi.htm) - Number(isi.implementasi);
  const masukSaldo = profit + Number(isi.ss);
  const saldo = daftar.reduce((n, [, h]) => n + h.htm + h.ss - h.implementasi, 0);
  const tiket = data.finance!.byEvent.find((r) => r.key === eventId)?.ticket || 0;
  const pilih = (id: string) => {
    const h = tersimpan[id];
    setEventId(id);
    setIsi(h ? { htm: String(h.htm), ss: String(h.ss), implementasi: String(h.implementasi) } : kosong);
  };
  const simpan = async (e: FormEvent) => {
    e.preventDefault();
    if (await act('hitung', { eventId, ...isi })) pilih('');
  };

  return (
    <div className="hitung">
      <form className="card" onSubmit={simpan}>
        <h3>Profit per event</h3>
        <label>
          Event
          <select value={eventId} onChange={(e) => pilih(e.target.value)} required>
            <option value="" disabled>
              Pilih event
            </option>
            {data.events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} · {tanggal(e.date)}
              </option>
            ))}
          </select>
        </label>
        <div className="hitung-isi">
          {kolom.map(([k, nama]) => (
            <label key={k}>
              {nama}
              <input type="number" min="0" placeholder="0" value={isi[k]} onChange={(e) => setIsi({ ...isi, [k]: e.target.value })} />
            </label>
          ))}
        </div>
        {!!tiket && <small>Tiket yang sudah diverifikasi di web: {rupiah(tiket)}</small>}
        <div className="hitung-hasil">
          <span>Profit (HTM dikurangi implementasi)</span>
          <b>{rupiah(profit)}</b>
        </div>
        <small>Masuk saldo (profit ditambah uang SS): {rupiah(masukSaldo)}</small>
        <button>Simpan</button>
      </form>

      <div className="card">
        <div className="hitung-saldo">
          <span>Total saldo mengendap</span>
          <b>{rupiah(saldo)}</b>
        </div>
        {!daftar.length && <p className="muted">Belum ada event yang dihitung.</p>}
        {!!daftar.length && (
          <div className="scroll tabel">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>HTM</th>
                  <th>SS</th>
                  <th>Implementasi</th>
                  <th>Profit</th>
                  <th>Saldo</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {daftar.map(([id, h]) => (
                  <tr key={id}>
                    <td>
                      <b>{h.judul}</b>
                      <br />
                      <small>{tanggal(h.tanggal)}</small>
                    </td>
                    <td>{rupiah(h.htm)}</td>
                    <td>{rupiah(h.ss)}</td>
                    <td>{rupiah(h.implementasi)}</td>
                    <td>
                      <b>{rupiah(h.htm - h.implementasi)}</b>
                    </td>
                    <td>{rupiah(h.htm + h.ss - h.implementasi)}</td>
                    <td>
                      <button type="button" className="ghost" onClick={async () => (await konfirmasi(`Hapus hitungan "${h.judul}"?`)) && act('hitung', { eventId: id, hapus: true })}>
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
