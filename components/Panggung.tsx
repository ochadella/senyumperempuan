'use client';
import { useState } from 'react';
import '../app/beranda.css';

const FOTO = ['10', '01', '05'].map((n) => `/foto/galeri/${n}.jpg`);

export default function Panggung({ go }: { go: (p: string) => void }) {
  const [aktif, setAktif] = useState(0);
  return (
    <section className="beranda-foto">
      <div className="bf-bingkai">
        {FOTO.map((src, i) => (
          <img className={`bf-latar ${i === aktif ? 'on' : ''}`} src={src} alt="" key={src} />
        ))}
        <div className="bf-teks">
          <h1>
            Senyum <i>Perempuan</i>
          </h1>
          <b>Belajar. Bertumbuh. Saling menguatkan.</b>
          <p>Ruang untuk perempuan lewat kajian, kegiatan sosial, dan kelas sehat bersama.</p>
          <div className="bf-tombol">
            <button onClick={() => go('event')}>Lihat event →</button>
            <button className="ghost" onClick={() => go('kalender')}>
              Buka kalender
            </button>
          </div>
        </div>
        <div className="bf-pilih">
          {FOTO.map((src, i) => (
            <button
              type="button"
              className={i === aktif ? 'on' : ''}
              onClick={() => setAktif(i)}
              aria-label={`Tampilkan foto ${i + 1}`}
              aria-pressed={i === aktif}
              key={src}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
