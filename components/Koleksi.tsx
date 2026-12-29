import { useState } from 'react';
import { Data, Event, photoOf, tanggal } from './shared';
import '../app/koleksi.css';

export default function Koleksi({ data, go, list }: { data: Data; go: (p: string) => void; list: Event[] }) {
  const hadir = (e: Event) => data.myRegs.some((r) => r.eventId === e.id && r.attendedAt);
  const peserta = data.user?.role === 'peserta';
  const [belum, setBelum] = useState('');
  return (
    <div className="koleksi">
      <div className="koleksi-rak">
        {list.map((e) => {
          const ikut = peserta && hadir(e);
          return (
            <article className={peserta && !ikut ? 'koleksi-kartu belum' : 'koleksi-kartu'} key={e.id}>
              <i className="isolasi" />
              <img src={photoOf(e)} alt="" />
              {ikut && <em>HADIR</em>}
              <h3>{e.title}</h3>
              <p>{tanggal(e.date)}</p>
              {!data.user ? (
                <button type="button" onClick={() => go('masuk')}>
                  Masuk peserta
                </button>
              ) : !ikut ? (
                <span>{peserta ? 'Belum ikut' : 'Selesai'}</span>
              ) : (
                <div>
                  {([['Sertifikat', e.materialLink], ['Dokumentasi', e.docLink]] as const).filter(([nama, link]) => link || nama !== 'Sertifikat').map(([nama, link]) =>
                    link ? (
                      <a key={nama} href={link} target="_blank" rel="noreferrer">{nama}</a>
                    ) : (
                      <button type="button" key={nama} onClick={() => setBelum(e.id + nama)}>{nama}</button>
                    ),
                  )}
                  {belum.startsWith(e.id) && <span>{belum.slice(e.id.length)} belum tersedia</span>}
                  <button type="button" onClick={() => go('tiket')}>Buka kenangan</button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
