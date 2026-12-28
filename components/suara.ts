export function suaraKertas() {
  const n = 1 + Math.floor(Math.random() * 3);
  new Audio(`/aset/kertas${n}.mp3`).play().catch(() => {});
}
