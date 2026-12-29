'use client';
import { useRef, useState } from 'react';
import { Event, photoOf } from './shared';
import '../app/geser.css';

export default function FotoGeser({ event }: { event: Event }) {
  const [aktif, setAktif] = useState(0);
  const rel = useRef<HTMLDivElement>(null);
  const semua = [photoOf(event), ...(event.fotos || []).map((v, i) => `/api/img/${event.id}?n=${i + 1}&v=${v}`)];
  if (semua.length < 2) return <img className="modal-foto" src={semua[0]} alt="" />;
  const ke = (n: number) => {
    const el = rel.current!;
    el.scrollTo({ left: el.clientWidth * ((n + semua.length) % semua.length), behavior: 'smooth' });
  };
  return (
    <div className="geser">
      <div className="geser-rel" ref={rel} onScroll={(e) => setAktif(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {semua.map((src, i) => (
          <img src={src} alt={`Foto ${i + 1} ${event.title}`} key={src} />
        ))}
      </div>
      <button type="button" className="geser-panah kiri" aria-label="Foto sebelumnya" onClick={() => ke(aktif - 1)}>
        ‹
      </button>
      <button type="button" className="geser-panah kanan" aria-label="Foto berikutnya" onClick={() => ke(aktif + 1)}>
        ›
      </button>
      <span className="geser-hitung">
        {aktif + 1} / {semua.length}
      </span>
    </div>
  );
}
