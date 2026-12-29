'use client';
import { FormEvent, useState } from 'react';
import { Act, Data, tanggal, values, photoOf } from './shared';
import Kepala from './Kepala';
import Koleksi from './Koleksi';
import Peta from './Peta';
import Jalur from './Jalur';
import Ikon from './Ikon';
import Kosong from './Kosong';
import '../app/meriah.css';

// Teks dari dokumen "Kolaborasi & Sponsorship" Senyum Perempuan.
const pillars = [
  [
    'Kajian & Spiritual Growth',
    'Kajian tematik perempuan dan keluarga, fiqh wanita, sharing session, mentoring, journaling.',
  ],
  ['Wellness & Self-Care', 'Yoga dan olahraga, edukasi kesehatan, workshop nutrisi, beauty class, mindfulness.'],
  ['Personal & Community Empowerment', 'Kelas skill, public speaking, workshop kreativitas, networking.'],
  ['Social Impact & Volunteering', 'Aksi sosial, volunteer day, pendampingan, fundraising, proyek komunitas.'],
];
const ikon = [
  'M12 6c-2-1.6-5-2-8-1.5v13c3-.5 6-.1 8 1.500 2-1.600 5-2 8-1.500v-13c-3-.5-6-.1-8 1.500zM12 6v13',
  'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10z',
  'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.500a3.200 3.200 0 0 1 0 6.200M17.500 14.300c2.300.7 3.700 2.700 4 5.700',
  'M3 12l4-4 4 2 3-2 7 5-2 3-3-1.500M7 8l-2 7 5 4 2-1 2 1.500 3-2.500',
];
const missions = [
  'Kajian & Edukasi',
  'Pengembangan Diri & Potensi',
  'Ruang Aman & Kebersamaan',
  'Pemberdayaan & Dampak Sosial',
  'Kolaborasi Berkelanjutan',
];

export function Pilar() {
  return (
    <div className="pilar-daftar">
      {pillars.map(([t, d], i) => (
        <article key={t}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={ikon[i]} />
          </svg>
          <h3>{t}</h3>
          <p>{d}</p>
        </article>
      ))}
    </div>
  );
}

export function Kenalan() {
  return (
    <section className="kenalan">
      <h2 className="judul-bagian">
        Kenalan dengan <i>Senyum Perempuan</i>
      </h2>
      <p>
        Ruang tumbuh dan wadah bersama bagi perempuan Indonesia untuk menjadi pribadi yang lebih baik, lebih percaya
        diri, sehat, dan berdaya.
      </p>
      <div className="visi-misi">
        <h3>Visi</h3>
        <p>
          Menjadi ruang tumbuh yang inspiratif, aman, dan suportif bagi perempuan untuk berkembang, berdaya, dan
          memberikan dampak positif bagi lingkungan sekitarnya.
        </p>
        <h3>Misi</h3>
        <ol>
          {missions.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ol>
      </div>
      <h2 className="judul-bagian">
        Empat <i>pilar</i>
      </h2>
      <Pilar />
    </section>
  );
}

export function Kontak() {
  return (
    <>
      <Kepala motif="surat" judul="Hubungi" miring="kami">
        <p>Ada yang mau ditanyakan? Sapa kami lewat WhatsApp atau Instagram.</p>
        <div className="row">
          <a className="btn" href="https://wa.me/628816375350" target="_blank" rel="noreferrer">
            <Ikon nama="wa" />
            WhatsApp 0881-6375-350
          </a>
          <a className="btn ghost" href="https://instagram.com/senyumperempuan" target="_blank" rel="noreferrer">
            <Ikon nama="ig" />
            Instagram
          </a>
          <a className="btn ghost" href="https://www.threads.com/@senyumperempuan" target="_blank" rel="noreferrer">
            Threads
          </a>
        </div>
      </Kepala>
      <Peta nama="Senyum Perempuan" alamat="Blok J6 No.6, Jl. Florence, Kalisari, Mulyorejo, Surabaya 60112" />
    </>
  );
}

export function Past({ data, go }: { data: Data; go: (p: string) => void }) {
  const now = new Date().toLocaleDateString('en-CA');
  const list = data.events
    .filter((e) => e.date < now && e.status !== 'canceled')
    .filter((e) => !e.title.startsWith('[Contoh]') || data.myRegs.some((r) => r.eventId === e.id))
    .reverse();
  return (
    <>
      <Kepala motif="film" judul="Jejak" miring="kebersamaan">
        <p>Dokumentasi dan e-sertifikat hanya untuk peserta yang tercatat hadir.</p>
      </Kepala>
      <Koleksi data={data} go={go} list={list} />
      {!list.length && (
        <Kosong
          motif="polaroid"
          judul="Cerita pertama segera dimulai"
          isi="Belum ada event selesai. Sampai ketemu di acara pertama!"
        >
          <button type="button" onClick={() => go('event')}>
            Lihat event mendatang
          </button>
        </Kosong>
      )}
      <h2 className="judul-bagian">
        Galeri <i>kegiatan</i>
      </h2>
      <div className="galeri">
        {[...[1, 2, 3].map((n) => `d${n}`), ...Array.from({ length: 14 }, (_, i) => `galeri/${String(i + 1).padStart(2, '0')}`)].map((n) => (
          <img key={n} src={`/foto/${n}.jpg`} loading="lazy" alt="Kegiatan Senyum Perempuan" />
        ))}
        {data.events
          .filter((e) => e.photo && !e.title.startsWith('[Contoh]'))
          .map((e) => (
            <img key={e.id} src={photoOf(e)} alt={e.title} />
          ))}
      </div>
    </>
  );
}

export function Collab({ act }: { act: Act }) {
  const [sent, setSent] = useState(false);
  const [peran, setPeran] = useState('Volunteer');
  const [berkas, setBerkas] = useState('');
  const perlu = peran === 'Mentor' || peran === 'Fasilitator';
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await act('join', { ...values(form), cv: '', berkas: perlu ? berkas : '' })) {
      setPeran('Volunteer');
      setBerkas('');
      form.reset();
      setSent(true);
    }
  };
  const models = [
    ['Kolaborasi Program (±3 bulan)', 'Program dengan tujuan, penerima manfaat, dan indikator dampak yang jelas.'],
    ['Brand Kolaborasi', 'Brand terhubung lewat program, event, campaign, konten, atau aktivasi.'],
    ['Event Kolaborasi', 'Kegiatan jangka pendek: program, publikasi, narasumber, atau dukungan acara.'],
    ['Kolaborasi Komunitas', 'Kegiatan bersama untuk memperluas jaringan dan manfaat.'],
  ];
  const supports = [
    {
      judul: 'Support media sosial',
      isi: 'Publikasi lewat media sosial atau jaringan komunitas.',
      dapat: ['Logo sebagai media partner', 'Konten bersama', 'Jangkauan audiens', 'Relasi'],
      catatan: '',
    },
    {
      judul: 'Support program',
      isi: 'Narasumber, mentor, fasilitator, produk, atau tenaga ahli.',
      dapat: ['Logo', 'Pengenalan keahlian', 'Interaksi dengan peserta', 'Dokumentasi'],
      catatan: 'Untuk event ber-HTM, benefit atau bagi hasil sesuai kesepakatan.',
    },
  ];
  return (
    <>
      <Kepala motif="anthurium" judul="Berdampak" miring="bersama">
        <p>
          Kami mengajak brand, komunitas, dan organisasi untuk menciptakan ruang yang aman dan suportif bagi perempuan.
        </p>
        <div className="row">
          <a className="btn" href="https://wa.me/628816375350" target="_blank" rel="noreferrer">
            <Ikon nama="wa" />
            WhatsApp kami
          </a>
          <a className="btn ghost" href="https://instagram.com/senyumperempuan" target="_blank" rel="noreferrer">
            <Ikon nama="ig" />
            Instagram
          </a>
        </div>
      </Kepala>
      <h2 className="judul-bagian">
        Model <i>kolaborasi</i>
      </h2>
      <ul className="model">
        {models.map(([t, d]) => (
          <li key={t}>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ul>
      <section className="sponsor">
        <img className="hias-buket kiri" src="/aset/buket.webp" alt="" />
        <img className="hias-buket kanan" src="/aset/buket.webp" alt="" />
        <h2 className="judul-bagian">
          Sponsorship <i>& support</i>
        </h2>
        <p className="pengantar">Dukungan dana untuk kegiatan yang sesuai nilai komunitas.</p>
        <div className="dukung">
          {supports.map((d, i) => (
            <article key={d.judul}>
              <div className="judul-dukung">
                <Ikon nama={i ? 'wa' : 'ig'} />
                <div>
                  <h3>{d.judul}</h3>
                  <p>{d.isi}</p>
                </div>
              </div>
              <p className="dapat">Yang kamu dapat</p>
              <ul>
                {d.dapat.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <a
                className="btn"
                href={`https://wa.me/628816375350?text=${encodeURIComponent(`Halo Senyum Perempuan, saya tertarik ${d.judul.toLowerCase()}.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                Ajukan {d.judul.toLowerCase()}
              </a>
              {d.catatan && <small>{d.catatan}</small>}
            </article>
          ))}
        </div>
      </section>
      <h2 className="judul-bagian">
        Alur <i>kolaborasi</i>
      </h2>
      <Jalur
        langkah={[
          ['Pengajuan proposal', ''],
          ['Peninjauan', ''],
          ['Diskusi', ''],
          ['Kesepakatan', ''],
          ['Pelaksanaan', ''],
          ['Evaluasi & dokumentasi', ''],
        ]}
      />
      <form className="panel formulir" onSubmit={submit}>
        <h3>Daftar jadi volunteer, mentor, atau fasilitator</h3>
        <label>
          Nama
          <input name="name" required />
        </label>
        <label>
          No. WhatsApp
          <input name="phone" inputMode="tel" required />
        </label>
        <label>
          Daftar sebagai
          <select name="role" value={peran} onChange={(e) => { setPeran(e.target.value); setBerkas(''); }}>
            <option>Volunteer</option>
            <option>Mentor</option>
            <option>Fasilitator</option>
            <option>Partner</option>
          </select>
        </label>
        {perlu && (
          <label>
            Upload CV / berkas (PDF atau DOC, maks. 2 MB)
            <input
              name="cv"
              type="file"
              accept=".pdf,.doc,.docx"
              required
              onChange={(e) => {
                setBerkas('');
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 2 * 1024 * 1024) {
                  alert('Ukuran berkas maksimal 2 MB');
                  e.target.value = '';
                  return;
                }
                const baca = new FileReader();
                baca.onload = () => setBerkas(String(baca.result));
                baca.readAsDataURL(file);
              }}
            />
          </label>
        )}
        <label>
          Ceritakan singkat
          <textarea name="note" />
        </label>
        <button>Kirim pendaftaran</button>
        {sent && (
          <p>
            <b>Terkirim. Tim kami akan menghubungi kamu.</b>
          </p>
        )}
      </form>
      <section className="mitra">
        <h2 className="judul-bagian">
          Pernah <i>berkolaborasi</i>
        </h2>
        <div>
          <img src="/aset/mitra.jpg" alt="Logo mitra yang pernah berkolaborasi dengan Senyum Perempuan" />
        </div>
      </section>
    </>
  );
}
