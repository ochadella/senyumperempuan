// Aturan bisnis murni (tanpa I/O) supaya mudah diuji.
export class AppError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
export const fail = (m, s) => { throw new AppError(m, s); };

export const today = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);

export function addDays(date, n) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Status yang memakan kuota: menunggu verifikasi dan yang sudah diterima.
export const taken = (state, eventId, grup) =>
  state.regs.filter((r) => r.eventId === eventId && r.status !== 'rejected' && (!grup || r.grup === grup)).reduce((n, r) => n + (r.kursi || 1), 0);

export function terimaDonasi(state, regId, terima, now = new Date()) {
  const reg = state.regs.find((r) => r.id === regId && r.donasiMenunggu) || fail('Donasi tidak ditemukan', 404);
  if (terima) Object.assign(reg, { amount: reg.donasiMenunggu, donasi: reg.donasiMenunggu, verifiedAt: now.toISOString() });
  reg.donasiMenunggu = 0;
}

export function closedReason(state, event, now = new Date()) {
  if (event.status === 'soon') return 'Segera hadir';
  if (event.status === 'canceled') return 'Dibatalkan';
  if (event.status !== 'open') return 'Pendaftaran ditutup';
  if (today(now) > (event.deadline || event.date)) return 'Pendaftaran ditutup';
  if (event.quota && taken(state, event.id) >= event.quota) return 'Kuota penuh';
  return '';
}

export function register(state, { eventId, userId, proof, id, code, paket, grup, donasi = 0 }, now = new Date()) {
  const event = state.events.find((e) => e.id === eventId) || fail('Event tidak ditemukan', 404);
  const old = state.regs.find((r) => r.eventId === eventId && r.userId === userId);
  if (old && old.status !== 'rejected') fail('Kamu sudah terdaftar di event ini');
  const reason = closedReason(state, event, now);
  if (reason) fail(reason);
  const pilihan = event.paket?.length ? event.paket.find((p) => p.nama === paket) || fail('Pilih paket tiket dulu') : null;
  const kelompok = event.grup?.length ? event.grup.find((g) => g.nama === grup) || fail('Pilih asal peserta dulu') : null;
  const kursi = /bundl/i.test(pilihan?.nama || '') ? 2 : 1;
  if (event.quota && taken(state, eventId) + kursi > event.quota) fail('Sisa kursi tidak cukup untuk paket ini');
  if (kelompok && taken(state, eventId, kelompok.nama) + kursi > kelompok.kuota) fail('Kuota ' + kelompok.nama + ' sudah penuh');
  const harga = pilihan ? pilihan.harga : event.price;
  if (harga + donasi > 0 && !proof) fail('Upload bukti transfer dulu');
  const reg = {
    id: old?.id || id, code: old?.code || code, eventId, userId,
    status: harga > 0 ? 'pending' : 'confirmed',
    paket: pilihan?.nama || '', grup: kelompok?.nama || '', kursi, amount: harga > 0 ? harga + donasi : 0, donasi: harga > 0 ? donasi : 0, donasiMenunggu: harga > 0 ? 0 : donasi, proof: proof || '', createdAt: now.toISOString(),
    verifiedAt: '', attendedAt: '', rating: 0, feedback: '',
  };
  if (old) Object.assign(old, reg); else state.regs.push(reg);
  return reg;
}

export function review(state, regId, approve, now = new Date()) {
  const reg = state.regs.find((r) => r.id === regId) || fail('Pendaftaran tidak ditemukan', 404);
  if (reg.status !== 'pending') fail('Pendaftaran ini sudah diproses');
  reg.status = approve ? 'confirmed' : 'rejected';
  reg.verifiedAt = now.toISOString();
  return reg;
}

export function attend(state, eventId, code, now = new Date()) {
  const clean = String(code || '').trim().toUpperCase();
  const reg = state.regs.find((r) => r.code === clean) || fail('Kode tiket tidak ditemukan', 404);
  if (reg.eventId !== eventId) fail('Tiket ini untuk event lain');
  if (reg.status !== 'confirmed') fail('Pembayaran belum diverifikasi');
  if (reg.attendedAt) fail('Tiket ini sudah dipakai absen');
  reg.attendedAt = now.toISOString();
  return reg;
}

// Pemasukan tiket = pembayaran yang sudah di-ACC (hadir atau tidak).
export function finance(state) {
  const rows = [
    ...state.regs.filter((r) => r.status === 'confirmed' && r.amount > 0)
      .flatMap((r) => {
        const date = today(new Date(r.verifiedAt)), d = r.donasi || 0;
        return [{ eventId: r.eventId, type: 'ticket', amount: r.amount - d, date }, { eventId: r.eventId, type: 'income', amount: d, date }].filter((x) => x.amount);
      }),
    ...(state.donasiKampanye || []).filter((d) => d.status === 'masuk').map((d) => ({ eventId: '', type: 'income', amount: d.jumlah, date: today(new Date(d.verifiedAt)) })),
    ...state.ledger,
  ];
  const sum = (list) => {
    const t = { ticket: 0, income: 0, subsidy: 0, expense: 0 };
    for (const r of list) t[r.type] += r.amount;
    const net = t.ticket + t.income - t.expense;
    return { ...t, net, balance: net + t.subsidy };
  };
  const group = (key) => [...new Set(rows.map(key))].sort().map((k) => ({ key: k, ...sum(rows.filter((r) => key(r) === k)) }));
  return { total: sum(rows), byEvent: group((r) => r.eventId || ''), byMonth: group((r) => r.date.slice(0, 7)) };
}
