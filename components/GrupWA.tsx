'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import '../app/grup.css';

const grup = [
  { nama: 'Grup Kajian 1', isi: '±500 anggota', link: 'https://chat.whatsapp.com/JQXSQQNfLIyFtm4Vs9yDNn' },
  { nama: 'Grup Kajian 2', isi: '±300 anggota', link: 'https://chat.whatsapp.com/CT0lNmxbsqpF0Wcl7i8Fsh' },
  { nama: 'Wellness & Self-Care', isi: 'Grup peminatan yoga', link: 'https://chat.whatsapp.com/BnrAlm09LcZCaH20EdjQFM' },
];

function Kartu({ nama, isi, link }: (typeof grup)[number]) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(link, { width: 360, margin: 1 }).then(setQr);
  }, [link]);

  return (
    <a href={link} target="_blank" rel="noreferrer">
      <b>{nama}</b>
      <span>{isi}</span>
      {qr && <img src={qr} alt={`QR ${nama}`} />}
      <i>Gabung grup →</i>
    </a>
  );
}

export default function GrupWA() {
  return (
    <section className="grup-wa">
      <p className="eyebrow center">Komunitas kami</p>
      <h2 className="center">Gabung grup sesuai minatmu.</h2>
      <div>
        {grup.map((g) => (
          <Kartu key={g.link} {...g} />
        ))}
      </div>
    </section>
  );
}
