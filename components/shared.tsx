'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export type Event = {
  kategori?: string;
  id: string;
  title: string;
  date: string;
  time: string;
  place: string;
  description: string;
  status: 'soon' | 'open' | 'closed' | 'canceled';
  quota: number;
  price: number;
  deadline: string;
  photo?: string;
  waLink?: string;
  docLink?: string;
  materialLink?: string;
  fotos?: string[];
  filled: number;
  maps?: string;
  donasi?: number;
  paket?: { nama: string; harga: number }[];
  grup?: { nama: string; kuota: number; isi: number }[];
  closed: string;
};
export type User = {
  id: string;
  role: 'admin' | 'peserta';
  name: string;
  email: string;
  address?: string;
  phone?: string;
};
export type Reg = {
  id: string;
  code: string;
  eventId: string;
  userId: string;
  status: 'pending' | 'confirmed' | 'rejected';
  amount: number;
  attendedAt: string;
  rating: number;
  feedback: string;
  anonymous?: boolean;
  buket?: { kunci: number; id: string; x: number; y: number; putar: number; besar: number }[];
  pita?: string;
  job?: string;
  paket?: string;
  grup?: string;
  pernah?: string;
  usia?: number;
  donasi?: number;
  donasiMenunggu?: number;
  source?: string;
  hasProof?: boolean;
  user?: User;
};
export type Sum = {
  key?: string;
  ticket: number;
  income: number;
  subsidy: number;
  expense: number;
  net: number;
  balance: number;
};
export type Data = {
  totalDonasi?: number;
  campaigns?: { id: string; judul: string; cerita: string; aktif: boolean; hasFoto: boolean; versi: string }[];
  donasiMasuk?: { id: string; campaignId: string; judul: string; nama: string; jumlah: number; status: 'menunggu' | 'masuk'; createdAt: string; verifiedAt: string }[];
  user: User | null;
  events: Event[];
  myRegs: Reg[];
  google: boolean;
  settings: { payInfo: string; hasQris: boolean };
  regs?: Reg[];
  testimoni?: { rating: number; feedback: string; name: string; event: string; pita: string; buket: NonNullable<Reg['buket']> }[];
  users?: (User & { createdAt?: string; diingatkan?: string })[];
  pesan?: string;
  reviews?: { eventId: string; rating: number; feedback: string; name: string }[];
  joins?: { id: string; name: string; phone: string; role: string; note: string; date: string }[];
  ledger?: { id: string; type: string; amount: number; eventId: string; note: string; date: string }[];
  finance?: { total: Sum; byEvent: Sum[]; byMonth: Sum[] };
  hitung?: Record<string, { judul: string; tanggal: string; htm: number; ss: number; implementasi: number }>;
};
export type Act = (path: string, body?: object) => Promise<any>;

export const rupiah = (n: number) => (n < 0 ? '−' : '') + 'Rp' + Math.abs(n).toLocaleString('id-ID');
export const tanggal = (d: string) =>
  new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
export const photoOf = (e: Event) =>
  e.photo ? `/api/img/${e.id}?v=${e.photo}` : `/foto/d${(e.title.length % 3) + 1}.jpg`;
export const statusLabel = { pending: 'Menunggu verifikasi', confirmed: 'Terkonfirmasi', rejected: 'Bukti ditolak' };
export const values = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;

// Kompres di browser supaya hemat penyimpanan.
export async function compress(file: File, max = 1400): Promise<string> {
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error('Pilih gambar JPG atau PNG');
  if (file.size > 8 * 1024 * 1024) throw new Error('Gambar terlalu besar (maksimal 8 MB sebelum dikompres)');
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}

export function Ticket({ reg, event, name }: { reg: Reg; event: Event; name: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(reg.code, { width: 240, margin: 1 }).then(setSrc);
  }, [reg.code]);
  return (
    <div className="ticket">
      <p className="eyebrow">Tiket Senyum Perempuan</p>
      <h3>{event.title}</h3>
      <p>
        {tanggal(event.date)} {event.time}
        <br />
        {event.place}
      </p>
      {src && <img src={src} alt={`QR tiket ${reg.code}`} width={240} height={240} />}
      <p>
        <b>{reg.code}</b>
        <br />
        {name}
      </p>
    </div>
  );
}

export const kategoriAcara = ['Kajian & Spiritual Growth', 'Wellness & Self-Care', 'Personal & Community Empowerment', 'Social Impact & Volunteering'];
const petunjuk = [/kajian|ngaji|fiqh|curhat|sharing|mentoring|journaling/i, /yoga|wellness|sehat|olahraga|nutrisi|beauty|mindful/i, /kelas|workshop|speaking|networking|merangkai|skill/i, /berbagi|sosial|volunteer|donasi|humanitrip|santunan/i];
export const kategoriDari = (e?: { title?: string; kategori?: string }) =>
  e?.kategori || kategoriAcara[petunjuk.findIndex((p) => p.test(e?.title || ''))] || 'Belum dikategorikan';
