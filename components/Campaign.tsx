'use client';
import { useState } from 'react';
import { Act, Data, compress, rupiah, tanggal, values } from './shared';
import { konfirmasi } from './konfirmasi';
import '../app/donasi.css';

export default function Campaign({ data, act }: { data: Data; act: Act }) {
  const daftar = data.campaigns || [];
  const donasi = data.donasiMasuk || [];
  const [edit, setEdit] = useState('');
  const [foto, setFoto] = useState('');
  const [galat, setGalat] = useState('');
  const [nomor, setNomor] = useState(0);
  const lama = daftar.find((c) => c.id === edit);
  const terkumpul = (id: string) => donasi.filter((d) => d.campaignId === id && d.status === 'masuk').reduce((n, d) => n + d.jumlah, 0);
  const urut = [...donasi].sort((a, b) => Number(a.status === 'masuk') - Number(b.status === 'masuk') || b.createdAt.localeCompare(a.createdAt));
  const kosongkan = () => {
    setEdit('');
    setFoto('');
    setGalat('');
    setNomor((n) => n + 1);
  };

  return (
    <div className="camp">
      <form
        className="card two"
        key={edit + ':' + nomor}
        onSubmit={async (e) => {
          e.preventDefault();
          const isi = values(e.currentTarget);
          if (await act('campaign', { id: edit, judul: isi.judul, cerita: isi.cerita, aktif: isi.aktif === 'ya', foto })) kosongkan();
        }}
      >
        <h3>{lama ? 'Edit campaign' : 'Buat campaign'}</h3>
        <label className="wide">
          Judul
          <input name="judul" defaultValue={lama?.judul} maxLength={120} placeholder="Bantu muallaf Papua berbuka puasa" required />
        </label>
        <label className="wide">
          Cerita
          <textarea name="cerita" defaultValue={lama?.cerita} maxLength={1500} placeholder="Ceritakan untuk siapa dan untuk apa donasinya" />
        </label>
        <label>
          Foto
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                setFoto(await compress(f));
                setGalat('');
              } catch (x) {
                setGalat((x as Error).message);
              }
            }}
          />
        </label>
        <label>
          Status
          <select name="aktif" defaultValue={lama && !lama.aktif ? 'tidak' : 'ya'}>
            <option value="ya">Tampil di beranda</option>
            <option value="tidak">Disembunyikan</option>
          </select>
        </label>
        {galat && <p className="donasi-galat wide">{galat}</p>}
        <div className="wide row">
          <button>{lama ? 'Simpan' : 'Buat campaign'}</button>
          {lama && (
            <button type="button" className="ghost" onClick={kosongkan}>
              Batal
            </button>
          )}
        </div>
      </form>

      {daftar.length > 0 && (
        <div className="camp-daftar">
          {daftar.map((c) => (
            <article key={c.id}>
              {c.hasFoto ? <img src={`/api/kampanye/${c.id}?v=${c.versi}`} alt="" /> : <i />}
              <div>
                <b>{c.judul}</b>
                <small>{c.aktif ? 'Tampil di beranda' : 'Disembunyikan'}</small>
                <strong>{rupiah(terkumpul(c.id))}</strong>
              </div>
              <span>
                <button
                  type="button"
                  onClick={() => {
                    setFoto('');
                    setEdit(c.id);
                    scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Edit
                </button>
                <button type="button" className="ghost" onClick={async () => (await konfirmasi(`Hapus campaign ${c.judul}?`)) && act('campaign/delete', { id: c.id })}>
                  Hapus
                </button>
              </span>
            </article>
          ))}
        </div>
      )}

      <div className="camp-masuk">
        <h3>Donasi dari campaign</h3>
        {urut.length ? (
          <div className="geser">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Campaign</th>
                  <th>Nominal</th>
                  <th>Bukti TF</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {urut.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <b>{d.nama}</b>
                      <small>{tanggal(d.createdAt.slice(0, 10))}</small>
                    </td>
                    <td>{d.judul}</td>
                    <td>{rupiah(d.jumlah)}</td>
                    <td>
                      <a href={`/api/donasi-bukti/${d.id}`} target="_blank" rel="noreferrer">
                        <img src={`/api/donasi-bukti/${d.id}`} alt="Bukti transfer" loading="lazy" />
                      </a>
                    </td>
                    <td>
                      {d.status === 'masuk' ? (
                        'Sudah masuk'
                      ) : (
                        <span className="camp-aksi">
                          <button type="button" onClick={async () => (await konfirmasi(`Donasi ${rupiah(d.jumlah)} dari ${d.nama} sudah masuk?`)) && act('donasi-campaign', { id: d.id, terima: true })}>
                            Sudah masuk
                          </button>
                          <button type="button" className="ghost" onClick={async () => (await konfirmasi('Donasi ini tidak masuk? Datanya akan dihapus.')) && act('donasi-campaign', { id: d.id, terima: false })}>
                            Tidak masuk
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Belum ada donasi.</p>
        )}
      </div>
    </div>
  );
}
