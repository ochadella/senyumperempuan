'use client';
import { konfirmasi } from './konfirmasi';
import { useState } from 'react';
import { Act, Data, tanggal } from './shared';
import { eksporExcel } from './excel';
import '../app/volunteer.css';

const nama: Record<string, string> = { baru: 'Baru', dihubungi: 'Dihubungi', diterima: 'Diterima', ditolak: 'Ditolak' };
const status: [string, string, string][] = [
  ['baru', 'Baru', 'M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2'],
  ['dihubungi', 'Dihubungi', 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5'],
  ['diterima', 'Diterima', 'M5 12l5 5 9-10'],
  ['ditolak', 'Ditolak', 'M7 7l10 10M17 7L7 17'],
];
const peran: [string, string][] = [
  ['Volunteer', 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.500-7 10-7 10z'],
  ['Mentor', 'M2 9l10-4 10 4-10 4zM6 11v5c3 2.500 9 2.500 12 0v-5'],
  ['Fasilitator', 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 3-6 6-6s6 2 6 6M17 11a2.500 2.500 0 1 0 0-5M17 14c3 0 4 2 4 5'],
  ['Partner', 'M3 12l4-4 5 3 5-3 4 4-6 6-3-2-3 2z'],
];
const Gambar = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const wa = (p: string) => `https://wa.me/${p.replace(/\D/g, '').replace(/^0/, '62')}`;

export default function Volunteer({ data, act, lihat }: { data: Data; act: Act; lihat: () => void }) {
  const [saring, setSaring] = useState('semua');
  const semua = data.joins!.map((j) => ({ ...j, status: (j as { status?: string }).status || 'baru' }));
  const [sebagai, setSebagai] = useState('');
  const [cari, setCari] = useState('');
  const list = semua.filter(
    (j) =>
      (saring === 'semua' || j.status === saring) &&
      (!sebagai || j.role === sebagai) &&
      (j.name + ' ' + j.phone).toLowerCase().includes(cari.toLowerCase())
  );
  const antre = semua.filter((j) => j.status === 'baru');
  const persen = (n: number) => (semua.length ? Math.round((n / semua.length) * 100) : 0);
  const hubungi = (j: (typeof semua)[number]) => j.status === 'baru' && act('join/status', { id: j.id, status: 'dihubungi' });
  return (
    <>
      <div className="vl-atas">
        <button className={saring === 'semua' ? 'vl-utama aktif' : 'vl-utama'} onClick={() => setSaring('semua')}>
          <span>Semua pendaftar</span>
          <strong>{semua.length}</strong>
          <small>
            {persen(semua.filter((j) => j.status === 'diterima').length)}% sudah diterima jadi tim
          </small>
        </button>
        {status.map(([k, judul, d]) => {
          const n = semua.filter((j) => j.status === k).length;
          return (
            <button key={k} className={'vl-status vl-' + k + (saring === k ? ' aktif' : '')} onClick={() => setSaring(saring === k ? 'semua' : k)}>
              <Gambar d={d} />
              <strong>{n}</strong>
              <span>{judul}</span>
              <i>
                <em style={{ width: persen(n) + '%' }} />
              </i>
            </button>
          );
        })}
      </div>
      <div className="vl-tengah">
        <div className="vl-kotak">
          <h3>Daftar sebagai</h3>
          <div className="vl-peran">
            {peran.map(([r, d]) => (
              <button key={r} className={sebagai === r ? 'aktif' : ''} onClick={() => setSebagai(sebagai === r ? '' : r)}>
                <Gambar d={d} />
                <span>{r}</span>
                <strong>{semua.filter((j) => j.role === r).length}</strong>
              </button>
            ))}
          </div>
        </div>
        <div className="vl-kotak">
          <h3>Menunggu disapa</h3>
          {antre.length ? (
            <ul>
              {antre.slice(0, 3).map((j) => (
                <li key={j.id}>
                  <i>{j.name.charAt(0).toUpperCase()}</i>
                  <span>
                    <b>{j.name}</b>
                    <small>
                      {j.role} · {tanggal(j.date)}
                    </small>
                  </span>
                  <a href={wa(j.phone)} target="_blank" rel="noreferrer" onClick={() => hubungi(j)}>
                    Sapa
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>Semua pendaftar sudah disapa.</p>
          )}
        </div>
      </div>
      <div className="akun-alat ujung">
        <input placeholder="Cari nama atau nomor" value={cari} onChange={(e) => setCari(e.target.value)} />
        <button
          className="ekspor"
          onClick={() =>
            eksporExcel('volunteer.xlsx', [
              {
                nama: 'Volunteer',
                judul: ['Nama', 'No. WhatsApp', 'Daftar sebagai', 'Status', 'Tanggal', 'Cerita'],
                baris: list.map((j) => [j.name, j.phone, j.role, nama[j.status], j.date, j.note || '']),
              },
            ])
          }
        >
          Export Excel
        </button>
      </div>
      {list.length ? (
        <div className="scroll tabel vl-tabel">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Daftar sebagai</th>
                <th>Cerita</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((j) => (
                <tr key={j.id}>
                  <td>
                    <span className="orang">
                      <i>{j.name.slice(0, 1).toUpperCase()}</i>
                      <span>
                        <b>{j.name}</b>
                        <small>
                          {j.phone} · {tanggal(j.date)}
                        </small>
                      </span>
                    </span>
                  </td>
                  <td>{j.role}</td>
                  <td>
                    {j.note}
                    {(j as { file?: string }).file && (
                      <>
                        <br />
                        <a href={'/api/berkas/' + j.id}>Unduh berkas</a>
                      </>
                    )}
                  </td>
                  <td>
                    <span className={`cap c-${j.status}`}>{nama[j.status]}</span>
                  </td>
                  <td>
                    <div className="aksi">
                      <a
                        className="aksi-wa"
                        href={wa(j.phone)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => j.status === 'baru' && act('join/status', { id: j.id, status: 'dihubungi' })}
                      >
                        WhatsApp
                      </a>
                      <button className="aksi-ya" onClick={() => act('join/status', { id: j.id, status: 'diterima' })}>
                        Terima
                      </button>
                      <button
                        className="aksi-tidak"
                        onClick={() => act('join/status', { id: j.id, status: 'ditolak' })}
                      >
                        Tolak
                      </button>
                      <button
                        className="aksi-hapus"
                        onClick={async () => (await konfirmasi(`Hapus data ${j.name}?`)) && act('join/delete', { id: j.id })}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="nihil">
          <img src="/aset/buket.webp" alt="" />
          <h3>{semua.length ? 'Tidak ada di kelompok ini' : 'Menunggu teman baru'}</h3>
          <p>
            {semua.length
              ? 'Pilih kelompok lain di atas.'
              : 'Pendaftar volunteer, mentor, dan fasilitator dari halaman Kolaborasi akan muncul di sini.'}
          </p>
          <button onClick={lihat}>Lihat halaman Kolaborasi</button>
        </div>
      )}
    </>
  );
}
