import '../app/konfirmasi.css';

export function konfirmasi(pesan: string) {
  return new Promise<boolean>((selesai) => {
    const kotak = document.createElement('dialog');
    kotak.className = 'konfirmasi';
    kotak.innerHTML = '<form method="dialog"><img src="/logo.png" alt="" /><p></p><div><button value="tidak">Batal</button><button value="ya">Ya, lanjut</button></div></form>';
    kotak.querySelector('p')!.textContent = pesan;
    kotak.addEventListener('close', () => {
      selesai(kotak.returnValue === 'ya');
      kotak.remove();
    });
    document.body.append(kotak);
    kotak.showModal();
  });
}
