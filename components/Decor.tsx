'use client';

export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <img
          key={i}
          src="/aset/kelopak.webp"
          alt=""
          style={{
            left: `${(i * 37) % 100}%`,
            width: 16 + ((i * 13) % 20),
            opacity: 0.85,
            animationDuration: `${12 + ((i * 7) % 11)}s`,
            animationDelay: `-${(i * 5) % 19}s`,
            filter: i % 5 === 0 ? 'blur(2px)' : undefined,
          }}
        />
      ))}
    </div>
  );
}

export function Rose({ className = '' }: { className?: string }) {
  return <img className={`rose ${className}`} src="/aset/mawar.webp" alt="" />;
}
