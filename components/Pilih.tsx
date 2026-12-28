'use client';
import { ReactNode, useEffect, useRef, useState } from 'react';
import '../app/pilihan.css';

export type Opsi = { value: string; judul: string; sub?: string; gambar?: ReactNode };

export default function Pilih({ label, value, opsi, onChange, kosong = 'Pilih' }: { label?: string; value: string; opsi: Opsi[]; onChange: (v: string) => void; kosong?: string }) {
  const [buka, setBuka] = useState(false);
  const kotak = useRef<HTMLDivElement>(null);
  const aktif = opsi.find((o) => o.value === value);

  useEffect(() => {
    if (!buka) return;
    const tutup = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !kotak.current?.contains(e.target as Node)) setBuka(false);
    };
    document.addEventListener('pointerdown', tutup);
    document.addEventListener('keydown', tutup);
    return () => {
      document.removeEventListener('pointerdown', tutup);
      document.removeEventListener('keydown', tutup);
    };
  }, [buka]);

  const isi = (o: Opsi) => (
    <>
      {o.gambar}
      <span>
        <b>{o.judul}</b>
        {o.sub && <small>{o.sub}</small>}
      </span>
    </>
  );

  return (
    <div className={buka ? 'pilih buka' : 'pilih'} ref={kotak}>
      {label && <p>{label}</p>}
      <button type="button" className="pilih-tombol" aria-expanded={buka} onClick={() => setBuka(!buka)}>
        {aktif ? isi(aktif) : <span><b>{kosong}</b></span>}
        <i />
      </button>
      {buka && (
        <div className="pilih-daftar">
          {opsi.map((o) => (
            <button
              type="button"
              key={o.value}
              className={o.value === value ? 'kini' : ''}
              onClick={() => {
                onChange(o.value);
                setBuka(false);
              }}
            >
              {isi(o)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
