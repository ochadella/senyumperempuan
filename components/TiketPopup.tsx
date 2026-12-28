'use client';
import { useEffect, useRef, useState } from 'react';
import { Event, Reg } from './shared';
import { gambarTiket, unduhPdf } from './tiket';
import '../app/tiket.css';

export default function TiketPopup({ reg, event, nama, tutup }: { reg: Reg; event: Event; nama: string; tutup: () => void }) {
  const kotak = useRef<HTMLDialogElement>(null);
  const [kanvas, setKanvas] = useState<HTMLCanvasElement | null>(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    if (!kotak.current?.open) kotak.current?.showModal();
    gambarTiket(reg, event, nama).then(setKanvas, () => setGagal(true));
  }, [reg, event, nama]);

  return (
    <dialog ref={kotak} className="tiket-popup" onClose={tutup}>
      {kanvas ? <img src={kanvas.toDataURL()} alt={`Tiket ${event.title}, kode ${reg.code}`} /> : <p>{gagal ? 'Tiket gagal dibuat. Coba tutup lalu buka lagi.' : 'Menyiapkan tiket...'}</p>}
      <div>
        <button type="button" disabled={!kanvas} onClick={() => unduhPdf(kanvas!, `tiket-${reg.code}.pdf`)}>
          Cetak tiket (PDF)
        </button>
        {event.maps && (
          <a href={event.maps} target="_blank" rel="noreferrer">Lokasi (Maps)</a>
        )}
        {event.waLink && (
          <a href={event.waLink} target="_blank" rel="noreferrer">
            Gabung channel WA
          </a>
        )}
        <button type="button" onClick={() => kotak.current?.close()}>
          Tutup
        </button>
      </div>
    </dialog>
  );
}
