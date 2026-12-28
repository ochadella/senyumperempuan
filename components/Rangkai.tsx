'use client';
import { PointerEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Act, Reg } from './shared';
import Buket, { BUNGA, DAUN, PITA, Tangkai, gambar } from './Buket';
import '../app/kios.css';

const TEMPAT = [
  [50, 27], [35, 21], [65, 21], [50, 10], [73, 29], [27, 29], [75, 17], [27, 17],
  [42, 31], [60, 31], [22, 19], [78, 19], [50, 5], [33, 9], [67, 9],
];
const RAK = [BUNGA.slice(0, 5), BUNGA.slice(5), DAUN];

export default function Rangkai({ reg, judul, act }: { reg: Reg; judul: string; act: Act }) {
  const simpanan = `buket-${reg.id}`;
  const [buket, setBuket] = useState<Tangkai[]>(reg.buket || []);
  const [pita, setPita] = useState(reg.pita || '');
  const [pilih, setPilih] = useState(0);
  const [nilai, setNilai] = useState(reg.rating || 0);
  const [kartu, setKartu] = useState(reg.feedback || '');
  const [anonim, setAnonim] = useState(Boolean(reg.anonymous));
  const [terkirim, setTerkirim] = useState(false);
  const [bawa, setBawa] = useState({ id: '', x: 0, y: 0 });
  const meja = useRef<HTMLDivElement>(null);
  const seret = useRef<{ kunci: number; dx: number; dy: number } | null>(null);
  const awal = useRef({ x: 0, y: 0 });
  const diseret = useRef(false);

  useEffect(() => {
    try {
      const lama = JSON.parse(localStorage.getItem(simpanan) || 'null');
      if (Array.isArray(lama)) setBuket(lama);
    } catch {}
  }, [simpanan]);

  const ubah = (next: Tangkai[]) => {
    setBuket(next);
    setTerkirim(false);
    try {
      localStorage.setItem(simpanan, JSON.stringify(next));
    } catch {}
  };
  const jepit = (n: number, a: number, z: number) => Math.min(z, Math.max(a, n));
  const posisi = (e: PointerEvent) => {
    const r = meja.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };

  const tambah = (id: string, di?: number[]) => {
    if (buket.length >= TEMPAT.length) return;
    const terpakai = new Set(buket.map((b) => `${b.x}-${b.y}`));
    const [x, y] = di || TEMPAT.find(([a, b]) => !terpakai.has(`${a}-${b}`)) || TEMPAT[0];
    const kunci = buket.reduce((n, b) => Math.max(n, b.kunci), 0) + 1;
    ubah([...buket, { kunci, id, x, y, putar: Math.round((x - 50) * 0.8), besar: 1 }]);
    setPilih(kunci);
  };

  const dariKeranjang = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      awal.current = { x: e.clientX, y: e.clientY };
      diseret.current = false;
    },
    onPointerMove: (e: PointerEvent) => {
      if (!e.buttons) return;
      if (Math.hypot(e.clientX - awal.current.x, e.clientY - awal.current.y) < 8 && !diseret.current) return;
      diseret.current = true;
      setBawa({ id, x: e.clientX, y: e.clientY });
    },
    onPointerUp: (e: PointerEvent) => {
      setBawa({ id: '', x: 0, y: 0 });
      if (!diseret.current) return;
      const [x, y] = posisi(e);
      if (x > 0 && x < 100 && y > -10 && y < 80) tambah(id, [jepit(x, 8, 92), jepit(y, 4, 55)]);
    },
    onPointerCancel: () => setBawa({ id: '', x: 0, y: 0 }),
    onClick: () => {
      if (!diseret.current) tambah(id);
    },
  });

  const pegang = (t: Tangkai) => ({
    onPointerDown: (e: PointerEvent<HTMLImageElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const [x, y] = posisi(e);
      seret.current = { kunci: t.kunci, dx: t.x - x, dy: t.y - y };
      setPilih(t.kunci);
    },
    onPointerMove: (e: PointerEvent) => {
      const s = seret.current;
      if (!s) return;
      const [x, y] = posisi(e);
      ubah(buket.map((b) => (b.kunci === s.kunci ? { ...b, x: jepit(x + s.dx, 8, 92), y: jepit(y + s.dy, 4, 55) } : b)));
    },
    onPointerUp: () => {
      seret.current = null;
    },
    onPointerCancel: () => {
      seret.current = null;
    },
  });

  const terpilih = buket.find((b) => b.kunci === pilih);
  const atur = (beda: Partial<Tangkai>) => ubah(buket.map((b) => (b.kunci === pilih ? { ...b, ...beda } : b)));
  const kirim = async () => {
    const ok = await act('feedback', {
      regId: reg.id, rating: nilai, feedback: kartu, anonymous: anonim ? 'on' : '', buket, pita,
    });
    if (ok) setTerkirim(true);
  };

  return (
    <div className="kios">
      <div className="tenda" />
      <div className="nama-kios">
        <img src="/aset/logo.webp" alt="Senyum Perempuan" />
        <b>Kios Bunga</b>
      </div>
      <div className="isi-kios">
        <div className="rak-kios">
          {RAK.map((baris, i) => (
            <div key={i}>
              {baris.map(([id, nama]) => (
                <button type="button" key={id} {...dariKeranjang(id)}>
                  <span className="wadah">
                    <img src="/aset/keranjang.webp" alt="" draggable={false} />
                    {[1, 2, 3].map((n) => (
                      <img key={n} className={`b${n}`} src={gambar(id)} alt="" draggable={false} />
                    ))}
                  </span>
                  <span>{nama}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <div>
          <Buket isi={buket} pita={pita} wadah={meja} pilih={pilih} pegang={pegang} />
          <div className="alat-bunga">
            {terpilih ? (
              <>
                <button type="button" onClick={() => atur({ putar: terpilih.putar - 20 })}>↺</button>
                <button type="button" onClick={() => atur({ putar: terpilih.putar + 20 })}>↻</button>
                <button type="button" onClick={() => atur({ besar: Math.min(1.5, terpilih.besar + 0.12) })}>＋</button>
                <button type="button" onClick={() => atur({ besar: Math.max(0.6, terpilih.besar - 0.12) })}>−</button>
                <button type="button" onClick={() => ubah(buket.filter((b) => b.kunci !== pilih))}>Cabut</button>
              </>
            ) : (
              <span>Tarik bunga dari keranjang ke bungkusnya.</span>
            )}
          </div>
          <div className="pilih-pita">
            {PITA.map(([id, nama]) => (
              <button
                type="button"
                key={id}
                className={pita === id ? 'aktif' : ''}
                onClick={() => {
                  setPita(pita === id ? '' : id);
                  setTerkirim(false);
                }}
              >
                <img src={`/aset/pita-${id}.svg`} alt="" />
                {nama}
              </button>
            ))}
          </div>
        </div>
        <div className="kartu-kios">
          <small>KARTU UCAPAN</small>
          <h3>{judul}</h3>
          <div className="bintang">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                className={n <= nilai ? 'nyala' : ''}
                aria-label={`${n} bintang`}
                onClick={() => {
                  setNilai(n);
                  setTerkirim(false);
                }}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={kartu}
            placeholder="Tulis kesan atau saranmu..."
            onChange={(e) => {
              setKartu(e.target.value);
              setTerkirim(false);
            }}
          />
          <label>
            <input type="checkbox" checked={anonim} onChange={(e) => setAnonim(e.target.checked)} /> Kirim sebagai anonim
          </label>
          <p>Kesanmu bisa tampil di halaman depan.</p>
          <button type="button" className="kirim-buket" disabled={!nilai} onClick={kirim}>
            {terkirim ? 'Terkirim ✓' : nilai ? 'Kirim buket' : 'Pilih bintang dulu'}
          </button>
        </div>
      </div>
      {bawa.id && createPortal(<img className="dibawa" src={gambar(bawa.id)} style={{ left: bawa.x, top: bawa.y }} alt="" />, document.body)}
    </div>
  );
}
