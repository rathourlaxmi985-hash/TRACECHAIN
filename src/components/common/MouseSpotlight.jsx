import { useEffect, useState } from 'react';

export default function MouseSpotlight() {
  const [pos, setPos] = useState({ x: -300, y: -300 });

  useEffect(() => {
    let raf = null;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setPos({ x: e.clientX, y: e.clientY });
        raf = null;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
        background: `radial-gradient(520px circle at ${pos.x}px ${pos.y}px, rgba(0, 255, 163, 0.055), rgba(0, 209, 255, 0.025) 35%, transparent 70%)`,
      }}
    />
  );
}
