import '../app/poster.css';

export default function Segera({ jumlah }: { jumlah: number }) {
  return (
    <>
      {Array.from({ length: jumlah }, (_, i) => (
        <article className="poster segera" key={i}>
          <i className="isolasi" />
          <figure>
            <div className="kaca">
              <b>Coming soon</b>
            </div>
          </figure>
          <h3>Segera hadir</h3>
          <p>Agenda baru lagi disiapkan. Tunggu, ya.</p>
        </article>
      ))}
    </>
  );
}
