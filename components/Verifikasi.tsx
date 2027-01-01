'use client';
import Pilih from './Pilih';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { konfirmasi } from './konfirmasi';
import { Act, Data, Reg, rupiah, tanggal } from './shared';
import '../app/bayar.css';
import '../app/uang.css';

type Baris = Reg & { createdAt: string; verifiedAt?: string };

export default function Verifikasi({ data, act }: { data: Data; act: Act }) {
  const regs = data.regs! as Baris[];
  const [eventId, setEvent] = useState(
    data.events.find((e) => regs.some((r) => r.eventId === e.id && r.status === 'confirmed'))?.id ||
      data.events[0]?.id ||
      ''
  );
  const [buka, setBuka] = useState('');
  const [qr, setQr] = useState('');
  const event = data.events.find((e) => e.id === eventId);
  const semua = regs.filter((r) => r.eventId === eventId);
  const list = semua.filter((r) => r.status === 'confirmed');
  const antre = semua.filter((r) => r.status === 'pending' || r.donasiMenunggu).length;
  const pilih = list.find((r) => r.id === buka);

  useEffect(() => {
    setQr('');
    if (pilih) QRCode.toDataURL(pilih.code, { width: 220, margin: 1 }).then(setQr);
  }, [pilih?.code]);

  if (!event) return <p>Belum ada event.</p>;

  const total = list.reduce((a, r) => a + r.amount, 0);
  const target = event.quota * event.price;
  const donasi = list.reduce((a, r) => a + ((r as any).donasi || 0), 0);
  const belum = semua.reduce((a, r) => a + (r.donasiMenunggu || 0), 0);
  const sah = regs.filter((r) => r.status === 'confirmed' && r.amount > 0);
  const jumlahkan = (isi: Baris[]) => {
    const total = isi.reduce((a, r) => a + r.amount, 0);
    const donasi = isi.reduce((a, r) => a + (r.donasi || 0), 0);
    return { htm: total - donasi, donasi, total };
  };
  const dariCampaign = (data.donasiMasuk || []).filter((d) => d.status === 'masuk');
  const uangRegs = jumlahkan(sah);
  const tambahan = dariCampaign.reduce((a, d) => a + d.jumlah, 0);
  const semuaUang = { htm: uangRegs.htm, donasi: uangRegs.donasi + tambahan, total: uangRegs.total + tambahan };
  const perEvent = data.events
    .map((e) => ({ id: e.id, nama: e.title, ...jumlahkan(sah.filter((r) => r.eventId === e.id)) }))
    .filter((x) => x.total)
    .concat(
      (data.campaigns || [])
        .concat([...new Map(dariCampaign.map((d) => [d.campaignId, { id: d.campaignId, judul: d.judul } as NonNullable<Data['campaigns']>[number]])).values()].filter((x) => !(data.campaigns || []).some((c) => c.id === x.id)))
        .map((c) => {
          const n = dariCampaign.filter((d) => d.campaignId === c.id).reduce((a, d) => a + d.jumlah, 0);
          return { id: c.id, nama: 'Campaign: ' + c.judul, htm: 0, donasi: n, total: n };
        })
        .filter((x) => x.total)
    );
  const bulanDari = (r: Baris) => new Date(r.verifiedAt || r.createdAt).toLocaleDateString('en-CA').slice(0, 7);
  const bulanCampaign = (d: { verifiedAt: string }) => new Date(d.verifiedAt).toLocaleDateString('en-CA').slice(0, 7);
  const perBulan = [...new Set([...sah.map(bulanDari), ...dariCampaign.map(bulanCampaign)])]
    .sort()
    .map((b) => {
      const regsBulan = jumlahkan(sah.filter((r) => bulanDari(r) === b));
      const n = dariCampaign.filter((d) => bulanCampaign(d) === b).reduce((a, d) => a + d.jumlah, 0);
      return {
        id: b,
        nama: new Date(b + '-15T12:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
        htm: regsBulan.htm,
        donasi: regsBulan.donasi + n,
        total: regsBulan.total + n,
      };
    });
  const kuota = event.quota ? Math.min(100, Math.round((list.length / event.quota) * 100)) : 0;
  const cek = list.length + antre ? Math.round((list.length / (list.length + antre)) * 100) : 0;
  const hari: Record<string, number> = {};
  list
    .filter((r) => r.verifiedAt && r.amount)
    .forEach((r) => {
      const d = new Date(r.verifiedAt!).toLocaleDateString('en-CA');
      hari[d] = (hari[d] || 0) + r.amount;
    });
  const akhir = Object.keys(hari).sort().pop() || new Date().toLocaleDateString('en-CA');
  const harian = Array.from({ length: 10 }, (_, i) => {
    const d = new Date(Date.parse(akhir + 'T12:00:00Z') - (9 - i) * 864e5).toISOString().slice(0, 10);
    return [d, hari[d] || 0] as const;
  });
  const puncak = Math.max(1, ...harian.map((h) => h[1]));
  const hariIsi = harian.filter((h) => h[1]);
  const rata = list.length ? Math.round(total / list.length) : 0;
  const tertinggi = [...harian].reverse().find((h) => h[1] === puncak)?.[0];
  let jumlah = 0;
  const naik = harian.map(([, n]) => (jumlah += n));
  const garis = naik.map((n, i) => `${(i / 9) * 300},${54 - (n / Math.max(1, jumlah)) * 46}`).join(' ');
  const orang = Math.min(39, event.quota || list.length);
  const terisi = event.quota > 39 ? Math.round((list.length / event.quota) * 39) : list.length;
  const singkat = (n: number) =>
    n >= 1e6 ? (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt' : n ? Math.round(n / 1000) + ' rb' : '';

  return (
    <div className="verif">
      <div className="um-kartu" key={eventId}>
        <article className="um-utama">
          <div className="um-atas">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2" /></svg>Uang masuk</span>
            <em>{target ? `${Math.round((total / target) * 100)}% dari target` : 'Tanpa target'}</em>
          </div>
          <strong>{rupiah(total)}</strong>
          <small>{target ? `Target ${rupiah(target)}` : 'Sudah dikonfirmasi'}</small>
          <svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
            <polygon points={`0,60 ${garis} 300,60`} />
            <polyline points={garis} />
          </svg>
        </article>
        <article>
          <div className="um-atas">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 11l2 2 4-4" /></svg>{event.price ? 'Peserta lunas' : 'Peserta terdaftar'}</span>
          </div>
          <strong>{list.length}</strong>
          <div className="um-orang">
            {Array.from({ length: orang }, (_, i) => (
              <svg key={i} viewBox="0 0 24 24" className={i < terisi ? 'isi' : ''} aria-hidden="true">
                <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM3 22c0-5 4-8 9-8s9 3 9 8z" />
              </svg>
            ))}
          </div>
          <small>{event.quota ? `dari ${event.quota} kuota` : 'Tanpa batas kuota'}</small>
        </article>
        <article>
          <div className="um-atas">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" /></svg>Menunggu dicek</span>
          </div>
          <strong>{antre}</strong>
          <div className="um-lajur">
            <i style={{ width: `${cek}%` }} />
          </div>
          <small>{antre ? `${cek}% beres, cek di tabel bawah` : 'Semua bukti sudah dicek, 100% beres'}</small>
        </article>
        <article>
          <div className="um-atas">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>Donasi terkumpul</span>
          </div>
          <strong>{rupiah(donasi)}</strong>
          <div className="um-lajur dua">
            <i style={{ width: `${total ? Math.min(100, (donasi / total) * 100) : donasi ? 100 : 0}%` }} />
          </div>
          <small>{belum ? `${rupiah(belum)} belum dicek, pencet Sudah masuk` : total ? `${Math.round((donasi / total) * 100)}% dari uang masuk` : 'Belum ada uang masuk'}</small>
        </article>
      </div>

      <div className="um-grafik" key={'g' + eventId}>
        <section>
          <h3>Uang dikonfirmasi per hari</h3>
          <div className="um-batang">
            <u /><u /><u />
            {harian.map(([d, n]) => (
              <div key={d} title={rupiah(n)}>
                <b>{singkat(n)}</b>
                <i className={d === tertinggi ? 'puncak' : ''} style={{ height: `${n ? Math.max(8, (n / puncak) * 100) : 3}%` }} />
                <small>
                  {d.slice(8)}/{d.slice(5, 7)}
                </small>
              </div>
            ))}
          </div>
        </section>
        <section className="um-kuota">
          <h3>Kuota terisi</h3>
          <svg viewBox="0 0 200 112" aria-hidden="true">
            <path d="M16 104a84 84 0 0 1 168 0" />
            <path d="M16 104a84 84 0 0 1 168 0" pathLength="100" strokeDasharray={`${kuota} 100`} />
          </svg>
          <strong>{event.quota ? kuota + '%' : list.length}</strong>
          <small>{event.quota ? `${list.length} dari ${event.quota} kursi` : 'peserta, tanpa batas kuota'}</small>
        </section>
        <section className="um-sorot">
          <h3>Sorotan</h3>
          <ul>
            <li>
              <span>Hari paling ramai</span>
              <b>{hariIsi.length ? tanggal(tertinggi!) : 'Belum ada'}</b>
            </li>
            <li>
              <span>Rata-rata per peserta</span>
              <b>{rupiah(rata)}</b>
            </li>
            <li>
              <span>Sisa kursi</span>
              <b>{event.quota ? Math.max(0, event.quota - list.length) : 'Tanpa batas'}</b>
            </li>
          </ul>
        </section>
      </div>

      <Pilih label="Pilih event" value={eventId} onChange={setEvent} opsi={data.events.map((e) => ({ value: e.id, judul: e.title, sub: tanggal(e.date) }))} />

      <div className="daftar">
        <h3>
          {event.title} <small>{tanggal(event.date)} · {list.length} terkonfirmasi</small>
        </h3>
        {antre > 0 && <p>{antre} bukti masih menunggu dicek.</p>}
        <div className="geser">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Nominal</th>
                <th>Bukti TF</th>
                <th>Diverifikasi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b>{r.user?.name}</b>
                    <small>{r.code}</small>
                  </td>
                  <td>
                    {r.donasiMenunggu ? (
                      <>
                        {rupiah(r.donasiMenunggu)}
                        <small>Donasi belum dicek</small>
                      </>
                    ) : r.amount ? (
                      rupiah(r.amount)
                    ) : (
                      'Gratis'
                    )}
                  </td>
                  <td>
                    {r.hasProof ? <img src={`/api/proof/${r.id}`} alt="Bukti transfer" loading="lazy" /> : ''}
                  </td>
                  <td>{r.verifiedAt ? new Date(r.verifiedAt).toLocaleDateString('id-ID') : ''}</td>
                  <td>
                    {!!r.donasiMenunggu && (
                      <button
                        className="cek"
                        onClick={async () => (await konfirmasi(`Donasi ${rupiah(r.donasiMenunggu!)} dari ${r.user?.name} sudah masuk?`)) && act('donasi', { regId: r.id, terima: true })}
                      >
                        Sudah masuk
                      </button>
                    )}{' '}
                    <button className="cek" onClick={() => setBuka(r.id)}>
                      Lihat
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!list.length && <p>Belum ada yang terkonfirmasi.</p>}
      </div>

      <div className="daftar">
        <h3>
          Semua uang masuk <small>seluruh event dan campaign</small>
        </h3>
        <p>
          HTM peserta <b>{rupiah(semuaUang.htm)}</b> · Donasi <b>{rupiah(semuaUang.donasi)}</b> · Total <b>{rupiah(semuaUang.total)}</b>
        </p>
        {[
          ['Dari', perEvent],
          ['Bulan', perBulan],
        ].map(([judul, baris]) => (
          <div className="geser" key={judul as string}>
            <table>
              <thead>
                <tr>
                  <th>{judul as string}</th>
                  <th>HTM peserta</th>
                  <th>Donasi</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {(baris as typeof perEvent).map((x) => (
                  <tr key={x.id}>
                    <td>
                      <b>{x.nama}</b>
                    </td>
                    <td>{rupiah(x.htm)}</td>
                    <td>{rupiah(x.donasi)}</td>
                    <td>
                      <b>{rupiah(x.total)}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        {!semuaUang.total && <p>Belum ada uang masuk.</p>}
      </div>

      {pilih && (
        <div className="lapis-cek" onClick={() => setBuka('')}>
          <div onClick={(e) => e.stopPropagation()}>
            <button className="tutup" onClick={() => setBuka('')} aria-label="Tutup">
              ✕
            </button>
            <h3>{pilih.user?.name}</h3>
            <p>{pilih.amount ? rupiah(pilih.amount) : 'Gratis'}</p>
            {pilih.hasProof && <img className="bukti" src={`/api/proof/${pilih.id}`} alt="Bukti transfer" />}
            {qr && (
              <div className="tiket-qr">
                <img src={qr} alt="QR tiket" />
                <b>QR tiket aktif</b>
                <small>Sudah muncul di akun peserta</small>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
