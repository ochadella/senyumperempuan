'use client';
import { useState } from 'react';
import { Act, Data, compress } from './shared';
import { Rekening, baca, tulis, daftarBank, LogoBank } from './bank';
import Pilih from './Pilih';
import KartuBayar from './KartuBayar';
import '../app/rekening.css';

export default function Bayar({ data, act }: { data: Data; act: Act }) {
  const awal = baca(data.settings.payInfo);
  const [rekening, setRekening] = useState<Rekening[]>(awal.rekening.length ? awal.rekening : [{ bank: '', nomor: '', nama: '' }]);
  const [catatan, setCatatan] = useState(awal.catatan);
  const [wa, setWa] = useState(awal.wa);
  const [qris, setQris] = useState('');
  const [simpan, setSimpan] = useState(false);
  const [galat, setGalat] = useState('');
  const gambar = qris || (data.settings.hasQris ? '/api/qris' : '');
  const ubah = (i: number, isi: Partial<Rekening>) => {
    setSimpan(false);
    setRekening(rekening.map((r, n) => (n === i ? { ...r, ...isi } : r)));
  };

  return (
    <form
      className="atur-bayar"
      onChange={() => setSimpan(false)}
      onSubmit={async (e) => {
        e.preventDefault();
        if (rekening.some((r) => !r.bank)) return setGalat('Pilih banknya dulu.');
        setGalat('');
        if (await act('settings', { payInfo: tulis({ rekening, catatan, wa }), qris })) setSimpan(true);
      }}
    >
      <div className="atur-isi">
        {rekening.map((r, i) => (
          <section key={i}>
            <div className="atur-judul">
              <h3>Rekening {i + 1}</h3>
              {rekening.length > 1 && (
                <button type="button" className="hapus" onClick={() => setRekening(rekening.filter((_, n) => n !== i))}>
                  Hapus
                </button>
              )}
            </div>
            <Pilih
              label="Bank"
              kosong="Pilih bank"
              value={r.bank}
              onChange={(bank) => ubah(i, { bank })}
              opsi={daftarBank.map((b) => ({ value: b, judul: b, gambar: <LogoBank bank={b} /> }))}
            />
            <div className="atur-dua">
              <label>
                Nomor rekening
                <input value={r.nomor} onChange={(e) => ubah(i, { nomor: e.target.value })} inputMode="numeric" required />
              </label>
              <label>
                Atas nama
                <input value={r.nama} onChange={(e) => ubah(i, { nama: e.target.value })} required />
              </label>
            </div>
          </section>
        ))}
        {rekening.length < 3 && (
          <button type="button" className="tambah" onClick={() => setRekening([...rekening, { bank: '', nomor: '', nama: rekening[0].nama }])}>
            + Tambah rekening
          </button>
        )}
        <section>
          <h3>QRIS dan konfirmasi</h3>
          <label className="unggah">
            <span>{gambar ? 'Ganti gambar QRIS' : 'Upload gambar QRIS'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f)
                  try {
                    setQris(await compress(f));
                  } catch (x) {
                    setGalat((x as Error).message);
                  }
              }}
            />
          </label>
          <div className="atur-dua">
            <label>
              WA konfirmasi
              <input value={wa} onChange={(e) => setWa(e.target.value)} inputMode="tel" maxLength={20} />
            </label>
            <label>
              Catatan untuk peserta
              <input value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={120} />
            </label>
          </div>
        </section>
        {galat && <p className="error">{galat}</p>}
        <button className="ya">{simpan ? '✓ Tersimpan' : 'Simpan perubahan'}</button>
      </div>
      <div className="intip-hp">
        <h3>Tampilan di HP peserta</h3>
        <KartuBayar info={{ rekening, catatan, wa }} qris={gambar} total="Rp50.000" />
      </div>
    </form>
  );
}
