'use client';
import '../app/absen.css';
import { konfirmasi } from './konfirmasi';
import { FormEvent, useRef, useState, useEffect } from 'react';
import Scanner from './Scanner';
import { useRiwayat } from './riwayat';
import { Bars, Meter } from './Charts';
import Bulanan from './Bulanan';
import Harga from './Harga';
import Verifikasi from './Verifikasi';
import Bayar from './Bayar';
import Sisi from './Sisi';
import Pilih from './Pilih';
import Volunteer from './Volunteer';
import Campaign from './Campaign';
import '../app/meriah.css';
import EventCalendar from './EventCalendar';
import { Act, Data, Event, Sum, compress, rupiah, tanggal, statusLabel, values, photoOf, kategoriAcara, kategoriDari } from './shared';
import Kehadiran from './Kehadiran';
import Pengingat from './Pengingat';
import { eksporExcel } from './excel';
import Bukti from './Bukti';
import { Customer, TimAdmin } from './Akun';
import ProfilAdmin from './ProfilAdmin';
import EksporKeuangan from './EksporKeuangan';
import HitungEvent from './HitungEvent';
import DaftarEvent from './DaftarEvent';

function EventForm({ event, act, done }: { event?: Event; act: Act; done: () => void }) {
  const [fotos, setFotos] = useState<string[]>([]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const { file, ...fields } = values(form);
    if (await act('event', { ...fields, id: event?.id, fotos })) {
      form.reset();
      setFotos([]);
      done();
    }
  };
  return (
    <form className="card two" onSubmit={submit} key={event?.id || 'new'}>
      <h3>{event ? 'Edit event' : 'Tambah event'}</h3>
      <label>
        Judul
        <input name="title" defaultValue={event?.title} required />
      </label>
      <label>
        Kategori
        <select name="kategori" defaultValue={event ? kategoriDari(event) : ''} required>
          <option value="" disabled>Pilih kategori</option>
          {kategoriAcara.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <label>
        Tanggal
        <input name="date" type="date" defaultValue={event?.date} required />
      </label>
      <label>
        Jam
        <input name="time" defaultValue={event?.time} placeholder="09.00 WIB" />
      </label>
      <label>
        Tempat
        <input name="place" defaultValue={event?.place} />
      </label>
      <label className="wide">
        Link Google Maps lokasi
        <input name="maps" type="url" defaultValue={event?.maps} placeholder="https://maps.app.goo.gl/..." />
      </label>
      <label className="wide">
        Paket tiket (satu baris satu paket, boleh kosong)
        <textarea name="paket" defaultValue={event?.paket?.map((p) => p.nama + ' = ' + p.harga).join('\n')} placeholder={'Anak = 50000\nMama = 145000\nBundling = 195000'} />
      </label>
      <label className="wide">
        Kuota per kelompok (boleh kosong, kalau diisi kuota total dihitung otomatis)
        <textarea name="grup" defaultValue={event?.grup?.map((g) => g.nama + ' = ' + g.kuota).join('\n')} placeholder={'Senyum Perempuan = 10\nNA Wonokromo = 40'} />
      </label>
      <label>
        Status
        <select name="status" defaultValue={event?.status || 'soon'}>
          <option value="soon">Coming soon</option>
          <option value="open">Pendaftaran dibuka</option>
          <option value="closed">Ditutup</option>
          <option value="canceled">Dibatalkan</option>
        </select>
      </label>
      <label>
        Kuota (0 = tanpa batas)
        <input name="quota" type="number" min="0" defaultValue={event?.quota ?? 0} />
      </label>
      <Harga awal={event?.price ?? 0} />
      <label>
        Batas daftar (kosong = otomatis)
        <input name="deadline" type="date" defaultValue={event?.deadline} />
      </label>
      <label>
        Link channel WA
        <input name="waLink" type="url" defaultValue={event?.waLink} />
      </label>
      <label>
        Link dokumentasi (isi setelah event selesai)
        <input name="docLink" type="url" defaultValue={event?.docLink} />
      </label>
      <label>
        Link sertifikat (kosongkan kalau tanpa sertifikat)
        <input name="materialLink" type="url" defaultValue={event?.materialLink} />
      </label>
      <label className="wide">
        Foto event (bisa pilih sampai 6, foto pertama jadi sampul)
        <input
          name="file"
          multiple
          type="file"
          accept="image/jpeg,image/png"
          onChange={async (e) => {
            const pilih = [...(e.target.files || [])];
            setFotos([]);
            if (pilih.length > 6) {
              e.target.value = '';
              return alert('Maksimal 6 foto');
            }
            try {
              const hasil: string[] = [];
              for (const f of pilih) hasil.push(await compress(f, 1100));
              setFotos(hasil);
            } catch (x) {
              alert((x as Error).message);
            }
          }}
        />
      </label>
      <label className="wide">
        Deskripsi
        <textarea name="description" defaultValue={event?.description} />
      </label>
      <div className="row wide">
        <button>Simpan</button>
        {event && (
          <button type="button" className="ghost" onClick={done}>
            Batal edit
          </button>
        )}
      </div>
    </form>
  );
}

function Participants({ data, act }: { data: Data; act: Act }) {
  const [eventId, setEvent] = useState(data.events[0]?.id || '');
  const [q, setQ] = useState('');
  const [message, setMessage] = useState('');
  const all = data.regs!.filter((r) => r.eventId === eventId);
  const list = all.filter((r) => `${r.user?.name} ${r.code} ${r.user?.email}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'));
  const acara = data.events.find((e) => e.id === eventId);
  const attend = async (body: object) => {
    setMessage('');
    const res = await act('attend', { eventId, ...body });
    if (res) setMessage(`✅ ${res.name} tercatat hadir`);
  };
  return (
    <>
      <Pilih label="Pilih event" value={eventId} onChange={(v) => { setEvent(v); setMessage(''); }} opsi={data.events.map((e) => ({ value: e.id, judul: e.title, sub: tanggal(e.date) }))} />
      <p>
        Pendaftar: <b>{all.filter((r) => r.status !== 'rejected').length}</b> · Menunggu verifikasi:{' '}
        <b>{all.filter((r) => r.status === 'pending').length}</b> · Hadir:{' '}
        <b>{all.filter((r) => r.attendedAt).length}</b>{' '}
        · Ditolak: <b>{all.filter((r) => r.status === 'rejected').length}</b> · Sisa kuota:{' '}
        <b>{acara?.quota ? Math.max(0, acara.quota - acara.filled) : 'tanpa batas'}</b> · Uang diterima:{' '}
        <b>{rupiah(all.filter((r) => r.status === 'confirmed').reduce((n, r) => n + r.amount, 0))}</b>
      </p>
      {message && (
        <p>
          <b>{message}</b>
        </p>
      )}
      <div className="akun-alat ujung">
        <input placeholder="Cari nama, email, atau kode" value={q} onChange={(e) => setQ(e.target.value)} />
        <button
          type="button"
          className="ekspor"
          onClick={() =>
            eksporExcel('peserta-' + (acara?.title || 'event').replace(/[^\w]+/g, '-') + '.xlsx', [
              {
                nama: 'Peserta',
                judul: ['Nama', 'Email', 'No. HP', 'Alamat', 'Usia', 'Status peserta', 'Tahu dari', 'Pernah ikut', 'Paket', 'Daftar sebagai', 'Total', 'Donasi', 'Pembayaran', 'Hadir', 'Kode tiket'],
                baris: all.map((r) => [r.user?.name || '', r.user?.email || '', r.user?.phone || '', r.user?.address || '', r.usia || '', r.job || '', r.source || '', r.pernah || '', r.paket || '', r.grup || '', r.amount, r.donasi || 0, statusLabel[r.status], r.attendedAt ? 'Ya' : 'Belum', r.code]),
              },
            ])
          }
        >
          Export Excel
        </button>
      </div>
      <div className="scroll tabel">
        <table>
          <thead>
            <tr>
              <th>Peserta</th>
              <th>Kode tiket</th>
              <th>Alamat</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td>
                  <b>{r.user?.name}</b>
                  <br />
                  {r.user?.email}
                  <br />
                  {r.user?.phone}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <code>{r.code}</code>
                </td>
                <td>{r.user?.address}</td>
                <td>
                  <span className={`cap c-${r.status}`}>{statusLabel[r.status]}</span>
                  {r.attendedAt && <span className="cap c-hadir">Hadir</span>}
                  {(r.usia || r.paket || r.grup || !!r.donasi || !!r.donasiMenunggu || r.amount > 0) && (
                    <small className="asal">{[r.usia && r.usia + ' th', r.paket, r.grup, r.amount - (r.donasi || 0) > 0 && 'HTM ' + rupiah(r.amount - (r.donasi || 0)), !!(r.donasi || r.donasiMenunggu) && 'donasi ' + rupiah(r.donasi || r.donasiMenunggu!)].filter(Boolean).join(' · ')}</small>
                  )}
                  {r.job && (
                    <small className="asal">
                      {r.job} · tahu dari {r.source}
                    </small>
                  )}
                </td>
                <td>
                  <div className="row">
                    {r.hasProof && (
                      <Bukti r={r} act={act} />
                    )}
                    {!!r.donasiMenunggu && (
                      <>
                        <button onClick={async () => (await konfirmasi(`Donasi ${rupiah(r.donasiMenunggu!)} dari ${r.user?.name} sudah masuk?`)) && act('donasi', { regId: r.id, terima: true })}>
                          ✓ Donasi diterima
                        </button>
                        <button className="ghost" onClick={async () => (await konfirmasi('Donasi ini tidak masuk?')) && act('donasi', { regId: r.id, terima: false })}>
                          Tidak masuk
                        </button>
                      </>
                    )}
                    {r.status === 'pending' && (
                      <>
                        <button
                          onClick={async () =>
                            (await konfirmasi(`Uang ${rupiah(r.amount)} dari ${r.user?.name} sudah masuk?`)) &&
                            act('review', { regId: r.id, approve: true })
                          }
                        >
                          ✓ Uang diterima
                        </button>
                        <button
                          className="ghost"
                          onClick={async () => (await konfirmasi('Tolak bukti ini?')) && act('review', { regId: r.id, approve: false })}
                        >
                          Tolak
                        </button>
                      </>
                    )}
                    {r.status === 'confirmed' && !r.attendedAt && (
                      <button className="ghost" onClick={() => attend({ regId: r.id })}>
                        Tandai hadir
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Finance({ data, act }: { data: Data; act: Act }) {
  const f = data.finance!;
  const name = (id: string) => data.events.find((e) => e.id === id)?.title || 'Umum';
  const types: Record<string, string> = {
    income: 'Donasi / sponsor',
    subsidy: 'Non-akad (Seribu Senyum)',
    expense: 'Pengeluaran',
  };
  const table = (title: string, rows: Sum[], label: (k: string) => string) => (
    <>
      <h3>{title}</h3>
      <div className="scroll tabel">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Tiket</th>
              <th>Donasi</th>
              <th>Subsidi</th>
              <th>Pengeluaran</th>
              <th>Profit</th>
              <th>Saldo</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td>{label(r.key!)}</td>
                {[r.ticket, r.income, r.subsidy, r.expense, r.net, r.balance].map((n, i) => (
                  <td key={i}>{rupiah(n)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
  return (
    <>
      <div className="stats">
        {(
          [
            ['Pemasukan', f.total.ticket + f.total.income],
            ['Pengeluaran', f.total.expense],
            ['Profit (tanpa subsidi)', f.total.net],
            ['Saldo (dengan subsidi)', f.total.balance],
          ] as const
        ).map(([label, n]) => (
          <div className="card" key={label}>
            <p className="muted">{label}</p>
            <h2>{rupiah(n)}</h2>
          </div>
        ))}
      </div>
      <form
        className="card two"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (await act('ledger', values(form))) form.reset();
        }}
      >
        <h3>Input manual</h3>
        <label>
          Jenis
          <select name="type" defaultValue="expense">
            {Object.entries(types).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nominal
          <input name="amount" type="number" min="1" required />
        </label>
        <label>
          Event
          <select name="eventId">
            <option value="">Umum</option>
            {data.events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tanggal
          <input name="date" type="date" />
        </label>
        <label className="wide">
          Keterangan
          <input name="note" required />
        </label>
        <div className="wide">
          <button>Tambah</button>
        </div>
      </form>
      {table('Per event', f.byEvent, name)}
      {table('Per bulan', f.byMonth, (k) => k)}
      <h3>Catatan manual</h3>
      {data.ledger!.map((l) => (
        <div className="card row between" key={l.id}>
          <span>
            {tanggal(l.date)} · {types[l.type]} · {name(l.eventId)} · {l.note} · <b>{rupiah(l.amount)}</b>
          </span>
          <button className="ghost" onClick={async () => (await konfirmasi('Hapus catatan ini?')) && act('ledger/delete', { id: l.id })}>
            Hapus
          </button>
        </div>
      ))}
    </>
  );
}

function bunyi(ok: boolean) {
  try {
    const audio = new AudioContext();
    const nada = audio.createOscillator();
    nada.frequency.value = ok ? 1100 : 220;
    nada.connect(audio.destination);
    nada.start();
    nada.stop(audio.currentTime + (ok ? 0.18 : 0.45));
    nada.onended = () => audio.close();
  } catch {}
}

function Attendance({ data, act }: { data: Data; act: Act }) {
  const today = new Date().toLocaleDateString('en-CA');
  const [eventId, setEvent] = useState(
    (data.events.find((e) => e.date >= today && e.filled) || data.events[0])?.id || '',
  );
  const [hasil, setHasil] = useState<{ ok: boolean; judul: string; pesan: string } | null>(null);
  const confirmed = data.regs!.filter((r) => r.eventId === eventId && r.status === 'confirmed');
  const present = confirmed.filter((r) => r.attendedAt).sort((a, b) => b.attendedAt.localeCompare(a.attendedAt));
  const jam = (waktu: string) => new Date(waktu).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  useEffect(() => {
    if (!hasil) return;
    const t = window.setTimeout(() => setHasil(null), 3500);
    return () => window.clearTimeout(t);
  }, [hasil]);
  const tampil = (ok: boolean, judul: string, pesan: string) => {
    bunyi(ok);
    setHasil({ ok, judul, pesan });
  };
  const attend = async (isi: string) => {
    const code = isi.trim().toUpperCase();
    const reg = data.regs!.find((r) => r.code === code);
    if (!reg) return tampil(false, 'Gagal', 'Kode tiket tidak ditemukan: ' + code.slice(0, 40));
    const nama = reg.user?.name || code;
    if (reg.eventId !== eventId) return tampil(false, nama, 'Tiket ini untuk event lain: ' + (data.events.find((e) => e.id === reg.eventId)?.title || '-'));
    if (reg.status !== 'confirmed') return tampil(false, nama, 'Pembayaran belum diverifikasi.');
    if (reg.attendedAt) return tampil(false, nama, 'Sudah absen jam ' + jam(reg.attendedAt) + '.');
    const res = await act('attend', { eventId, code });
    if (res) tampil(true, res.name, 'Berhasil tercatat hadir');
    else tampil(false, 'Gagal', String((window as any).galat || 'Belum tersimpan, coba scan lagi.'));
  };
  return (
    <>
      <Pilih label="Pilih event" value={eventId} onChange={(v) => { setEvent(v); setHasil(null); }} opsi={data.events.map((e) => ({ value: e.id, judul: e.title, sub: tanggal(e.date) }))} />
      {hasil && (
        <div className={hasil.ok ? 'hasil-scan' : 'hasil-scan gagal'} role="alert" onClick={() => setHasil(null)}>
          <div>
            <i>{hasil.ok ? '✓' : '✕'}</i>
            <h2>{hasil.judul}</h2>
            <p>{hasil.pesan}</p>
          </div>
        </div>
      )}
      <div className="pindai">
        <div className="pindai-panel">
          <div className="bingkai-qr">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3" />
            </svg>
            <i />
          </div>
          <div className="pindai-isi">
            <h2>Siap scan</h2>
            <p>Arahkan QR di HP peserta ke kamera</p>
            <Scanner onCode={attend} />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                attend(values(e.currentTarget).code);
                e.currentTarget.reset();
              }}
            >
              <input name="code" placeholder="QR tidak terbaca? Ketik kode" required />
              <button>Hadir</button>
            </form>
          </div>
        </div>
        <div className="antrean">
          <h3>
            {present.length} hadir <small>dari {confirmed.length} peserta</small>
          </h3>
          {present.length ? (
            <ul>
              {present.map((r) => (
                <li key={r.id}>
                  <i>{(r.user?.name || r.code).charAt(0)}</i>
                  <b>{r.user?.name || r.code}</b>
                  <time>{jam(r.attendedAt)}</time>
                  <span className="absen absen-ya">Hadir</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Belum ada yang discan.</p>
          )}
        </div>
      </div>
    </>
  );
}

function Schedule({ data, act }: { data: Data; act: Act }) {
  return <DaftarEvent data={data} act={act} Form={EventForm} />;
}

export default function Admin({ data, act, go }: { data: Data; act: Act; go: (p: string) => void }) {
  const [tab, setTab] = useRiwayat('tab', 'Ringkasan');
  const pending = data.regs!.filter((r) => r.status === 'pending').length;
  const badge: Record<string, number> = { Peserta: pending, Volunteer: data.joins!.length, Campaign: data.donasiMasuk!.filter((d) => d.status === 'menunggu').length };
  return (
    <div className="admin">
      <Sisi data={data} act={act} go={go} tab={tab} setTab={setTab} badge={badge} />
      <section>
        {tab !== 'Ringkasan' && <h2>{({ Event: 'Buat event', Peserta: 'Pendaftar & bayar', 'Absensi QR': 'Scan QR', Kehadiran: 'Daftar hadir', Customer: 'Data peserta', Verifikasi: 'Uang masuk', Campaign: 'Campaign donasi', Keuangan: 'Laporan', Pembayaran: 'Rekening & QRIS' } as Record<string, string>)[tab] || tab}</h2>}
        {tab === 'Ringkasan' && <Bulanan data={data} go={setTab} />}
        {tab === 'Volunteer' && <Volunteer data={data} act={act} lihat={() => go('kolaborasi')} />}
        {tab === 'Event' && <Schedule data={data} act={act} />}
        {tab === 'Campaign' && <Campaign data={data} act={act} />}
        {tab === 'Verifikasi' && <Verifikasi data={data} act={act} />}
        {tab === 'Absensi QR' && (data.events.length ? <Attendance data={data} act={act} /> : <p>Belum ada event.</p>)}
        {tab === 'Peserta' && (data.events.length ? <Participants data={data} act={act} /> : <p>Belum ada event.</p>)}
        {tab === 'Kehadiran' && <Kehadiran data={data} />}
        {tab === 'Pengingat' && <Pengingat data={data} act={act} />}
        {tab === 'Customer' && <Customer data={data} act={act} />}
        {tab === 'Tim admin' && <TimAdmin data={data} act={act} />}
        {tab === 'Profil' && <ProfilAdmin data={data} act={act} />}
        {tab === 'Keuangan' && <EksporKeuangan data={data} />}
        {tab === 'Keuangan' && <HitungEvent data={data} act={act} />}
        {tab === 'Keuangan' && (
          <>
            <div className="card">
              <Bars rows={data.finance!.byMonth} />
            </div>
            <Finance data={data} act={act} />
          </>
        )}
        {tab === 'Pembayaran' && <Bayar data={data} act={act} />}
      </section>
    </div>
  );
}
