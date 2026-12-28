import Buket from './Buket';
import { Data } from './shared';
import '../app/testimoni.css';

export default function Testimoni({ list }: { list: Data['testimoni'] }) {
  if (!list?.length) return null;
  return (
    <section className="cerita">
      <p className="eyebrow center">Testimoni</p>
      <h2 className="center">Cerita mereka.</h2>
      <div>
        {list.map((t, i) => (
          <article key={i}>
            <i className="tutup-amplop" />
            <div className="polaroid">
              <div>
                <Buket isi={t.buket} pita={t.pita} />
              </div>
              <span>{'★'.repeat(t.rating)}<em>{'★'.repeat(5 - t.rating)}</em></span>
              <p>“{t.feedback}”</p>
            </div>
            <i className="saku" />
            <footer>
              <b>{t.name}</b>
              <small>{t.event}</small>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
