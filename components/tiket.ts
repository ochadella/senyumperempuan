import { Event, Reg } from './shared';
import QRCode from 'qrcode';

const gambar = (src: string) =>
  new Promise<HTMLImageElement>((ok, gagal) => {
    const g = new Image();
    g.onload = () => ok(g);
    g.onerror = gagal;
    g.src = src;
  });

const serif = "'Playfair Display Variable', serif";
const sans = "'Plus Jakarta Sans Variable', sans-serif";

export async function gambarTiket(reg: Reg, event: Event, nama: string) {
  const judul = event.title.toUpperCase();
  await Promise.all([
    document.fonts.load(`800 44px ${serif}`, judul),
    document.fonts.load(`italic 500 22px ${serif}`),
    document.fonts.load(`700 17px ${sans}`),
  ]);
  const [logo, sudut, buket, qr] = await Promise.all(
    ['/logo.png', '/aset/sudut-a.webp', '/aset/buket.webp', await QRCode.toDataURL(reg.code, { margin: 0, width: 344, color: { dark: '#5b1233' } })].map(gambar),
  );
  const kanvas = document.createElement('canvas');
  kanvas.width = 2100;
  kanvas.height = 780;
  const c = kanvas.getContext('2d')!;
  c.scale(2, 2);

  c.fillStyle = '#f7b8cf';
  c.fillRect(0, 0, 1050, 390);
  const bingkai = (x: number, y: number, w: number, h: number, r: number) => {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.arc(x + w, y, r, Math.PI, Math.PI / 2, true);
    c.lineTo(x + w, y + h - r);
    c.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true);
    c.lineTo(x + r, y + h);
    c.arc(x, y + h, r, 0, -Math.PI / 2, true);
    c.lineTo(x, y + r);
    c.arc(x, y, r, Math.PI / 2, 0, true);
    c.closePath();
  };
  c.strokeStyle = '#c2286b';
  for (const [x, w] of [[22, 728], [772, 256]]) {
    bingkai(x, 22, w, 346, 30);
    c.fillStyle = '#eef7ee';
    c.fill();
    c.lineWidth = 3;
    c.stroke();
    bingkai(x + 9, 31, w - 18, 328, 26);
    c.lineWidth = 1.2;
    c.stroke();
  }
  c.setLineDash([3, 9]);
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(761, 34);
  c.lineTo(761, 356);
  c.stroke();
  c.setLineDash([]);

  c.drawImage(sudut, -6, 112, 300, (300 * sudut.height) / sudut.width);
  c.save();
  c.translate(706, 68);
  c.rotate((28 * Math.PI) / 180);
  c.drawImage(buket, -54, -68, 108, (108 * buket.height) / buket.width);
  c.restore();
  c.drawImage(logo, 430 - (52 * logo.width) / logo.height / 2, 40, (52 * logo.width) / logo.height, 52);

  const tulis = (teks: string, x: number, y: number, font: string, warna: string, lebar = 480) => {
    c.font = font;
    c.fillStyle = warna;
    c.textAlign = 'center';
    c.fillText(teks, x, y, lebar);
  };
  tulis('kami mengundang kamu ke', 430, 118, `italic 500 22px ${serif}`, '#c2286b');

  const bungkus = (ukuran: number) => {
    c.font = `800 ${ukuran}px ${serif}`;
    const baris = [''];
    for (const kata of judul.replace(/VOL\. /g, 'VOL.\u00a0').split(' ')) {
      const coba = `${baris[baris.length - 1]} ${kata}`.trim();
      if (c.measureText(coba).width <= 440 || !baris[baris.length - 1]) baris[baris.length - 1] = coba;
      else baris.push(kata);
    }
    return baris;
  };
  let ukuran = 44;
  let baris = bungkus(ukuran);
  while (baris.length > 2 && ukuran > 24) baris = bungkus((ukuran -= 2));
  baris = baris.slice(0, 3);
  const tinggi = ukuran * 1.06;
  const awal = baris.length === 1 ? 190 : 164;
  baris.forEach((b, i) => tulis(b, 430, awal + i * tinggi, `800 ${ukuran}px ${serif}`, '#b01f62', 440));

  const hari = new Date(`${event.date}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  tulis([hari, event.time].filter(Boolean).join(' · '), 430, 270, `600 16px ${sans}`, '#5b1233');
  tulis(event.place || 'Tempat menyusul', 430, 294, `600 16px ${sans}`, '#5b1233');

  c.font = `700 17px ${sans}`;
  const lebar = Math.min(c.measureText(nama).width + 44, 420);
  c.fillStyle = '#8e1d52';
  c.beginPath();
  c.roundRect(430 - lebar / 2, 309, lebar, 34, 17);
  c.fill();
  tulis(nama, 430, 332, `700 17px ${sans}`, '#fff', lebar - 30);

  c.letterSpacing = '4px';
  tulis('TIKET MASUK', 902, 76, `800 14px ${sans}`, '#b01f62');
  c.letterSpacing = '0px';
  c.fillStyle = '#fff';
  c.beginPath();
  c.roundRect(806, 92, 192, 192, 14);
  c.fill();
  c.drawImage(qr, 816, 102, 172, 172);
  tulis(reg.code, 900, 318, `800 19px ${sans}`, '#5b1233', 220);
  tulis('1 orang', 900, 344, `500 13px ${sans}`, '#5b1233');
  return kanvas;
}

export function unduhPdf(kanvas: HTMLCanvasElement, nama: string) {
  const jpg = Uint8Array.from(atob(kanvas.toDataURL('image/jpeg', 0.95).split(',')[1]), (h) => h.charCodeAt(0));
  const isi = 'q 595 0 0 221 0 0 cm /G Do Q';
  const teks = new TextEncoder();
  const bagian: Uint8Array<ArrayBuffer>[] = [];
  const posisi: number[] = [];
  let panjang = 0;
  const tambah = (x: string | Uint8Array<ArrayBuffer>) => {
    const b = typeof x === 'string' ? teks.encode(x) : x;
    bagian.push(b);
    panjang += b.length;
  };
  const objek = (...x: (string | Uint8Array<ArrayBuffer>)[]) => {
    posisi.push(panjang);
    tambah(`${posisi.length} 0 obj\n`);
    x.forEach(tambah);
    tambah('\nendobj\n');
  };
  tambah('%PDF-1.4\n');
  objek('<< /Type /Catalog /Pages 2 0 R >>');
  objek('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  objek('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 221] /Resources << /XObject << /G 4 0 R >> >> /Contents 5 0 R >>');
  objek(`<< /Type /XObject /Subtype /Image /Width ${kanvas.width} /Height ${kanvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, '\nendstream');
  objek(`<< /Length ${isi.length} >>\nstream\n${isi}\nendstream`);
  const xref = panjang;
  tambah(`xref\n0 6\n0000000000 65535 f \n${posisi.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(bagian, { type: 'application/pdf' }));
  a.download = nama;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
