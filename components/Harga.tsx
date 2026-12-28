'use client';
import { useEffect, useRef, useState } from 'react';
import '../app/bayar.css';

export default function Harga({ awal }: { awal: number }) {
  const [bayar, setBayar] = useState(awal > 0);
  const kotak = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const form = kotak.current?.closest('form');
    const ulang = () => setBayar(awal > 0);
    form?.addEventListener('reset', ulang);
    return () => form?.removeEventListener('reset', ulang);
  }, [awal]);

  return (
    <div className="jenis wide" ref={kotak}>
      <b>Jenis event</b>
      {[false, true].map((v) => (
        <label key={String(v)}>
          <input type="radio" name="jenis" defaultChecked={v === awal > 0} onChange={() => setBayar(v)} />
          {v ? 'Berbayar' : 'Gratis'}
        </label>
      ))}
      {bayar ? (
        <input name="price" type="number" min="1" defaultValue={awal || ''} placeholder="Harga tiket (Rp)" required />
      ) : (
        <input name="price" type="hidden" value="0" />
      )}
      <small>
        {bayar
          ? 'Peserta melihat rekening + QRIS dan wajib upload bukti transfer.'
          : 'Peserta langsung terdaftar, tanpa rekening dan QRIS.'}
      </small>
    </div>
  );
}
