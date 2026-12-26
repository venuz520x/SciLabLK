import { useEffect, useRef } from 'react';
import { EMPTY_READING } from './logic';

/** Magnified view of the meniscus, the way a student reads a real burette. */
export default function BuretteView({ reading }: { reading: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!;
    const W = c.width, H = c.height, pxPerMl = H / 3.2;
    const y = (v: number) => H / 2 + (v - reading) * pxPerMl;
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(200,240,250,.10)';
    g.fillRect(14, 0, W - 28, H);
    const empty = reading >= EMPTY_READING - 0.01;
    const top = y(reading);
    if (!empty) {
      g.fillStyle = 'rgba(110,200,255,.38)';
      g.beginPath();
      g.moveTo(14, top - 14);
      g.quadraticCurveTo(W / 2, top + 14, W - 14, top - 14);
      g.lineTo(W - 14, H); g.lineTo(14, H); g.fill();
      g.strokeStyle = '#bfeaff';
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(14, top - 14); g.quadraticCurveTo(W / 2, top + 14, W - 14, top - 14); g.stroke();
    }
    g.strokeStyle = g.fillStyle = '#f4fffd';
    g.font = '600 20px sans-serif';
    for (let i = Math.floor((reading - 2) * 10); i <= (reading + 2) * 10; i++) {
      const v = i / 10;
      if (v < 0 || v > 50) continue;
      const major = i % 10 === 0;
      g.lineWidth = major ? 2.5 : 1;
      g.beginPath(); g.moveTo(W - 14, y(v)); g.lineTo(W - (major ? 62 : i % 5 === 0 ? 50 : 38), y(v)); g.stroke();
      if (major) g.fillText(String(v), 24, y(v) + 7);
    }
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.fillRect(22, 0, 7, H);
    g.fillStyle = '#ffb14a';
    g.fillRect(0, H / 2, 10, 2);
  }, [reading]);
  return <canvas ref={ref} width={150} height={190} aria-label="බියුරෙට්ටු පාඨාංකයේ විශාලනය කළ දර්ශනය" />;
}
