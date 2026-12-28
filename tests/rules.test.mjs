import test from 'node:test';
import assert from 'node:assert/strict';
import { register, review, attend, finance, closedReason } from '../server/rules.mjs';

const now = new Date('2027-01-01T03:00:00Z');
const setup = (price = 0) => ({ regs: [], ledger: [], events: [{ id: 'e', status: 'open', date: '2027-01-10', deadline: '2027-01-07', quota: 1, price }] });
const join = (s, user, proof) => register(s, { eventId: 'e', userId: user, id: 'r-' + user, code: 'SP-' + user.toUpperCase(), proof }, now);

test('gratis langsung terkonfirmasi dan kuota menutup pendaftaran', () => {
  const s = setup();
  assert.equal(join(s, 'a').status, 'confirmed');
  assert.throws(() => join(s, 'b'), /Kuota penuh/);
});
test('berbayar pending memakan kuota, ditolak membuka slot', () => {
  const s = setup(50000);
  assert.throws(() => join(s, 'a'), /bukti/);
  assert.equal(join(s, 'a', 'x').status, 'pending');
  assert.throws(() => join(s, 'b', 'x'), /Kuota penuh/);
  review(s, 'r-a', false, now);
  assert.equal(join(s, 'b', 'x').status, 'pending');
});
test('lewat batas daftar ditutup', () => {
  const s = setup();
  assert.equal(closedReason(s, s.events[0], new Date('2027-01-08T03:00:00Z')), 'Pendaftaran ditutup');
});
test('absen hanya setelah verifikasi dan sekali saja', () => {
  const s = setup(50000);
  join(s, 'a', 'x');
  assert.throws(() => attend(s, 'e', 'SP-A'), /diverifikasi/);
  review(s, 'r-a', true, now);
  attend(s, 'e', ' sp-a ', now);
  assert.throws(() => attend(s, 'e', 'SP-A'), /sudah dipakai/);
});
test('profit memisahkan subsidi', () => {
  const s = setup(500000);
  join(s, 'a', 'x');
  review(s, 'r-a', true, now);
  s.ledger.push({ type: 'subsidy', amount: 300000, date: '2027-01-02' }, { type: 'expense', amount: 700000, date: '2027-01-02' });
  const { total } = finance(s);
  assert.equal(total.net, -200000);
  assert.equal(total.balance, 100000);
});
