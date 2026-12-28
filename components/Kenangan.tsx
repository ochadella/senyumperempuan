'use client';
import { useState } from 'react';
import { Act, Data, Event, Reg, photoOf, statusLabel, tanggal } from './shared';
import TiketPopup from './TiketPopup';
import Rangkai from './Rangkai';
import '../app/kenangan.css';

const keadaan = (r: Reg, e?: Event) => {
  if (!e) return 'Dibatalkan';
  if (r.status !== 'confirmed') return statusLabel[r.status];
  if (!r.attendedAt) return 'Lihat tiket';
  if (!e.materialLink) return '🔒 Menunggu sertifikat';
  if (!e.docLink) return '🔒 Menunggu dokumentasi';
  return 'Rangkai buket';
};

export function Tickets({ data, act }: { data: Data; act: Act }) {
  const [buka, setBuka] = useState(data.myRegs[0]?.id || '');
  const [cetak, setCetak] = useState(false);
  const [tiket, setTiket] = useState('');
  const [belum, setBelum] = useState('');
  const r = data.myRegs.find((x) => x.id === buka) || data.myRegs[0];
  const e = data.events.find((x) => x.id === r?.eventId);
  const print = () => {
    setCetak(true);
    setTimeout(() => window.print(), 300);
  };
  const wa = e?.waLink && (
    <a className="btn ghost" href={e.waLink} target="_blank" rel="noreferrer">
      Gabung channel WA
    </a>
  );

  return (
    <section className="kenangan">
      <h2>Kenanganku</h2>
      <p className="muted">Tiap event jadi satu kartu kenangan.</p>
      {!r && <p className="muted">Kamu belum mendaftar event.</p>}
      <div className="album">
        {data.myRegs.map((x) => {
          const ev = data.events.find((y) => y.id === x.eventId);
          const status = keadaan(x, ev);
          return (
            <button
              type="button"
              key={x.id}
              className={`${x.id === r?.id ? 'aktif' : ''}${status.startsWith('🔒') ? ' kunci' : ''}`}
              onClick={() => {
                setBuka(x.id);
                setCetak(false);
                if (status === 'Lihat tiket') setTiket(x.id);
              }}
            >
              {ev && <img src={photoOf(ev)} alt="" />}
              <b>{ev?.title || x.code}</b>
              <small>{ev && tanggal(ev.date)}</small>
              <span>{status}</span>
            </button>
          );
        })}
      </div>

      {r && !e && <p className="card">Event dibatalkan ({r.code}). Hubungi admin.</p>}
      {r && e && r.status !== 'confirmed' && (
        <article className="card">
          <h3>{e.title}</h3>
          <p>{statusLabel[r.status]}</p>
          <p className="muted">
            {r.status === 'pending' ? 'QR tiket muncul setelah admin memverifikasi pembayaran.' : 'Buka menu Event untuk upload ulang bukti.'}
          </p>
        </article>
      )}
      {r && e && tiket === r.id && <TiketPopup reg={r} event={e} nama={data.user!.name} tutup={() => setTiket('')} />}
      {r && e && r.attendedAt && (
        <div key={r.id}>
          <div className="row tombol-kenangan">
            {e.materialLink && <button onClick={print}>Unduh sertifikat (PDF)</button>}
            {([['Sertifikat', e.materialLink], ['Dokumentasi', e.docLink]] as const).map(([nama, link]) =>
              link ? (
                <a key={nama} className="btn ghost" href={link} target="_blank" rel="noreferrer">{nama}</a>
              ) : (
                <button type="button" key={nama} className="ghost" onClick={() => setBelum(e.id + nama)}>{nama}</button>
              ),
            )}
            {belum.startsWith(e.id) && <span>{belum.slice(e.id.length)} belum tersedia</span>}
            {wa}
          </div>
          {e.materialLink && (
            <div className={`certificate ${cetak ? 'print-area' : ''}`}>
              <img src="/logo.png" alt="Senyum Perempuan" />
              <h3>Sertifikat Kehadiran</h3>
              <p className="script">{data.user!.name}</p>
              <p>
                atas partisipasinya dalam <b>{e.title}</b>
                <br />
                {tanggal(e.date)}
              </p>
            </div>
          )}
          {e.materialLink && e.docLink ? (
            <Rangkai reg={r} judul={e.title} act={act} />
          ) : (
            <div className="tutup-kios">
              <div className="awning" />
              <div className="rolling">
                <div className="papan-tutup">
                  <b>Tutup dulu ya</b>
                  Kios bunganya buka sebentar lagi.
                </div>
                <ul>
                  <li className="sudah">✓ Kamu hadir</li>
                  <li className={e.materialLink ? 'sudah' : ''}>{e.materialLink ? '✓' : '⏳'} Sertifikat</li>
                  <li className={e.docLink ? 'sudah' : ''}>{e.docLink ? '✓' : '⏳'} Dokumentasi</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
