'use client';
import { useState } from 'react';

export default function KotakKode() {
  const [angka, setAngka] = useState(['', '', '', '', '', '']);
  const pindah = (el: HTMLInputElement, i: number) => (el.parentElement!.children[i] as HTMLInputElement | undefined)?.focus();
  const isi = (el: HTMLInputElement, i: number) => {
    const baru = el.value.replace(/\D/g, '');
    const hasil = [...angka];
    if (!baru) hasil[i] = '';
    else baru.slice(0, 6 - i).split('').forEach((n, j) => (hasil[i + j] = n));
    setAngka(hasil);
    if (baru) pindah(el, Math.min(5, i + baru.length));
  };
  return (
    <div className="kotak-kode">
      {angka.map((n, i) => (
        <input
          key={i}
          value={n}
          inputMode="numeric"
          autoComplete={i ? 'off' : 'one-time-code'}
          aria-label={`Angka ke-${i + 1}`}
          placeholder=""
          autoFocus={!i}
          required
          onFocus={(e) => e.target.select()}
          onChange={(e) => isi(e.target, i)}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !n && i) pindah(e.currentTarget, i - 1);
          }}
        />
      ))}
      <input type="hidden" name="code" value={angka.join('')} />
    </div>
  );
}
