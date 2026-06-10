import { useEffect, useRef } from 'react';

export default function BgCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    let W = 0, H = 0;
    let animId: number;

    type Orb = { x: number; y: number; r: number; dx: number; dy: number; color: string };
    let orbs: Orb[] = [];

    function resize() {
      W = c!.width = window.innerWidth;
      H = c!.height = window.innerHeight;
      orbs = [
        { x: W * 0.15, y: H * 0.2, r: 350, dx: 0.18, dy: 0.12, color: 'rgba(79,142,247,.22)' },
        { x: W * 0.8, y: H * 0.7, r: 300, dx: -0.14, dy: 0.16, color: 'rgba(167,139,250,.18)' },
        { x: W * 0.5, y: H * 0.5, r: 250, dx: 0.1, dy: -0.1, color: 'rgba(52,211,153,.1)' },
      ];
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      orbs.forEach(o => {
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        g.addColorStop(0, o.color);
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        o.x += o.dx; o.y += o.dy;
        if (o.x < -o.r || o.x > W + o.r) o.dx *= -1;
        if (o.y < -o.r || o.y > H + o.r) o.dy *= -1;
      });
      animId = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      style={{
        position: 'fixed', inset: 0, zIndex: 0,
        pointerEvents: 'none', opacity: 0.5,
        width: '100%', height: '100%',
      }}
    />
  );
}
