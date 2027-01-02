'use client';
import { Act, Data, photoOf, rupiah, tanggal, values } from './shared';
import UbahSandi from './UbahSandi';
import DataDiri from './DataDiri';
import { Sampul, Potret } from './FotoProfil';
import '../app/profil.css';

export default function Profil({ data, act }: { data: Data; act: Act }) {
  const user = data.user!;
  const sejak = (user as { createdAt?: string }).createdAt;
  const jejak = data.myRegs.flatMap((r) => {
    const e = data.events.find((x) => x.id === r.eventId);
    return e ? [{ r, e }] : [];
  });
  const angka = [
    ['Event diikuti', jejak.filter((j) => j.r.status === 'confirmed').length],
    ['Sertifikat', jejak.filter((j) => j.r.attendedAt && j.e.materialLink).length],
    ['Menunggu', jejak.filter((j) => j.r.status === 'pending').length],
  ] as const;
  const { perluGmail } = user as { perluGmail?: boolean };
  const kurang = [!user.name && 'nama', !user.address && 'alamat', !user.phone && 'No. HP', perluGmail && 'Gmail'].filter(Boolean);
  return (
    <section className="profil">
      {!!kurang.length && (
        <p className="profil-seru" role="alert">
          <b>!</b>
          <span>
            Lengkapi <strong>{kurang.join(', ')}</strong> dulu supaya bisa daftar event.
          </span>
        </p>
      )}
      <div className="profil-kepala">
        <Sampul user={user} act={act} />
        <Potret user={user} act={act} />
        <div className="profil-nama">
          <h2>{user.name}</h2>
          <p>
            Teman Senyum Perempuan
            {sejak ? ` sejak ${new Date(sejak).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}` : ''}
          </p>
        </div>
        <div className="profil-angka">
          {angka.map(([label, n]) => (
            <span key={label}>
              <b>{n}</b>
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="profil-donasi">
        <span>Total donasi bersama Senyum Perempuan</span>
        <b>{rupiah(data.totalDonasi || 0)}</b>
      </div>
      <div className="profil-isi">
        <DataDiri user={user} act={act} />
        <div className="profil-kotak">
          <h3>Jejakku</h3>
          {jejak.map(({ r, e }) => (
            <div className="profil-jejak" key={r.id}>
              <img src={photoOf(e)} alt="" />
              <p>
                <b>{e.title}</b>
                <small>
                  {tanggal(e.date)} ·{' '}
                  {r.attendedAt
                    ? 'Hadir'
                    : r.status === 'confirmed'
                      ? 'Terdaftar'
                      : r.status === 'pending'
                        ? 'Menunggu verifikasi'
                        : 'Bukti ditolak'}
                </small>
              </p>
            </div>
          ))}
          {!jejak.length && <p>Belum ada jejak. Yuk ikut event pertamamu.</p>}
        </div>
        <UbahSandi data={data} act={act} />
      </div>
    </section>
  );
}
