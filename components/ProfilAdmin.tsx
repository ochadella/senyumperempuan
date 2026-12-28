'use client';
import { Act, Data, values } from './shared';
import UbahSandi from './UbahSandi';
import { Sampul, Potret } from './FotoProfil';
import '../app/profil.css';

export default function ProfilAdmin({ data, act }: { data: Data; act: Act }) {
  const user = data.user!;
  const pemilik = user.id === 'admin';
  const angka = [
    ['Event dikelola', data.events.length],
    ['Peserta', data.users!.filter((u) => u.role !== 'admin').length],
    ['Menunggu dicek', data.regs!.filter((r) => r.status === 'pending').length],
  ] as const;
  return (
    <div className="profil profil-admin">
      <div className="profil-kepala">
        <Sampul user={user} act={act} />
        <Potret user={user} act={act} />
        <div className="profil-nama">
          <h2>{user.name}</h2>
          <p>{pemilik ? 'Pemilik' : 'Admin'} Senyum Perempuan</p>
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
      <div className="profil-isi">
        <form
          className="profil-kotak"
          onSubmit={(e) => {
            e.preventDefault();
            act('profile', values(e.currentTarget));
          }}
        >
          <h3>Data diri</h3>
          <div className="profil-form">
            <label className={pemilik ? 'lebar' : ''}>
              Nama
              <input name="name" defaultValue={user.name} required />
            </label>
            {!pemilik && (
              <label>
                No. HP
                <input name="phone" defaultValue={user.phone} required />
              </label>
            )}
            <label className="lebar">
              Email atau username
              <input value={user.email} readOnly />
            </label>
            {!pemilik && (
              <label className="lebar">
                Alamat
                <textarea name="address" rows={2} defaultValue={user.address} required />
              </label>
            )}
          </div>
          <button>Simpan perubahan</button>
        </form>
        <UbahSandi data={data} act={act} />
      </div>
    </div>
  );
}
