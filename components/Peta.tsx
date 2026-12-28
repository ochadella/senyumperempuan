const q = encodeURIComponent;

export default function Peta({ nama, alamat }: { nama: string; alamat: string }) {
  return (
    <a
      className="peta"
      href={`https://www.google.com/maps/search/?api=1&query=${q(alamat)}`}
      target="_blank"
      rel="noreferrer"
      aria-label={`Buka ${nama} di Google Maps`}
    >
      <iframe
        title={`Peta ${nama}`}
        src={`https://www.google.com/maps?q=${q(alamat)}&z=15&output=embed`}
        loading="lazy"
        tabIndex={-1}
      />
      <span className="peta-kartu">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
        </svg>
        <span>
          <b>{nama}</b>
          <small>{alamat}</small>
          <em>Buka di Google Maps</em>
        </span>
      </span>
    </a>
  );
}
