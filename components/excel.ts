import writeXlsxFile from 'write-excel-file/browser';

export type Lembar = { nama: string; judul: string[]; baris: (string | number)[][] };

export function eksporExcel(file: string, lembar: Lembar[]) {
  writeXlsxFile(
    lembar.map((l) => ({
      sheet: l.nama,
      columns: l.judul.map(() => ({ width: 22 })),
      data: [l.judul, ...l.baris].map((r, i) =>
        r.map((value) => (i ? { value } : { value, fontWeight: 'bold' as const, backgroundColor: '#fde8f0' }))
      ),
    }))
  ).toFile(file);
}
