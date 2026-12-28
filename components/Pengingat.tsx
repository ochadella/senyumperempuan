'use client';
import { useState } from 'react';
import { Act, Data, tanggal } from './shared';
import '../app/akun.css';

const awal = 'Halo Kak [nama] 🌸 Udah lama nih nggak ketemu di Senyum Perempuan. Ada [event] tanggal [tanggal], yuk ikutan lagi! Daftar di sini: [link]';

export default function Pengingat({ data, act }: { data: Data; act: Act }) {
  const [pesan, setPesan] = useState(data.pesan || awal);
  const hari = new Date().toLocaleDateString('en-CA');
  const lalu = new Date();
  lalu.setMonth(lalu.getMonth() - 3);
  const batas = lalu.toLocaleDateString('en-CA');
  const depan = data.events.find((e) => e.date >= hari && !e.closed);
  const acara = (id: string) => data.events.find((e) => e.id === id);
  const list = (data.users || []).flatMap((u) => {
    if (u.role === 'admin') return [];
    const ikut = data.regs!.filter((r) => r.userId === u.id && r.status !== 'rejected');
    if (ikut.some((r) => (acara(r.eventId)?.date || '') >= hari)) return [];
    const hadir = ikut.filter((r) => r.attendedAt).map((r) => acara(r.eventId)?.date || '').sort().pop();
    const terakhir = hadir || (u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-CA') : '');
    return terakhir && terakhir <= batas ? [{ u, hadir, terakhir }] : [];
  });
  const link = (nama: string, hp: string) => {
    const isi = pesan
      .replaceAll('[nama]', nama)
      .replaceAll('[event]', depan?.title || 'acara baru')
      .replaceAll('[tanggal]', depan ? tanggal(depan.date) : 'menyusul')
      .replaceAll('[link]', window.location.origin);
    return `https://wa.me/${hp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(isi)}`;
  };
  return (
    <div className="lacak akun">
      <label>
        Pesan ajakan ([nama], [event], [tanggal], [link] terisi otomatis)
        <textarea rows={3} value={pesan} onChange={(e) => setPesan(e.target.value)} />
      </label>
      <button type="button" onClick={() => act('pesan', { pesan })}>Simpan pesan</button>
      <h3>{list.length} orang sudah 3 bulan lebih tidak ikut</h3>
      <div className="geser">
        <table>
          <thead>
            <tr><th>Nama</th><th>Terakhir hadir</th><th>Diingatkan</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {list.map(({ u, hadir }) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{hadir ? tanggal(hadir) : 'Belum pernah'}</td>
                <td>{u.diingatkan ? tanggal(new Date(u.diingatkan).toLocaleDateString('en-CA')) : 'Belum'}</td>
                <td>
                  {u.phone ? (
                    <a href={link(u.name, u.phone)} target="_blank" rel="noreferrer" onClick={() => act('ingatkan', { userId: u.id })}>
                      Kirim WhatsApp
                    </a>
                  ) : 'Tidak ada nomor'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!list.length && <p>Belum ada yang perlu diingatkan.</p>}
    </div>
  );
}
