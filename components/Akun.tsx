'use client';
import { konfirmasi } from './konfirmasi';
import { useState } from 'react';
import { eksporExcel } from './excel';
import { Act, Data, tanggal, values, kategoriAcara, kategoriDari } from './shared';
import '../app/bayar.css';
import '../app/akun.css';

const hariDari = (t?: string) => (t ? new Date(t).toLocaleDateString('en-CA') : '');


const warnaKategori = ['#8e1d52', '#e8699b', '#f0a91e', '#1f9d63'];

const ikonInfo: Record<number, string> = {
  2: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',
  3: 'M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  4: 'M4 21h16M5 21v-8h14v8M5 16c3 3 4-3 7 0s4-1 7 0M12 13V9M12 6v0',
  5: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
  6: 'M4 10v4h4l7 5V5l-7 5zM18 9a4 4 0 0 1 0 6',
  11: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
};

export function Customer({ data }: { data: Data; act: Act }) {
  const [cari, setCari] = useState('');
  const [bl, setBl] = useState('');
  const [minat, setMinat] = useState('');
  const [lihat, setLihat] = useState('');
  const judul = ['Nama', 'Email', 'No. HP', 'Alamat', 'Usia', 'Status', 'Tahu dari', 'Event diikuti', 'Paling sering', 'Riwayat minat', 'Hadir', 'Akun dibuat'];
  const semua = (data.users || [])
    .filter((u) => u.role !== 'admin')
    .map((u) => {
      const ikut = data.regs!.filter((r) => r.userId === u.id && r.status !== 'rejected');
      const isian = [...ikut].reverse().find((r) => r.job || r.source);
      const hari = hariDari(u.createdAt);
      const hitung: Record<string, number> = {};
      ikut.forEach((r) => {
        const j = kategoriDari(data.events.find((e) => e.id === r.eventId));
        hitung[j] = (hitung[j] || 0) + 1;
      });
      const urut = Object.entries(hitung).sort((a, b) => b[1] - a[1]);
      const sering = urut.filter((x) => x[1] === urut[0][1]).map((x) => x[0]);
      return {
        id: u.id,
        nama: u.name,
        hari,
        sering,
        isi: [
          u.name,
          u.email,
          u.phone || '',
          u.address || '',
          isian?.usia || '',
          isian?.job || '',
          isian?.source || '',
          ikut.length,
          sering.join(' & ') || '',
          urut.map(([j, n]) => `${j} ${n}×`).join(', ') || '',
          ikut.filter((r) => r.attendedAt).length,
          hari ? tanggal(hari) : '',
        ],
      };
    });
  const bulan = [...new Set(semua.map((a) => a.hari.slice(0, 7)).filter(Boolean))].sort().reverse();
  const orang = semua.find((a) => a.id === lihat);
  const riwayat = data.regs!.filter((r) => r.userId === lihat && r.status !== 'rejected');
  let lewat = 0;
  const porsi = kategoriAcara.map((j, i) => {
    const n = semua.filter((a) => a.sering.includes(j)).length;
    return { j, n, warna: warnaKategori[i], persen: 0, mulai: 0 };
  });
  const semuaPilihan = Math.max(1, porsi.reduce((t, x) => t + x.n, 0));
  porsi.forEach((x) => {
    Object.assign(x, { persen: (x.n / semuaPilihan) * 100, mulai: lewat });
    lewat += (x.n / semuaPilihan) * 100;
  });
  const tampil = semua.filter(
    (a) => (!minat || a.sering.includes(minat)) && (!bl || a.hari.startsWith(bl)) && a.isi.join(' ').toLowerCase().includes(cari.toLowerCase())
  );

  return (
    <div className="lacak akun peserta">
      <div className="komposisi">
        <div className="komposisi-donat">
          <svg viewBox="0 0 42 42" aria-hidden="true">
            <circle cx="21" cy="21" r="15.9" />
            {porsi.map((x) => (
              <circle key={x.j} cx="21" cy="21" r="15.9" stroke={x.warna} strokeDasharray={`${x.persen} ${100 - x.persen}`} strokeDashoffset={25 - x.mulai} />
            ))}
          </svg>
          <p>
            <strong>{semua.length}</strong>
            <span>peserta</span>
          </p>
        </div>
        <div className="komposisi-daftar">
          <h3>Peserta paling suka ikut</h3>
          {porsi.map((x) => (
            <button key={x.j} className={minat === x.j ? 'aktif' : ''} onClick={() => setMinat(minat === x.j ? '' : x.j)}>
              <i style={{ background: x.warna }} />
              <span>{x.j}</span>
              <b>{x.n} orang</b>
              <em>{Math.round(x.persen)}%</em>
            </button>
          ))}
        </div>
      </div>
      <div className="akun-alat">
        <h3>
          {tampil.length} peserta <small>dari {semua.length} terdaftar</small>
        </h3>
        <input placeholder="Cari nama, email, alamat" value={cari} onChange={(e) => setCari(e.target.value)} />
        <select value={bl} onChange={(e) => setBl(e.target.value)} aria-label="Bulan daftar">
          <option value="">Semua bulan</option>
          {bulan.map((k) => (
            <option key={k} value={k}>
              {new Date(`${k}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </option>
          ))}
        </select>
        <button
          className="ekspor"
          onClick={() => eksporExcel('database-customer.xlsx', [{ nama: 'Customer', judul, baris: tampil.map((a) => a.isi) }])}
        >
          Export Excel
        </button>
      </div>
      <div className="geser">
        <table>
          <thead>
            <tr>
              {['Nama', 'No. HP', 'Alamat', 'Profil', 'Paling sering ikut', 'Keikutsertaan'].map((j) => (
                <th key={j}>{j}</th>
              ))}
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tampil.map((a) => {
              const [nama, email, hp, alamat, usia, status, sumber, ikut, sering, , hadir] = a.isi;
              return (
                <tr key={a.id}>
                  <td>
                    <b>{nama}</b>
                    <small>{email}</small>
                  </td>
                  <td>{hp || <small>Belum diisi</small>}</td>
                  <td>{alamat || <small>Belum diisi</small>}</td>
                  <td>
                    {[usia, status].filter(Boolean).join(', ') || <small>Belum diisi</small>}
                    {sumber && <small>Tahu dari {sumber}</small>}
                  </td>
                  <td>{sering || <small>Belum ikut</small>}</td>
                  <td>
                    {ikut} event
                    <small>{hadir} kali hadir</small>
                  </td>
                  <td>
                    <button className="peran" onClick={() => setLihat(a.id)}>
                      Lihat detail
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!tampil.length && <p>Belum ada peserta yang cocok.</p>}
      {orang && (
        <div className="detail-peserta" onClick={() => setLihat('')}>
          <div role="dialog" aria-label={orang.nama} onClick={(e) => e.stopPropagation()}>
            <div className="detail-atas">
              <button className="tutup" onClick={() => setLihat('')} aria-label="Tutup">
                ✕
              </button>
              <i>{orang.nama.charAt(0)}</i>
              <div>
                <h3>{orang.nama}</h3>
                <p>{orang.isi[1]}</p>
              </div>
            </div>
            <ul className="detail-angka">
              <li>
                <b>{riwayat.length}</b>
                <span>event diikuti</span>
              </li>
              <li>
                <b>{riwayat.filter((r) => r.attendedAt).length}</b>
                <span>kali hadir</span>
              </li>
              <li>
                <b>{riwayat.length ? Math.round((riwayat.filter((r) => r.attendedAt).length / riwayat.length) * 100) : 0}%</b>
                <span>kehadiran</span>
              </li>
            </ul>
            <ul className="detail-info">
              {[2, 3, 4, 5, 6, 11]
                .filter((n) => orang.isi[n])
                .map((n) => (
                  <li key={n}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={ikonInfo[n]} />
                    </svg>
                    <span>{judul[n]}</span>
                    <b>{orang.isi[n]}</b>
                  </li>
                ))}
            </ul>
            {[2, 3, 4, 5, 6, 11].some((n) => !orang.isi[n]) && (
              <p className="detail-kosong">
                Belum diisi:{' '}
                {[2, 3, 4, 5, 6, 11]
                  .filter((n) => !orang.isi[n])
                  .map((n) => (
                    <em key={n}>{judul[n]}</em>
                  ))}
              </p>
            )}
            <h4>Riwayat event</h4>
            <ol>
              {riwayat.map((r) => {
                const acara = data.events.find((e) => e.id === r.eventId);
                return (
                  <li key={r.id} className={r.attendedAt ? 'datang' : ''}>
                    <div>
                      <b>{acara?.title}</b>
                      <small>{acara && tanggal(acara.date)}</small>
                    </div>
                    <em>{r.attendedAt ? 'Hadir' : r.status === 'pending' ? 'Menunggu verifikasi' : 'Terdaftar'}</em>
                  </li>
                );
              })}
            </ol>
            {!riwayat.length && <p>Belum pernah daftar event.</p>}
            {!!orang.isi[2] && (
              <a href={`https://wa.me/${String(orang.isi[2]).replace(/\D/g, '').replace(/^0/, '62')}`} target="_blank" rel="noreferrer">
                Chat WhatsApp
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function TimAdmin({ data, act }: { data: Data; act: Act }) {
  const utama = data.user!.id === 'admin';
  const tim = (data.users || []).filter((u) => u.role === 'admin');

  return (
    <>
      {utama && (
        <form
          className="lacak tambah-admin"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (await act('admin/add', values(form))) form.reset();
          }}
        >
          <h3>Tambah admin baru</h3>
          <input name="name" placeholder="Nama" required />
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password (min. 8)" minLength={8} autoComplete="new-password" required />
          <button className="ekspor">Tambah admin</button>
        </form>
      )}
      <div className="tim">
        {utama && (
          <article>
            <i>A</i>
            <b>Admin utama</b>
            <small>{data.user!.email}</small>
            <span>Pemilik</span>
          </article>
        )}
        {tim.map((u) => (
          <article key={u.id}>
            <i>{u.name.slice(0, 1).toUpperCase()}</i>
            <b>{u.name}</b>
            <small>{u.email}</small>
            <span>Admin{u.createdAt ? ` · ${tanggal(hariDari(u.createdAt))}` : ''}</span>
            {utama && (
              <button
                className="peran"
                onClick={async () => (await konfirmasi(`Cabut akses admin ${u.name}?`)) && act('admin/role', { userId: u.id, admin: false })}
              >
                Cabut admin
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
