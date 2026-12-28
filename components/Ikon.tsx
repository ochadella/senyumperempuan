const jalur = {
  wa: 'M12 3a9 9 0 0 0-7.800 13.500L3 21l4.600-1.200A9 9 0 1 0 12 3zM8.800 7.800c.3 0 .6 0 .8.6l.8 1.900c.1.3-.4 1-.7 1.200.9 1.800 2.200 3 4 3.700.3-.3.8-1.100 1.100-1.100l2 1c.2.9-.8 2-1.900 2.100-3.200.3-7.600-4-7.500-6.900 0-1.200.8-2.500 1.400-2.500z',
  surel: 'M3 6h18v12H3zM3 7l9 7 9-7',
  ig: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.500 6.500h.01',
};

export default function Ikon({ nama }: { nama: keyof typeof jalur }) {
  return (
    <svg className="ikon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={jalur[nama]} />
    </svg>
  );
}
