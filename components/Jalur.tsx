export default function Jalur({ langkah }: { langkah: string[][] }) {
  return (
    <ol className="jalur">
      {langkah.map(([judul, isi], i) => (
        <li key={judul}>
          <span>{i + 1}</span>
          <b>{judul}</b>
          <small>{isi}</small>
        </li>
      ))}
    </ol>
  );
}
