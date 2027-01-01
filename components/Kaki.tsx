import '../app/halaman.css';

export default function Kaki({ nav, go }: { nav: string[][]; go: (p: string) => void }) {
  return (
    <footer className="taman">
      <div className="taman-info">
        <div>
          <img className="taman-logo" src="/logo.png" alt="Senyum Perempuan" />
          <p>Bertumbuh, Berdaya, Bersama.</p>
        </div>
        <div>
          <b>Jelajahi</b>
          {nav.map(([id, label]) => (
            <button type="button" key={id} onClick={() => go(id)}>
              {label}
            </button>
          ))}
        </div>
        <div>
          <b>Hubungi kami</b>
          <a href="https://wa.me/628816375350" target="_blank" rel="noreferrer">
            WhatsApp 0881-6375-350
          </a>
          <a href="https://instagram.com/senyumperempuan" target="_blank" rel="noreferrer">
            Instagram @senyumperempuan
          </a>
          <a href="https://www.threads.com/@senyumperempuan" target="_blank" rel="noreferrer">
            Threads @senyumperempuan
          </a>
          <a href="https://www.tiktok.com/@senyumperempuan" target="_blank" rel="noreferrer">
            TikTok @senyumperempuan
          </a>
          <span>Blok J6 No.6, Jl. Florence, Kalisari, Surabaya</span>
        </div>
      </div>
      <div className="taman-kebun" aria-hidden="true">
        <img className="bukit" src="/aset/bukit-jauh.webp" alt="" />
        <p>
          Senyum <i>Perempuan</i>
        </p>
        <img className="bukit" src="/aset/bukit-dekat.webp" alt="" />
      </div>
    </footer>
  );
}
