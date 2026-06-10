import { useEffect, useRef } from 'react';

export default function BgCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    let W = 0, H = 0;
    let animId: number;
    let mouseX = 0, mouseY = 0;
    let lerpX = 0, lerpY = 0;

    type Orb = {
      bx: number; by: number;       // base position (fraction)
      x: number; y: number;         // current position
      r: number;
      dx: number; dy: number;
      color: string;
      depth: number;                // parallax depth multiplier (0.02–0.08)
    };
    let orbs: Orb[] = [];

    function resize() {
      W = c!.width = window.innerWidth;
      H = c!.height = window.innerHeight;
      orbs = [
        { bx: 0.15, by: 0.20, x: W * 0.15, y: H * 0.20, r: 380, dx:  0.18, dy:  0.10, color: 'rgba(79,142,247,.20)',  depth: 0.06 },
        { bx: 0.80, by: 0.70, x: W * 0.80, y: H * 0.70, r: 320, dx: -0.14, dy:  0.14, color: 'rgba(167,139,250,.16)', depth: 0.04 },
        { bx: 0.50, by: 0.45, x: W * 0.50, y: H * 0.45, r: 260, dx:  0.09, dy: -0.09, color: 'rgba(52,211,153,.09)',  depth: 0.02 },
        { bx: 0.30, by: 0.80, x: W * 0.30, y: H * 0.80, r: 200, dx:  0.12, dy: -0.07, color: 'rgba(251,191,36,.07)',  depth: 0.05 },
      ];
    }

    function draw() {
      /* smooth lerp toward mouse */
      lerpX += (mouseX - lerpX) * 0.04;
      lerpY += (mouseY - lerpY) * 0.04;
      const offsetX = (lerpX / W - 0.5) * W;
      const offsetY = (lerpY / H - 0.5) * H;

      ctx.clearRect(0, 0, W, H);
      orbs.forEach(o => {
        /* slow drift */
        o.x += o.dx; o.y += o.dy;
        if (o.x < -o.r || o.x > W + o.r) o.dx *= -1;
        if (o.y < -o.r || o.y > H + o.r) o.dy *= -1;

        /* parallax offset applied on top of drift */
        const px = o.x + offsetX * o.depth * 18;
        const py = o.y + offsetY * o.depth * 18;

        const g = ctx.createRadialGradient(px, py, 0, px, py, o.r);
        g.addColorStop(0, o.color);
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(px, py, o.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    }

    function onMouse(e: MouseEvent) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouse, { passive: true });
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouse);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      style={{
        position: 'fixed', inset: 0, zIndex: 0,
        pointerEvents: 'none', opacity: 0.55,
        width: '100%', height: '100%',
      }}
    />
  );
}
