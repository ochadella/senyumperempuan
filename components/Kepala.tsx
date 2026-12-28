import { ReactNode } from 'react';
import '../app/halaman.css';

const foto = ['/foto/d1.jpg', '/foto/d2.jpg', '/foto/d3.jpg'];

export default function Kepala({
  motif,
  judul,
  miring,
  children,
}: {
  motif: 'foto' | 'film' | 'anthurium' | 'surat';
  judul: string;
  miring: string;
  children?: ReactNode;
}) {
  return (
    <div className={`kepala motif-${motif}`}>
      <div className={motif === 'surat' ? 'surat-isi' : 'isi'}>
        <h2>
          {judul} <i>{miring}</i>
        </h2>
        {children}
      </div>
      {motif === 'foto' &&
        foto.map((f, i) => <img key={f} className={`potret p${i + 1}`} src={f} alt="" aria-hidden="true" />)}
      {motif === 'film' && (
        <div className="rol" aria-hidden="true">
          <div>
            {[...foto, ...foto, ...foto, ...foto].map((f, i) => (
              <img key={i} src={f} alt="" />
            ))}
          </div>
        </div>
      )}
      {motif === 'anthurium' && (
        <>
          {['', '-merah', '-putih'].map((w, i) => (
            <img key={w} className={`batang b${i + 1}`} src={`/aset/anthurium${w}.webp`} alt="" aria-hidden="true" />
          ))}
          {['', '-putih'].map((w, i) => (
            <img key={w} className={`batang b${i + 4}`} src={`/aset/anthurium${w}.webp`} alt="" aria-hidden="true" />
          ))}
        </>
      )}
      {motif === 'surat' && <img className="buket-surat" src="/aset/buket.webp" alt="" aria-hidden="true" />}
    </div>
  );
}
