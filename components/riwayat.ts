import { useEffect, useState } from 'react';

export function useRiwayat(kunci: string, awal: string) {
  const [nilai, setNilai] = useState<string>(() =>
    typeof window === 'undefined' ? awal : window.history.state?.[kunci] || awal,
  );
  useEffect(() => {
    const balik = (e: PopStateEvent) => setNilai(e.state?.[kunci] || awal);
    window.addEventListener('popstate', balik);
    return () => window.removeEventListener('popstate', balik);
  }, [kunci, awal]);
  const pindah = (baru: string, ganti = false) => {
    setNilai(baru);
    const lama = window.history.state || {};
    if (lama[kunci] === baru) return;
    const isi = { ...lama, [kunci]: baru };
    if (ganti) window.history.replaceState(isi, '');
    else window.history.pushState(isi, '');
  };
  return [nilai, pindah] as const;
}
