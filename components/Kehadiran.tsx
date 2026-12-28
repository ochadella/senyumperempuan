'use client';
import Pilih from './Pilih';
import { useEffect, useState } from 'react';
import { eksporExcel } from './excel';
import { Data, tanggal } from './shared';
import '../app/akun.css';

export default function Kehadiran({ data }: { data: Data }) {
  const [eventId, setEvent] = useState(data.events.find((e) => e.filled)?.id || data.events[0]?.id || '');
  const [pilih, setPilih] = useState('semua');
  const acara = data.events.find((e) => e.id === eventId);
  const [, segarkan] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => segarkan((n) => n + 1), 30000);
    return () => window.clearInterval(t);
  }, []);
  const jam = acara?.time.match(/\d{1,2}[.:]\d{2}/g);
  const akhir = jam && jam.length > 1 ? jam[jam.length - 1].replace('.', ':').padStart(5, '0') : '23:59';
  const selesai = !!acara && Date.now() > Date.parse(`${acara.date}T${akhir}:00+07:00`);
  const belum = selesai ? 'Tidak hadir' : 'Menunggu scan';
  const semua = data.regs!.filter((r) => r.eventId === eventId && r.status === 'confirmed');
  const hadir = semua.filter((r) => r.attendedAt).length;
  const tampil = semua.filter((r) => pilih === 'semua' || (pilih === 'hadir') === !!r.attendedAt);
  const judul = ['Nama', 'No. WA', 'Kode tiket', 'Kehadiran'];
  const baris = tampil.map((r) => [r.user?.name || '', r.user?.phone || '', r.code, r.attendedAt ? 'Hadir' : belum]);
  return (
    <div className="lacak akun hadir-tabel">
      <div className="akun-alat">
        <h3>
          {hadir} hadir <small>dari {semua.length} peserta</small>
        </h3>
        <Pilih value={eventId} onChange={setEvent} opsi={data.events.map((e) => ({ value: e.id, judul: e.title, sub: tanggal(e.date) }))} />
        <select value={pilih} onChange={(e) => setPilih(e.target.value)} aria-label="Saring">
          <option value="semua">Semua</option>
          <option value="hadir">Hadir</option>
          <option value="tidak">{belum}</option>
        </select>
        <button className="ekspor" onClick={() => eksporExcel('kehadiran.xlsx', [{ nama: 'Kehadiran', judul, baris }])}>
          Export Excel
        </button>
      </div>
      {acara && (
        <p className={selesai ? 'rekap selesai' : 'rekap'}>
          {selesai
            ? `Acara sudah selesai. Dari ${semua.length} pendaftar, ${hadir} hadir dan ${semua.length - hadir} tidak hadir.`
            : `Rekap tidak hadir muncul otomatis setelah acara selesai (${tanggal(acara.date)}, ${akhir.replace(':', '.')} WIB).`}
        </p>
      )}
      <div className="geser">
        <table>
          <thead>
            <tr>{judul.map((j) => <th key={j}>{j}</th>)}</tr>
          </thead>
          <tbody>
            {baris.map((b) => (
              <tr key={b[2]}>{b.map((v, i) => <td key={i}>{i === 3 ? <span className={v === 'Hadir' ? 'absen absen-ya' : v === 'Tidak hadir' ? 'absen absen-tidak' : 'absen'}>{v}</span> : v}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {!baris.length && <p>Belum ada data.</p>}
    </div>
  );
}
