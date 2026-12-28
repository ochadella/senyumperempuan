import { ReactNode } from 'react';

export default function Kosong({
  motif,
  judul,
  isi,
  children,
}: {
  motif: 'tiket' | 'polaroid';
  judul: string;
  isi: string;
  children?: ReactNode;
}) {
  return (
    <div className={`hampa hampa-${motif}`}>
      {motif === 'polaroid' && (
        <div className="bingkai" aria-hidden="true">
          <span>
            <img src="/foto/d1.jpg" alt="" />
            <em>Foto pertama</em>
          </span>
          <span>
            <img src="/foto/d2.jpg" alt="" />
            <em>Cerita kita</em>
          </span>
          <span>
            <img src="/foto/d3.jpg" alt="" />
            <em>Kamu di sini</em>
          </span>
        </div>
      )}
      <h3>{judul}</h3>
      <p>{isi}</p>
      {children}
    </div>
  );
}
