import { PointerEvent, ReactNode, Ref } from 'react';
import '../app/buket.css';

export type Tangkai = { kunci: number; id: string; x: number; y: number; putar: number; besar: number };

export const BUNGA = [
  ['mawar', 'Mawar pink', 31],
  ['mawar-merah', 'Mawar merah', 27],
  ['mawar-putih', 'Mawar putih', 27],
  ['mawar-peach', 'Mawar peach', 24],
  ['lili', 'Lili', 36],
  ['buket', 'Lili pink', 30],
  ['sepatu', 'Kembang sepatu', 22],
  ['anthurium', 'Anthurium pink', 19],
  ['anthurium-merah', 'Anthurium merah', 19],
  ['anthurium-putih', 'Anthurium putih', 19],
] as const;
export const DAUN = [
  ['eukaliptus', 'Eukaliptus', 32],
  ['ruskus', 'Ruskus', 32],
  ['pakis', 'Pakis', 32],
  ['monstera', 'Monstera', 34],
] as const;
export const PITA = [
  ['pink', 'Pink'],
  ['marun', 'Marun'],
  ['putih', 'Putih'],
  ['emas', 'Emas'],
] as const;

const daun = (id: string) => DAUN.some((d) => d[0] === id);
export const gambar = (id: string) => `/aset/${id}.${daun(id) ? 'svg' : 'webp'}`;
export const lebar = (id: string) => [...BUNGA, ...DAUN].find((b) => b[0] === id)?.[2] || 25;

type Pegang = {
  onPointerDown: (e: PointerEvent<HTMLImageElement>) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
};

export default function Buket(p: {
  isi: Tangkai[];
  pita?: string;
  wadah?: Ref<HTMLDivElement>;
  pilih?: number;
  pegang?: (t: Tangkai) => Pegang;
  children?: ReactNode;
}) {
  const urut = [...p.isi].sort((a, b) => Number(daun(b.id)) - Number(daun(a.id)));
  return (
    <div className="buket-rangkai" ref={p.wadah}>
      <img className="bungkus" src="/aset/wrap-belakang.webp" alt="" />
      {urut.map((t) => (
        <img
          key={t.kunci}
          className={`tangkai-bunga${p.pegang ? ' bisa' : ''}${t.kunci === p.pilih ? ' dipilih' : ''}`}
          src={gambar(t.id)}
          alt=""
          draggable={false}
          style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${lebar(t.id) * t.besar}%`, rotate: `${t.putar}deg` }}
          {...p.pegang?.(t)}
        />
      ))}
      <img className="bungkus" src="/aset/wrap-depan.webp" alt="" />
      {p.pita && <img className="pita-tempel" src={`/aset/pita-${p.pita}.svg`} alt="" />}
      {p.children}
    </div>
  );
}
