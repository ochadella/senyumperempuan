'use client';
import KartuBayar from './KartuBayar';
import { baca } from './bank';
import { FormEvent, useState } from 'react';
import { Act, Data, Event, Reg, Ticket, compress, rupiah, tanggal, statusLabel, values } from './shared';
import FotoGeser from './FotoGeser';
import { Rose } from './Decor';
import Panggung from './Panggung';
import { Kenalan } from './Info';
import Peta from './Peta';
import Poster from './Poster';
import Jalur from './Jalur';
import Segera from './Segera';
import Donasi from './Donasi';
import GrupWA from './GrupWA';
import Testimoni from './Testimoni';
import '../app/panggung.css';

export function Home({ data, act, go, open }: { data: Data; act: Act; go: (p: string) => void; open: (id: string) => void }) {
  const now = new Date().toLocaleDateString('en-CA');
  const upcoming = data.events.filter(
    (e) => e.date >= now && e.status !== 'canceled' && !e.title.startsWith('[Contoh]'),
  );
  const member = data.user?.role === 'peserta';
  const next = member
    ? upcoming.find((e) => data.myRegs.some((r) => r.eventId === e.id && r.status === 'confirmed'))
    : undefined;
  const reg = data.myRegs.find((r) => r.eventId === next?.id);
  const channel = next?.waLink;
  return (
    <>
      <Panggung go={go} />
      {next && reg && (
        <section className="tiket-dekat">
          <Ticket reg={reg} event={next} name={data.user!.name} />
          {channel && (
            <a className="btn ghost" href={channel} target="_blank" rel="noreferrer">
              Gabung channel WA
            </a>
          )}
        </section>
      )}
      <Kenalan />
      <section>
        <p className="eyebrow center">Event kami</p>
        <h2 className="center">Satu langkah kecil, banyak senyum.</h2>
        <div className="poster-rak">
          {upcoming.slice(0, 3).map((e) => (
            <Poster key={e.id} event={e} onOpen={() => open(e.id)} />
          ))}
          {upcoming.length < 3 && <Segera jumlah={3 - upcoming.length} />}
        </div>
      </section>
      <Donasi data={data} act={act} />
      <GrupWA />
      <Testimoni list={data.testimoni} />
    </>
  );
}

function Register({ event, data, act, rejected }: { event: Event; data: Data; act: Act; rejected: boolean }) {
  const [proof, setProof] = useState('');
  const [error, setError] = useState('');
  const [paket, setPaket] = useState('');
  const [donasi, setDonasi] = useState('');
  const total = (event.paket?.find((p) => p.nama === paket)?.harga ?? event.price) + Number(donasi || 0);
  const paid = total > 0;
  const wajib = !event.price;
  if (event.closed) return <p className="badge">{event.closed}</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        act('register', { ...values(e.currentTarget), eventId: event.id, proof });
      }}
    >
      {!!event.paket?.length && (
        <label>
          Paket tiket
          <select name="paket" required value={paket} onChange={(e) => setPaket(e.target.value)}>
            <option value="" disabled>Pilih paket</option>
            {event.paket.map((p) => (
              <option key={p.nama} value={p.nama}>{p.nama} · {rupiah(p.harga)}</option>
            ))}
          </select>
        </label>
      )}
      {!!event.grup?.length && (
        <label>
          Daftar sebagai
          <select name="grup" required defaultValue="">
            <option value="" disabled>Pilih</option>
            {event.grup.map((g) => (
              <option key={g.nama} value={g.nama} disabled={g.isi >= g.kuota}>{g.nama} · {g.isi >= g.kuota ? 'penuh' : 'sisa ' + (g.kuota - g.isi)}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        Usia
        <input name="usia" type="number" min="5" max="100" required />
      </label>
      <label>
        Pernah ikut event Senyum Perempuan?
        <select name="pernah" required defaultValue="">
          <option value="" disabled>Pilih</option>
          <option>Belum</option>
          <option>Sudah</option>
        </select>
      </label>
      <label>
        Status
        <select name="job" required defaultValue="">
          <option value="" disabled>Pilih</option>
          {['Ibu rumah tangga', 'Karyawan', 'Wirausaha', 'Freelancer', 'Mahasiswa', 'Pelajar', 'Guru / Dosen', 'Tenaga kesehatan', 'Lainnya'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Dapat info dari mana?
        <select name="source" required defaultValue="">
          <option value="" disabled>
            Pilih
          </option>
          <option>Instagram</option>
          <option>TikTok</option>
          <option>Threads</option>
          <option>Flyer</option>
          <option>WhatsApp</option>
          <option>Teman / keluarga</option>
          <option>Website</option>
          <option>Lainnya</option>
        </select>
      </label>
      <label>
        {wajib ? 'Donasi (minimal Rp5.000)' : 'Mau sekalian donasi?'}
        <small className="muted">Untuk pemberdayaan perempuan &amp; anak di luar pulau</small>
        <input name="donasi" type="number" min={wajib ? 5000 : 0} required={wajib} placeholder="Nominal donasi" value={donasi} onChange={(e) => setDonasi(e.target.value)} />
      </label>
      {rejected && <p className="error">Bukti sebelumnya ditolak. Silakan upload ulang.</p>}
      {paid && (
        <>
          <KartuBayar info={baca(data.settings.payInfo)} qris={data.settings.hasQris ? '/api/qris' : ''} total={rupiah(total)} />
          <p className="muted">QRIS ini untuk membayar, bukan tiket masuk.</p>
          <label>
            Bukti transfer (JPG/PNG)
            <input
              type="file"
              accept="image/jpeg,image/png"
              required
              onChange={async (e) => {
                setProof('');
                setError('');
                const file = e.target.files?.[0];
                if (file)
                  try {
                    setProof(await compress(file));
                  } catch (x) {
                    setError((x as Error).message);
                  }
              }}
            />
          </label>
          {error && <p className="error">{error}</p>}
        </>
      )}
      <button disabled={paid && !proof}>{paid ? 'Kirim bukti & daftar' : 'Daftar gratis'}</button>
    </form>
  );
}

export function Events({
  data,
  act,
  go,
  open,
  setOpen,
}: {
  data: Data;
  act: Act;
  go: (p: string) => void;
  open: string;
  setOpen: (id: string) => void;
}) {
  const [filter, setFilter] = useState('Semua');
  const now = new Date().toLocaleDateString('en-CA');
  const list = data.events
    .filter((e) => !e.title.startsWith('[Contoh]'))
    .filter((e) => filter === 'Semua' || (filter === 'Gratis') === !e.price)
    .sort((x, y) => Number(x.date < now) - Number(y.date < now));
  const event = data.events.find((e) => e.id === open);
  const reg = data.myRegs.find((r) => r.eventId === open);
  return (
    <section>
      <div className="poster-atas">
        <h1>
          Pilih ruang <i>bertumbuhmu</i>
        </h1>
        <div className="poster-saring">
          {['Semua', 'Gratis', 'Berbayar'].map((f) => (
            <button type="button" key={f} className={f === filter ? 'aktif' : ''} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="poster-rak">
        {list.map((e) => (
          <Poster key={e.id} event={e} onOpen={() => setOpen(e.id)} />
        ))}
        {list.length < 3 && <Segera jumlah={3 - list.length} />}
      </div>
      <h2 className="judul-bagian">
        Cara <i>ikutan</i>
      </h2>
      <Jalur
        langkah={[
          ['Pilih event', 'Baca detail dan lokasinya.'],
          ['Daftar', 'Masuk ke akunmu, isi data singkat.'],
          ['Bayar', 'Untuk event berbayar, transfer lalu unggah bukti.'],
          ['Dapat tiket', 'QR muncul di Tiket Saya. Tunjukkan saat hadir.'],
        ]}
      />
      {event && (
        <div className="overlay" onClick={() => setOpen('')}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={event.title}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" aria-label="Tutup" onClick={() => setOpen('')}>
              ×
            </button>
            <FotoGeser event={event} key={event.id} />
            <div className="modal-isi">
              <div className="modal-baca">
                <span className="badge">
                  {event.quota
                    ? `Sisa ${Math.max(0, event.quota - event.filled)} dari ${event.quota} kursi`
                    : 'Kuota bebas'}
                </span>
                <h2>{event.title}</h2>
                <dl>
                  <dt>Waktu</dt>
                  <dd>
                    {tanggal(event.date)}
                    <br />
                    {event.time}
                  </dd>
                  <dt>Tempat</dt>
                  <dd>
                    {event.place || 'Tempat menyusul'}
                    {event.maps && (
                      <>
                        <br />
                        <a href={event.maps} target="_blank" rel="noreferrer">📍 Buka di Google Maps</a>
                      </>
                    )}
                  </dd>
                  {!event.paket?.length && (
                    <>
                      <dt>Biaya</dt>
                      <dd>{event.price ? rupiah(event.price) : 'Gratis'}</dd>
                    </>
                  )}
                  {event.price > 0 && (
                    <>
                      <dt>Batas daftar</dt>
                      <dd>{tanggal(event.deadline)}</dd>
                    </>
                  )}
                </dl>
                <p className="pre">{event.description}</p>
                {event.price > 0 && (
                  <p className="muted">
                    Setelah kirim bukti, admin mengecek (maks. 1x24 jam), lalu QR tiket muncul di Tiket Saya.
                  </p>
                )}
              </div>
              <div className="modal-aksi">
                {event.place && !/menyusul|online|zoom/i.test(event.place) && (
                  <Peta nama={event.place} alamat={event.place} />
                )}
                <div className="modal-form">
                  <h3>{event.paket?.length ? 'Pilihan paket' : event.price ? `Bayar ${rupiah(event.price)}` : 'Daftar'}</h3>
                  {!!event.paket?.length && (
                    <ul className="harga-paket">
                      {event.paket.map((p) => (
                        <li key={p.nama}>
                          <span>{p.nama}</span>
                          <b>{rupiah(p.harga)}</b>
                        </li>
                      ))}
                    </ul>
                  )}
                  {!data.user ? (
                    <>
                      <p>Buat akun atau masuk dulu untuk ikut.</p>
                      <button
                        onClick={() => {
                          go('masuk');
                        }}
                      >
                        Daftar
                      </button>
                    </>
                  ) : data.user.role === 'admin' ? (
                    <p className="muted">Kelola event ini di Dashboard.</p>
                  ) : reg && reg.status !== 'rejected' ? (
                    <>
                      <p>
                        <b>{statusLabel[reg.status]}</b>
                      </p>
                      <button
                        onClick={() => {
                          go('tiket');
                        }}
                      >
                        Buka Tiket Saya
                      </button>
                    </>
                  ) : !data.user.name || !data.user.address || !data.user.phone || (data.user as { perluGmail?: boolean }).perluGmail ? (
                    <>
                      <p>Lengkapi data dirimu dulu, baru bisa daftar.</p>
                      <button onClick={() => go('akun')}>Daftar</button>
                    </>
                  ) : (
                    <Register
                      key={event.id}
                      event={event}
                      data={data}
                      act={act}
                      rejected={reg?.status === 'rejected'}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export { default as Account } from './Profil';
