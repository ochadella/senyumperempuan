'use client';
import { useEffect, useRef, useState } from 'react';
import '../app/bayar.css';

export default function Harga({ awal }: { awal: number }) {
  const [bayar, setBayar] = useState(awal > 0);
  const [paket, setPaket] = useState(false);
  const kotak = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const form = kotak.current?.closest('form');
    const cek = () => setPaket(!!form?.querySelector<HTMLTextAreaElement>('textarea[name="paket"]')?.value.trim());
    const ulang = () => {
      setBayar(awal > 0);
      setTimeout(cek);
    };
    cek();
    form?.addEventListener('input', cek);
    form?.addEventListener('reset', ulang);
    return () => {
      form?.removeEventListener('input', cek);
      form?.removeEventListener('reset', ulang);
    };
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
      {bayar && !paket ? (
        <input name="price" type="number" min="1" defaultValue={awal || ''} placeholder="Harga tiket (Rp)" required />
      ) : (
        <input name="price" type="hidden" value="0" />
      )}
      <small>
        {paket
          ? 'Harga ikut paket tiket di atas. Peserta wajib upload bukti transfer.'
          : bayar
          ? 'Peserta melihat rekening + QRIS dan wajib upload bukti transfer.'
          : 'Peserta langsung terdaftar, tanpa rekening dan QRIS.'}
      </small>
    </div>
  );
}
