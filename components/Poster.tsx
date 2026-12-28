'use client';
import { Event, photoOf, rupiah, tanggal } from './shared';
import '../app/poster.css';

export default function Poster({ event, onOpen }: { event: Event; onOpen: () => void }) {
  const hari = new Date(event.date + 'T00:00:00');
  return (
    <article className="poster">
      <i className="isolasi" />
      <figure>
        <img src={photoOf(event)} alt="" />
        <time dateTime={event.date} title={tanggal(event.date)}>
          <b>{String(hari.getDate()).padStart(2, '0')}</b>
          {hari.toLocaleDateString('id-ID', { month: 'short' })}
        </time>
        <span>{event.closed || (event.quota ? `${event.filled}/${event.quota} kursi` : 'Daftar dibuka')}</span>
      </figure>
      <h3>{event.title}</h3>
      <p>
        {event.time} · {event.place || 'Tempat menyusul'}
      </p>
      <div>
        <strong>{event.price ? rupiah(event.price) : 'Gratis'}</strong>
        <button type="button" onClick={onOpen}>
          Lihat detail
        </button>
      </div>
    </article>
  );
}
