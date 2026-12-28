'use client';
import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

export default function Scanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const callback = useRef(onCode);
  callback.current = onCode;
  const [on, setOn] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!on) return;
    let stream: MediaStream | undefined,
      timer: number | undefined,
      stopped = false,
      putaran = 0,
      last = '',
      lastAt = 0;
    const canvas = document.createElement('canvas');
    const Bawaan = (window as any).BarcodeDetector;
    const detektor = Bawaan ? new Bawaan({ formats: ['qr_code'] }) : null;
    const tick = async () => {
      const v = video.current;
      if (v && v.videoWidth) {
        let found = '';
        try {
          found = (await detektor?.detect(v))?.[0]?.rawValue || '';
        } catch {}
        if (!found) {
          const lebar = Math.min([1280, 900, 640, 480][putaran++ % 4], v.videoWidth);
          canvas.width = lebar;
          canvas.height = Math.round((v.videoHeight * lebar) / v.videoWidth);
          const g = canvas.getContext('2d', { willReadFrequently: true })!;
          g.drawImage(v, 0, 0, canvas.width, canvas.height);
          const img = g.getImageData(0, 0, canvas.width, canvas.height);
          found = jsQR(img.data, img.width, img.height)?.data || '';
        }
        if (found && !stopped) {
          if (found !== last || Date.now() - lastAt > 4000) callback.current(found);
          last = found;
          lastAt = Date.now();
        }
      }
      if (!stopped) timer = window.setTimeout(tick, 120);
    };
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        video.current!.srcObject = s;
        await video.current!.play();
        tick();
      } catch {
        setError('Kamera tidak bisa dibuka. Izinkan akses kamera (harus HTTPS atau localhost), atau pakai kode tiket.');
        setOn(false);
      }
    })();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [on]);

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setError('');
          setOn(!on);
        }}
      >
        {on ? 'Matikan kamera' : 'Scan QR dengan kamera'}
      </button>
      {on && <video ref={video} className="camera" muted playsInline />}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
