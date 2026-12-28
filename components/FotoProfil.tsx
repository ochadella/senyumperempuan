'use client';
import { Act, Data } from './shared';
import '../app/foto.css';

type User = NonNullable<Data['user']>;
type Isi = User & { foto?: string; sampul?: string };

export const fotoSaya = (user: User, jenis: 'foto' | 'sampul' = 'foto') => {
  const nama = (user as Isi)[jenis];
  return nama ? `/api/foto/${jenis}?v=${nama}` : '';
};

async function kecilkan(file: File, lebar: number) {
  const gambar = await createImageBitmap(file);
  const skala = Math.min(1, lebar / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement('canvas');
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  const k = kanvas.getContext('2d')!;
  k.fillStyle = '#fff';
  k.fillRect(0, 0, kanvas.width, kanvas.height);
  k.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  return kanvas.toDataURL('image/jpeg', 0.85);
}

function Pilih({ jenis, act, judul }: { jenis: 'foto' | 'sampul'; act: Act; judul: string }) {
  return (
    <label className={`ganti-${jenis}`} title={judul}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 8h3l2-3h6l2 3h3v11H4zM12 16a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z" />
      </svg>
      {jenis === 'sampul' && <span>{judul}</span>}
      <input
        type="file"
        accept="image/*"
        aria-label={judul}
        onChange={async (e) => {
          const input = e.currentTarget;
          const file = input.files?.[0];
          input.value = '';
          if (!file) return;
          try {
            await act('profile/foto', { jenis, data: await kecilkan(file, jenis === 'foto' ? 600 : 1600) });
          } catch {
            alert('Foto ini tidak bisa dibaca. Coba pakai JPG atau PNG.');
          }
        }}
      />
    </label>
  );
}

export function Sampul({ user, act }: { user: User; act: Act }) {
  const src = fotoSaya(user, 'sampul');
  return (
    <div className="profil-sampul">
      {src ? <img src={src} alt="" /> : <i />}
      <Pilih jenis="sampul" act={act} judul="Ganti sampul" />
    </div>
  );
}

export function Potret({ user, act }: { user: User; act: Act }) {
  const src = fotoSaya(user);
  return (
    <div className="potret-saya">
      <span className="profil-huruf">{src ? <img src={src} alt="" /> : user.name.charAt(0).toUpperCase()}</span>
      <Pilih jenis="foto" act={act} judul="Ganti foto profil" />
    </div>
  );
}
