'use client';
import { Act, Data, values } from './shared';
import '../app/masuk.css';

export default function Lengkapi({ data, act, error }: { data: Data; act: Act; error: string }) {
  const user = data.user!;
  return (
    <main className="masuk-halaman">
      <form
        className="masuk-kaca"
        onSubmit={(e) => {
          e.preventDefault();
          act('profile', values(e.currentTarget));
        }}
      >
        <img src="/logo.png" alt="Senyum Perempuan" />
        <h1>Lengkapi dulu, yuk</h1>
        <p>Satu langkah lagi. Alamat dan nomor HP wajib diisi sebelum lanjut.</p>
        <label>
          Nama lengkap
          <input name="name" defaultValue={user.name} autoComplete="name" required />
        </label>
        <label>
          Alamat
          <input name="address" defaultValue={user.address} autoComplete="street-address" required />
        </label>
        <label>
          No. HP / WhatsApp
          <input name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" pattern="[0-9+ \-]{9,20}" placeholder="0812xxxxxxxx" required />
        </label>
        {error && (
          <p className="masuk-salah" role="alert">
            {error}
          </p>
        )}
        <button className="masuk-utama">Simpan dan lanjut</button>
        <button type="button" className="masuk-tautan" onClick={() => act('logout')}>
          Keluar
        </button>
      </form>
    </main>
  );
}
