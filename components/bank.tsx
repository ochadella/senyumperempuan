'use client';
import { useState } from 'react';

export const daftarBank = ['BSI', 'Mandiri', 'BCA', 'BNI', 'BRI', 'BTN', 'CIMB Niaga', 'Permata', 'Danamon', 'Muamalat', 'Jago', 'SeaBank'];
export type Rekening = { bank: string; nomor: string; nama: string };
export type Bayaran = { rekening: Rekening[]; catatan: string; wa: string };

export function baca(teks = ''): Bayaran {
  const ambil = (k: string) => teks.match(new RegExp(`^${k}: (.*)$`, 'm'))?.[1] || '';
  const rekening = [...teks.matchAll(/^Rekening: (.*?) \| (.*?) \| (.*)$/gm)].map((m) => ({ bank: m[1], nomor: m[2], nama: m[3] }));
  if (!rekening.length && ambil('Bank')) rekening.push({ bank: ambil('Bank'), nomor: ambil('No. rekening'), nama: ambil('Atas nama') });
  return { rekening, catatan: ambil('Catatan'), wa: ambil('Konfirmasi') };
}

export const tulis = (b: Bayaran) =>
  [...b.rekening.map((r) => `Rekening: ${r.bank} | ${r.nomor} | ${r.nama}`), `Catatan: ${b.catatan}`, `Konfirmasi: ${b.wa}`].join('\n');

export function LogoBank({ bank }: { bank: string }) {
  const [gagal, setGagal] = useState('');
  const berkas = `/aset/bank/${bank.toLowerCase().replace(/[^a-z]/g, '')}.svg`;
  return (
    <span className="logo-bank">
      {gagal === berkas || !bank ? (
        <svg viewBox="0 0 24 24" role="img" aria-label={bank || 'Bank'}>
          <path d="M3 9l9-5 9 5zM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
        </svg>
      ) : (
        <img src={berkas} alt={bank} onError={() => setGagal(berkas)} ref={(i) => { if (i?.complete && !i.naturalWidth) setGagal(berkas); }} />
      )}
    </span>
  );
}
