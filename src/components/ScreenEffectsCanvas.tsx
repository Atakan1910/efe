import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface ScreenEffectsCanvasProps {
  /** Kavanoz karıştırıldığında veya not çekilip/bırakıldığında ekran geneli ışık dalgası tetikler */
  burstTrigger: number;
}

interface AmbientOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  haloRadius: number;
  alpha: number;
  phase: number;
  phaseSpeed: number;
  depth: number;
  kind: 'bokeh' | 'firefly' | 'sparkle';
  colorRgb: string;
}

interface TransientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  rotation: number;
  vr: number;
  kind: 'spark' | 'heart' | 'glint';
  colorRgb: string;
}

interface LightRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  colorRgb: string;
}

const PALETTE_RGB = [
  '255, 244, 232', // Sıcak şampanya
  '245, 214, 158', // Işıl altını
  '184, 208, 227', // Efe ay ışığı mavisi
  '252, 226, 233', // Yumuşak gül ışıltısı
  '232, 184, 109', // Kehribar parıltı
];

const MAX_TRANSIENT = 180;

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  const inner = radius * 0.24;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const na = a + Math.PI / 4;
    if (i === 0) {
      ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
    } else {
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    ctx.lineTo(Math.cos(na) * inner, Math.sin(na) * inner);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniLightHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.9, -s * 0.25, -s * 0.5, -s * 0.95, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.5, -s * 0.95, s * 0.9, -s * 0.25, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const ScreenEffectsCanvas: React.FC<ScreenEffectsCanvasProps> = ({ burstTrigger }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const ambientRef = useRef<AmbientOrb[]>([]);
  const transientRef = useRef<TransientParticle[]>([]);
  const ripplesRef = useRef<LightRipple[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; lastSpawn: number }>({
    x: 0,
    y: 0,
    active: false,
    lastSpawn: 0,
  });

  const spawnBurst = (cx: number, cy: number, count: number, withRipple: boolean) => {
    if (prefersReducedMotion) return;

    if (withRipple) {
      ripplesRef.current.push({
        x: cx,
        y: cy,
        radius: 8,
        maxRadius: 115 + Math.random() * 45,
        alpha: 0.42,
        colorRgb: PALETTE_RGB[Math.floor(Math.random() * PALETTE_RGB.length)],
      });
      if (ripplesRef.current.length > 10) {
        ripplesRef.current.shift();
      }
    }

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 0.65 + Math.random() * 2.2;
      const kindRoll = Math.random();
      const kind: TransientParticle['kind'] =
        kindRoll < 0.24 ? 'heart' : kindRoll < 0.58 ? 'glint' : 'spark';

      transientRef.current.push({
        x: cx + (Math.random() - 0.5) * 14,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.35,
        size: kind === 'heart' ? 4.5 + Math.random() * 3.5 : 2.2 + Math.random() * 3.8,
        alpha: 0.85,
        decay: 0.011 + Math.random() * 0.011,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.05,
        kind,
        colorRgb: PALETTE_RGB[Math.floor(Math.random() * PALETTE_RGB.length)],
      });
    }

    if (transientRef.current.length > MAX_TRANSIENT) {
      transientRef.current.splice(0, transientRef.current.length - MAX_TRANSIENT);
    }
  };

  // Kavanoz aksiyonlarında merkezden tüm ekrana yayılan ışık patlaması
  useEffect(() => {
    if (burstTrigger === 0 || prefersReducedMotion) return;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    spawnBurst(cx, cy, 34, true);
  }, [burstTrigger, prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const initAmbient = () => {
      const count = width < 640 ? 36 : width < 1024 ? 52 : 68;
      const orbs: AmbientOrb[] = [];
      for (let i = 0; i < count; i++) {
        const roll = Math.random();
        const kind: AmbientOrb['kind'] =
          roll < 0.34 ? 'bokeh' : roll < 0.72 ? 'firefly' : 'sparkle';
        const depth = 0.25 + Math.random() * 0.75;
        orbs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35 * depth,
          vy: (-0.12 - Math.random() * 0.32) * depth,
          baseRadius:
            kind === 'bokeh'
              ? 14 + Math.random() * 28
              : kind === 'sparkle'
                ? 3.5 + Math.random() * 4.5
                : 1.8 + Math.random() * 2.4,
          haloRadius: kind === 'bokeh' ? 32 + Math.random() * 34 : 16 + Math.random() * 18,
          alpha: kind === 'bokeh' ? 0.08 + Math.random() * 0.12 : 0.35 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.012 + Math.random() * 0.02,
          depth,
          kind,
          colorRgb: PALETTE_RGB[i % PALETTE_RGB.length],
        });
      }
      ambientRef.current = orbs;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    initAmbient();

    const handleResize = () => {
      resize();
      if (ambientRef.current.length === 0) initAmbient();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;

      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - pointerRef.current.lastSpawn > 28) {
        pointerRef.current.lastSpawn = now;
        const kind: TransientParticle['kind'] = Math.random() < 0.25 ? 'glint' : 'spark';
        transientRef.current.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.7,
          vy: -0.35 - Math.random() * 0.65,
          size: kind === 'glint' ? 3.5 + Math.random() * 3.5 : 1.8 + Math.random() * 2.5,
          alpha: 0.75,
          decay: 0.018 + Math.random() * 0.012,
          rotation: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.06,
          kind,
          colorRgb: PALETTE_RGB[Math.floor(Math.random() * PALETTE_RGB.length)],
        });
        if (transientRef.current.length > MAX_TRANSIENT) {
          transientRef.current.shift();
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      spawnBurst(e.clientX, e.clientY, 12, true);
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let frameId = 0;
    let time = 0;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.016;

      // 1. Tüm ekranı dolduran bokeh, ateş böceği ve yıldız pırıltıları
      const orbs = ambientRef.current;
      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        if (!prefersReducedMotion) {
          orb.phase += orb.phaseSpeed;
          orb.x += orb.vx + Math.sin(time * 0.7 + orb.phase) * 0.16 * orb.depth;
          orb.y += orb.vy;

          // İmleç yaklaşınca hafifçe itilme / süzülme tepkisi
          if (pointerRef.current.active) {
            const dx = orb.x - pointerRef.current.x;
            const dy = orb.y - pointerRef.current.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 4 && dist < 130) {
              const force = ((130 - dist) / 130) * 0.14 * orb.depth;
              orb.x += (dx / dist) * force;
              orb.y += (dy / dist) * force;
            }
          }

          if (orb.y < -60) {
            orb.y = height + 60;
            orb.x = Math.random() * width;
          } else if (orb.y > height + 60) {
            orb.y = -60;
          }
          if (orb.x < -60) orb.x = width + 60;
          else if (orb.x > width + 60) orb.x = -60;
        }

        const pulse = prefersReducedMotion ? 0.85 : 0.62 + 0.38 * Math.sin(orb.phase);
        const alpha = orb.alpha * pulse;

        if (orb.kind === 'bokeh') {
          const grad = ctx.createRadialGradient(
            orb.x,
            orb.y,
            orb.baseRadius * 0.15,
            orb.x,
            orb.y,
            orb.baseRadius,
          );
          grad.addColorStop(0, `rgba(${orb.colorRgb}, ${alpha})`);
          grad.addColorStop(0.65, `rgba(${orb.colorRgb}, ${alpha * 0.45})`);
          grad.addColorStop(1, `rgba(${orb.colorRgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.baseRadius, 0, Math.PI * 2);
          ctx.fill();
        } else if (orb.kind === 'firefly') {
          const grad = ctx.createRadialGradient(orb.x, orb.y, 0.5, orb.x, orb.y, orb.haloRadius);
          grad.addColorStop(0, `rgba(${orb.colorRgb}, ${Math.min(1, alpha * 1.4)})`);
          grad.addColorStop(0.32, `rgba(${orb.colorRgb}, ${alpha * 0.45})`);
          grad.addColorStop(1, `rgba(${orb.colorRgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.haloRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 250, 242, ${Math.min(1, alpha * 1.3)})`;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.baseRadius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${orb.colorRgb}, ${alpha})`;
          drawFourPointSparkle(ctx, orb.x, orb.y, orb.baseRadius * (0.8 + pulse * 0.35), orb.phase * 0.4);
        }
      }

      // 2. Dokunma / tıklama ışık halkaları
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.08 + 1.1;
        rp.alpha *= 0.94;
        if (rp.alpha < 0.015 || rp.radius >= rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${rp.colorRgb}, ${rp.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. İmleç izi ve patlama parçacıkları
      const transients = transientRef.current;
      for (let i = transients.length - 1; i >= 0; i--) {
        const pt = transients[i];
        pt.vx *= 0.975;
        pt.vy = pt.vy * 0.975 - 0.012;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.rotation += pt.vr;
        pt.alpha -= pt.decay;

        if (pt.alpha <= 0.01) {
          transients.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(${pt.colorRgb}, ${pt.alpha})`;
        if (pt.kind === 'heart') {
          drawMiniLightHeart(ctx, pt.x, pt.y, pt.size, pt.rotation * 0.25);
        } else if (pt.kind === 'glint') {
          drawFourPointSparkle(ctx, pt.x, pt.y, pt.size, pt.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
};
