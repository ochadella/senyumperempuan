'use client';
import { useState } from 'react';
import { Act, Data, compress, rupiah } from './shared';
import { baca } from './bank';
import KartuBayar from './KartuBayar';
import '../app/donasi.css';

type Campaign = NonNullable<Data['campaigns']>[number];

function Formulir({ c, data, act, tutup }: { c: Campaign; data: Data; act: Act; tutup: () => void }) {
  const [nama, setNama] = useState(data.user?.name || '');
  const [jumlah, setJumlah] = useState('');
  const [proof, setProof] = useState('');
  const [galat, setGalat] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [beres, setBeres] = useState(false);

  return (
    <div className="donasi-latar" onClick={tutup}>
      <div className="donasi-kotak" role="dialog" aria-modal="true" aria-label={c.judul} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="donasi-tutup" onClick={tutup} aria-label="Tutup">
          ✕
        </button>
        {beres ? (
          <div className="donasi-makasih">
            <h3>Terima kasih, {nama}</h3>
            <p>Donasimu sudah terkirim dan akan dicek admin.</p>
            <button type="button" className="donasi-kirim" onClick={tutup}>
              Selesai
            </button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!proof) return setGalat('Upload bukti transfer dulu.');
              setGalat('');
              setSibuk(true);
              const ok = await act('kirim-donasi', { campaignId: c.id, nama, jumlah, proof });
              setSibuk(false);
              if (ok) setBeres(true);
              else setGalat(String((window as any).galat || 'Belum terkirim, coba lagi.'));
            }}
          >
            <h3>{c.judul}</h3>
            {c.cerita && <p className="donasi-cerita">{c.cerita}</p>}
            <label>
              Nama
              <input value={nama} onChange={(e) => setNama(e.target.value)} maxLength={60} placeholder="Boleh diisi Hamba Allah" required />
            </label>
            <label>
              Nominal donasi
              <input type="number" min="5000" value={jumlah} onChange={(e) => setJumlah(e.target.value)} placeholder="Minimal Rp5.000" required />
            </label>
            <div className="donasi-pilih">
              {[5000, 10000, 25000, 50000, 100000].map((n) => (
                <button type="button" key={n} className={Number(jumlah) === n ? 'pas' : ''} onClick={() => setJumlah(String(n))}>
                  {rupiah(n)}
                </button>
              ))}
            </div>
            <KartuBayar info={baca(data.settings.payInfo)} qris={data.settings.hasQris ? '/api/qris' : ''} total={Number(jumlah) ? rupiah(Number(jumlah)) : undefined} />
            <label>
              Bukti transfer
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    setProof(await compress(f));
                    setGalat('');
                  } catch (x) {
                    setGalat((x as Error).message);
                  }
                }}
              />
            </label>
            {galat && <p className="donasi-galat">{galat}</p>}
            <button className="donasi-kirim" disabled={sibuk}>
              {sibuk ? 'Mengirim…' : 'Kirim donasi'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function Donasi({ data, act }: { data: Data; act: Act }) {
  const [buka, setBuka] = useState('');
  const daftar = (data.campaigns || []).filter((c) => c.aktif);
  const pilih = daftar.find((c) => c.id === buka);
  if (!daftar.length) return null;

  return (
    <section className="donasi-rak">
      <p className="eyebrow center">Penggalangan donasi</p>
      <h2 className="center">Berbagi senyum lebih jauh.</h2>
      <div className={daftar.length === 1 ? 'donasi-daftar satu' : 'donasi-daftar'}>
        {daftar.map((c) => (
          <article key={c.id}>
            {c.hasFoto && <img src={`/api/kampanye/${c.id}?v=${c.versi}`} alt="" loading="lazy" />}
            <div>
              <h3>{c.judul}</h3>
              <p>{c.cerita}</p>
              <button type="button" onClick={() => setBuka(c.id)}>
                Donasi sekarang
              </button>
            </div>
          </article>
        ))}
      </div>
      {pilih && <Formulir c={pilih} data={data} act={act} tutup={() => setBuka('')} />}
    </section>
  );
}
