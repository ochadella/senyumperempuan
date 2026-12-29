'use client';
import { konfirmasi } from './konfirmasi';
import { ComponentType, useRef, useState } from 'react';
import { eksporExcel } from './excel';
import EventCalendar from './EventCalendar';
import { Act, Data, Event, photoOf, rupiah, tanggal } from './shared';
import '../app/daftar.css';

const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const namaStatus = { soon: 'Coming soon', open: 'Dibuka', closed: 'Ditutup', canceled: 'Dibatalkan' };
const namaBulan = (k: string) => `${bulan[Number(k.slice(5, 7)) - 1]} ${k.slice(0, 4)}`;
const jenis = (e: Event) => (e.status === 'canceled' ? 'batal' : !e.closed ? 'buka' : e.status === 'soon' ? 'segera' : 'tutup');
const saring = { semua: 'Semua', buka: 'Dibuka', segera: 'Segera hadir', tutup: 'Ditutup', batal: 'Dibatalkan' };

export default function DaftarEvent({
  data,
  act,
  Form,
}: {
  data: Data;
  act: Act;
  Form: ComponentType<{ event?: Event; act: Act; done: () => void }>;
}) {
  const [edit, setEdit] = useState<Event>();
  const [bl, setBl] = useState('');
  const [status, setStatus] = useState<keyof typeof saring>('semua');
  const [cari, setCari] = useState('');
  const form = useRef<HTMLDivElement>(null);

  const buka = (e: Event) => {
    setEdit(e);
    form.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const batalkan = async (e: Event) => (await konfirmasi(`Batalkan "${e.title}"?`)) && act('event/cancel', { id: e.id });
  const hapus = async (e: Event) => (await konfirmasi(`Hapus "${e.title}" dari daftar event?`)) && act('event/delete', { id: e.id });

  const semuaBulan = [...new Set(data.events.map((e) => e.date.slice(0, 7)))].sort().reverse();
  const tampil = data.events
    .filter((e) => (!bl || e.date.startsWith(bl)) && (status === 'semua' || jenis(e) === status))
    .filter((e) => `${e.title} ${e.place}`.toLowerCase().includes(cari.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));
  const kelompok = [...new Set(tampil.map((e) => e.date.slice(0, 7)))];

  const ekspor = () =>
    eksporExcel('daftar-event.xlsx', [
      {
        nama: 'Event',
        judul: ['Judul', 'Tanggal', 'Jam', 'Tempat', 'Status', 'Terisi', 'Kuota', 'Harga'],
        baris: tampil.map((e) => [e.title, e.date, e.time, e.place, namaStatus[e.status], e.filled, e.quota, e.price]),
      },
    ]);

  return (
    <div className="daftar-event">
      <EventCalendar
        events={data.events}
        actions={(e) => (
          <>
            <button onClick={() => buka(e)}>Edit</button>
            <button className="ghost" onClick={() => batalkan(e)}>
              Batalkan
            </button>
            <button className="ghost" onClick={() => hapus(e)}>
              Hapus
            </button>
          </>
        )}
      />

      <div className="split">
        <div className="card">
          <div className="kepala-daftar">
            <h3>Semua event</h3>
            <button className="ekspor-event" onClick={ekspor}>
              Export Excel
            </button>
          </div>
          <div className="saring">
            <input placeholder="Cari judul atau tempat" value={cari} onChange={(e) => setCari(e.target.value)} />
            <select value={bl} onChange={(e) => setBl(e.target.value)} aria-label="Bulan">
              <option value="">Semua bulan</option>
              {semuaBulan.map((k) => (
                <option key={k} value={k}>
                  {namaBulan(k)}
                </option>
              ))}
            </select>
            <div>
              {(Object.keys(saring) as (keyof typeof saring)[]).map((k) => (
                <button key={k} className={status === k ? 'aktif' : ''} onClick={() => setStatus(k)}>
                  {saring[k]}
                </button>
              ))}
            </div>
          </div>
          {kelompok.map((k) => (
            <div key={k} className="per-bulan">
              <h4>{namaBulan(k)}</h4>
              {tampil
                .filter((e) => e.date.startsWith(k))
                .map((e) => (
                  <article key={e.id} className={`acara j-${jenis(e)}`}>
                    <div className="tgl">
                      <b>{e.date.slice(8)}</b>
                      <span>{bulan[Number(e.date.slice(5, 7)) - 1].slice(0, 3)}</span>
                    </div>
                    <div className="info">
                      <b>{e.title}</b>
                      <small>{[e.time, e.place].filter(Boolean).join(' · ')}</small>
                      <p>
                        <span className="cap-status">
                          {e.status === 'canceled' ? 'Dibatalkan' : e.closed || 'Dibuka'}
                        </span>
                        <span className="cap-harga">{e.price ? rupiah(e.price) : 'Gratis'}</span>
                        <span className="cap-kuota">
                          {e.filled}
                          {e.quota ? `/${e.quota}` : ''} peserta
                        </span>
                      </p>
                    </div>
                    <div className="aksi">
                      <button onClick={() => buka(e)}>Edit</button>
                      {e.status !== 'canceled' && <button onClick={() => batalkan(e)}>Batalkan</button>}
                      <button onClick={() => hapus(e)}>Hapus</button>
                    </div>
                  </article>
                ))}
            </div>
          ))}
          {!tampil.length && <p>Tidak ada event yang cocok.</p>}
        </div>
        <div ref={form} className="cal-form">
          <Form key={edit?.id || 'new'} event={edit} act={act} done={() => setEdit(undefined)} />
        </div>
      </div>
    </div>
  );
}
