'use client';
import { eksporExcel } from './excel';
import { Data, Sum } from './shared';
import '../app/akun.css';

const uang = ['Tiket', 'Donasi', 'Subsidi', 'Pengeluaran', 'Profit', 'Saldo'];
const angka = (r: Sum) => [r.ticket, r.income, r.subsidy, r.expense, r.net, r.balance];
const jenis: Record<string, string> = { income: 'Donasi', subsidy: 'Subsidi', expense: 'Pengeluaran' };

export default function EksporKeuangan({ data }: { data: Data }) {
  const nama = (id?: string) => data.events.find((e) => e.id === id)?.title || 'Tanpa event';
  return (
    <button
      className="ekspor"
      onClick={() =>
        eksporExcel('keuangan.xlsx', [
          { nama: 'Profit event', judul: ['Event', 'Tanggal', 'Uang HTM', 'Uang SS', 'Implementasi', 'Profit', 'Saldo'], baris: Object.values(data.hitung || {}).map((h) => [h.judul, h.tanggal, h.htm, h.ss, h.implementasi, h.htm - h.implementasi, h.htm + h.ss - h.implementasi]) },
          { nama: 'Per bulan', judul: ['Bulan', ...uang], baris: data.finance!.byMonth.map((r) => [r.key!, ...angka(r)]) },
          { nama: 'Per event', judul: ['Event', ...uang], baris: data.finance!.byEvent.map((r) => [nama(r.key), ...angka(r)]) },
          {
            nama: 'Catatan',
            judul: ['Tanggal', 'Jenis', 'Nominal', 'Event', 'Keterangan'],
            baris: data.ledger!.map((l) => [l.date, jenis[l.type] || l.type, l.amount, nama(l.eventId), l.note || '']),
          },
        ])
      }
    >
      Export Excel
    </button>
  );
}
