export function hamburKelopak(x: number, y: number) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 22; i++) {
    const k = document.createElement('img');
    const ukuran = 18 + Math.random() * 30;
    const sudut = Math.random() * Math.PI * 2;
    const jarak = 80 + Math.random() * 190;
    const dx = Math.cos(sudut) * jarak;
    const dy = Math.sin(sudut) * jarak - 60;
    const putar = Math.random() * 720 - 360;
    k.src = '/aset/kelopak.webp';
    k.alt = '';
    k.className = 'kelopak-hambur';
    k.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${ukuran}px;pointer-events:none;z-index:999`;
    document.body.appendChild(k);
    k.animate(
      [
        { transform: 'translate(-50%, -50%) scale(.4)', opacity: 1 },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(${putar}deg) scale(1)`,
          opacity: 1,
          offset: 0.55,
        },
        { transform: `translate(${dx * 1.15}px, ${dy + 190}px) rotate(${putar * 1.5}deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)' },
    ).onfinish = () => k.remove();
  }
}
