import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { COUPLE_CONFIG } from '../config/couple';
import type { AuthorId, LoveNote } from '../types/note';

interface LoveJarProps {
  notes: LoveNote[];
  isUncorked: boolean;
  stirTick: number;
  risingOrbAuthor: AuthorId | null;
  risingOrbNoteId: string | null;
  droppingOrbAuthor: AuthorId | null;
  onJarClick: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface FireflyParticle {
  id: string;
  author: AuthorId;
  isFavorite: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  glowRadius: number;
  phase: number;
  speed: number;
  targetX: number;
  targetY: number;
}

const LOGICAL_WIDTH = 300;
const LOGICAL_HEIGHT = 340;
const HEART_CENTER_X = 150;
const HEART_CENTER_Y = 178;

function sampleCubicBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  steps: number,
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x =
      mt * mt * mt * p0.x +
      3 * mt * mt * t * p1.x +
      3 * mt * t * t * p2.x +
      t * t * t * p3.x;
    const y =
      mt * mt * mt * p0.y +
      3 * mt * mt * t * p1.y +
      3 * mt * t * t * p2.y +
      t * t * t * p3.y;
    pts.push({ x, y });
  }
  return pts;
}

/**
 * Kalp şeklindeki cam kavanozun iç boşluk sınırı (SVG iç konturuyla birebir eşleşir).
 */
const HEART_INNER_POLY: Point[] = [
  ...sampleCubicBezier(
    { x: 128, y: 84 },
    { x: 105, y: 56 },
    { x: 52, y: 55 },
    { x: 37, y: 105 },
    22,
  ),
  ...sampleCubicBezier(
    { x: 37, y: 105 },
    { x: 22, y: 155 },
    { x: 58, y: 214 },
    { x: 150, y: 294 },
    24,
  ),
  ...sampleCubicBezier(
    { x: 150, y: 294 },
    { x: 242, y: 214 },
    { x: 278, y: 155 },
    { x: 263, y: 105 },
    24,
  ),
  ...sampleCubicBezier(
    { x: 263, y: 105 },
    { x: 248, y: 55 },
    { x: 195, y: 56 },
    { x: 172, y: 84 },
    22,
  ),
];

function isPointInsidePolygon(x: number, y: number, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function getClosestBoundaryInfo(
  x: number,
  y: number,
  poly: Point[],
): { dist: number; closestX: number; closestY: number; nx: number; ny: number } {
  let minDistSq = Infinity;
  let bestX = HEART_CENTER_X;
  let bestY = HEART_CENTER_Y;

  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[j];
    const b = poly[i];
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const lenSq = abx * abx + aby * aby || 1;
    const t = Math.max(0, Math.min(1, ((x - a.x) * abx + (y - a.y) * aby) / lenSq));
    const px = a.x + t * abx;
    const py = a.y + t * aby;
    const dx = x - px;
    const dy = y - py;
    const dSq = dx * dx + dy * dy;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      bestX = px;
      bestY = py;
    }
  }

  const dist = Math.sqrt(minDistSq);
  const toCenterX = HEART_CENTER_X - bestX;
  const toCenterY = HEART_CENTER_Y - bestY;
  const len = Math.hypot(toCenterX, toCenterY) || 1;

  return {
    dist,
    closestX: bestX,
    closestY: bestY,
    nx: toCenterX / len,
    ny: toCenterY / len,
  };
}

function createHeartSeedPoint(index: number, total: number): Point {
  // Kalbin iki lobuna ve gövdesine dengeli dağıtılmış sabit tohum noktaları
  const anchors: Point[] = [
    { x: 86, y: 110 },
    { x: 214, y: 110 },
    { x: 66, y: 142 },
    { x: 234, y: 142 },
    { x: 115, y: 138 },
    { x: 185, y: 138 },
    { x: 150, y: 162 },
    { x: 96, y: 184 },
    { x: 204, y: 184 },
    { x: 126, y: 214 },
    { x: 174, y: 214 },
    { x: 150, y: 244 },
    { x: 82, y: 158 },
    { x: 218, y: 158 },
    { x: 150, y: 124 },
    { x: 150, y: 196 },
  ];

  if (index < anchors.length) {
    return anchors[index];
  }

  const angle = ((index * 137.5) % 360) * (Math.PI / 180);
  const ring = 0.25 + ((index / Math.max(1, total)) % 0.55);
  const candidate = {
    x: HEART_CENTER_X + Math.cos(angle) * 65 * ring,
    y: HEART_CENTER_Y + Math.sin(angle) * 58 * ring,
  };
  return isPointInsidePolygon(candidate.x, candidate.y, HEART_INNER_POLY)
    ? candidate
    : { x: HEART_CENTER_X, y: HEART_CENTER_Y };
}

function createParticleFromNote(note: LoveNote, index: number, total: number): FireflyParticle {
  const seed = createHeartSeedPoint(index, total);
  return {
    id: note.id,
    author: note.author,
    isFavorite: Boolean(note.isFavorite),
    x: seed.x,
    y: seed.y,
    vx: (((index * 19) % 11) - 5) * 0.045,
    vy: (((index * 23) % 11) - 5) * 0.04,
    radius: note.isFavorite ? 4.4 : 3.6 + (index % 3) * 0.35,
    glowRadius: note.isFavorite ? 27 : 21 + (index % 3) * 2.5,
    phase: index * 1.37,
    speed: 0.016 + (index % 5) * 0.004,
    targetX: seed.x,
    targetY: seed.y,
  };
}

const HEART_CLIP_PATH_STR =
  'M 128 84 C 105 56, 52 55, 37 105 C 22 155, 58 214, 150 294 C 242 214, 278 155, 263 105 C 248 55, 195 56, 172 84 Z';

export const LoveJar: React.FC<LoveJarProps> = ({
  notes,
  isUncorked,
  stirTick,
  risingOrbAuthor,
  risingOrbNoteId,
  droppingOrbAuthor,
  onJarClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<FireflyParticle[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: HEART_CENTER_X,
    y: HEART_CENTER_Y,
    active: false,
  });
  const risingIdRef = useRef<string | null>(risingOrbNoteId);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    risingIdRef.current = risingOrbNoteId;
  }, [risingOrbNoteId]);

  useEffect(() => {
    const existingMap = new Map(particlesRef.current.map((p) => [p.id, p]));
    particlesRef.current = notes.map((note, idx) => {
      const existing = existingMap.get(note.id);
      if (existing) {
        existing.isFavorite = Boolean(note.isFavorite);
        existing.author = note.author;
        existing.radius = note.isFavorite ? 4.4 : Math.min(existing.radius, 4.2);
        existing.glowRadius = note.isFavorite ? 27 : 22;
        return existing;
      }
      const created = createParticleFromNote(note, idx, notes.length);
      if (!note.isInitial) {
        created.x = HEART_CENTER_X + (Math.random() - 0.5) * 20;
        created.y = 96;
        created.vy = 0.72;
      }
      return created;
    });
  }, [notes]);

  useEffect(() => {
    if (stirTick === 0 || prefersReducedMotion) return;
    particlesRef.current.forEach((p, idx) => {
      const dx = p.x - HEART_CENTER_X;
      const dy = p.y - HEART_CENTER_Y;
      const dist = Math.max(16, Math.hypot(dx, dy));
      const tangentX = -dy / dist;
      const tangentY = dx / dist;
      const impulse = 1.2 + (idx % 4) * 0.22;
      p.vx += tangentX * impulse + (Math.random() - 0.5) * 0.75;
      p.vy += tangentY * impulse - 0.45;
    });
  }, [stirTick, prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const heartClipPath = typeof Path2D !== 'undefined' ? new Path2D(HEART_CLIP_PATH_STR) : null;
    let animationFrameId = 0;
    let time = 0;

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(LOGICAL_WIDTH * dpr);
      const targetH = Math.round(LOGICAL_HEIGHT * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      const particles = particlesRef.current;
      time += prefersReducedMotion ? 0.008 : 0.016;

      if (!prefersReducedMotion) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.phase += p.speed;

          p.vx += Math.cos(p.phase * 1.15 + i) * 0.012 + (p.targetX - p.x) * 0.00042;
          p.vy += Math.sin(p.phase * 0.92 + i * 0.7) * 0.011 + (p.targetY - p.y) * 0.00042;

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = q.x - p.x;
            const dy = q.y - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.1 && distSq < 680) {
              const dist = Math.sqrt(distSq);
              const push = ((26 - dist) / 26) * 0.028;
              const nx = dx / dist;
              const ny = dy / dist;
              p.vx -= nx * push;
              p.vy -= ny * push;
              q.vx += nx * push;
              q.vy += ny * push;
            }
          }

          if (pointerRef.current.active) {
            const dx = p.x - pointerRef.current.x;
            const dy = p.y - pointerRef.current.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 6 && dist < 72) {
              const swirl = ((72 - dist) / 72) * 0.045;
              p.vx += (-dy / dist) * swirl;
              p.vy += (dx / dist) * swirl;
            }
          }

          p.vx *= 0.976;
          p.vy *= 0.976;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 1.85) {
            p.vx = (p.vx / speed) * 1.85;
            p.vy = (p.vy / speed) * 1.85;
          }

          p.x += p.vx;
          p.y += p.vy;

          // Kalp iç duvarı çarpışma kontrolü
          const inside = isPointInsidePolygon(p.x, p.y, HEART_INNER_POLY);
          const margin = p.radius + 4;
          const boundary = getClosestBoundaryInfo(p.x, p.y, HEART_INNER_POLY);

          if (!inside || boundary.dist < margin) {
            p.x = boundary.closestX + boundary.nx * (margin + 1);
            p.y = boundary.closestY + boundary.ny * (margin + 1);
            const dot = p.vx * boundary.nx + p.vy * boundary.ny;
            if (dot < 0) {
              p.vx -= 1.65 * dot * boundary.nx;
              p.vy -= 1.65 * dot * boundary.ny;
            }
            p.vx += boundary.nx * 0.08;
            p.vy += boundary.ny * 0.08;
          }
        }
      }

      ctx.save();
      if (heartClipPath) {
        ctx.clip(heartClipPath);
      }
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (risingIdRef.current && p.id === risingIdRef.current) continue;

        const breath = prefersReducedMotion
          ? 0.88
          : 0.72 + 0.28 * Math.sin(time * 1.8 + p.phase * 1.4);
        const palette = COUPLE_CONFIG.authors[p.author];
        const rgbBase = p.author === 'isil' ? '232, 184, 109' : '137, 168, 194';
        const rgbCore = p.author === 'isil' ? '255, 229, 178' : '206, 226, 244';

        const haloR = p.glowRadius * (0.94 + breath * 0.22);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, haloR);
        gradient.addColorStop(0, `rgba(${rgbCore}, ${0.95 * breath})`);
        gradient.addColorStop(0.26, `rgba(${rgbBase}, ${0.52 * breath})`);
        gradient.addColorStop(0.65, `rgba(${rgbBase}, ${0.14 * breath})`);
        gradient.addColorStop(1, `rgba(${rgbBase}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.orbGlow;
        ctx.globalAlpha = 0.8 + 0.2 * breath;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (0.88 + breath * 0.16), 0, Math.PI * 2);
        ctx.fill();

        if (p.isFavorite) {
          ctx.strokeStyle = `rgba(${rgbCore}, ${0.34 * breath})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + 3.8 + breath * 1.3, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      animationFrameId = window.requestAnimationFrame(renderFrame);
    };

    animationFrameId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [prefersReducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setIsHovered(false);
  };

  const risingOrbColors = risingOrbAuthor ? COUPLE_CONFIG.authors[risingOrbAuthor] : null;
  const droppingOrbColors = droppingOrbAuthor ? COUPLE_CONFIG.authors[droppingOrbAuthor] : null;

  return (
    <div className="relative flex shrink-0 items-center justify-center">
      {/* Kalp kavanoz altı sıcak masa yansıması */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 left-1/2 h-8 w-[64%] -translate-x-1/2 rounded-full blur-xl transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(114,54,70,0.34) 0%, rgba(232,184,109,0.22) 55%, transparent 80%)',
          opacity: isHovered ? 0.95 : 0.74,
        }}
      />

      <motion.button
        type="button"
        onClick={onJarClick}
        onPointerEnter={() => setIsHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label="Kalp kavanozdan bir ışık notu çek"
        animate={
          stirTick > 0 && !prefersReducedMotion
            ? {
                rotate: [0, -3.2, 2.8, -1.8, 0.9, 0],
                transition: { duration: 0.72, ease: 'easeInOut' },
              }
            : { rotate: 0 }
        }
        whileHover={prefersReducedMotion ? undefined : { scale: 1.018 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.982 }}
        className="group relative block w-[min(48vw,208px)] aspect-[300/340] cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B1D22]/45 focus-visible:ring-offset-4 focus-visible:ring-offset-[#D9B6BE] sm:w-[min(36vw,295px)] md:w-[min(35vw,335px)] lg:w-[min(42dvh,390px)]"
        style={{ transformOrigin: '50% 82%' }}
      >
        {/* Kalp kavanoz arka cam dolgu katmanı (ışık kürelerinin parlaması için derin dumanlı gül tonu) */}
        <svg
          viewBox="0 0 300 340"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <radialGradient id="heartCavityBack" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#3C222D" stopOpacity="0.62" />
              <stop offset="68%" stopColor="#28151E" stopOpacity="0.76" />
              <stop offset="100%" stopColor="#1B0E14" stopOpacity="0.86" />
            </radialGradient>
          </defs>
          <ellipse cx="150" cy="316" rx="64" ry="8.5" fill="#5D303F" fillOpacity="0.34" />
          <path
            d="M 122 64
               L 122 76
               C 102 44, 42 42, 24 102
               C 6 162, 46 226, 144 308
               Q 150 314 156 308
               C 254 226, 294 162, 276 102
               C 258 42, 198 44, 178 76
               L 178 64
               Z"
            fill="url(#heartCavityBack)"
          />
        </svg>

        {/* Kalp kavanoz içindeki ateş böceği Canvas katmanı */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />

        {/* Çekilen ışık küresi (kalp boynundan yukarı süzülüş) */}
        {risingOrbColors && (
          <motion.div
            aria-hidden="true"
            initial={
              prefersReducedMotion
                ? { opacity: 0.3, scale: 0.9 }
                : { y: 105, scale: 0.5, opacity: 0.25 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, scale: 1.15 }
                : { y: -36, scale: [0.65, 1.35, 1.85], opacity: [0.65, 1, 0.95] }
            }
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 top-[12%] z-30 h-6 w-6 -translate-x-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle, #FFF9ED 0%, ${risingOrbColors.orbGlow} 32%, ${risingOrbColors.orbColor} 65%, transparent 100%)`,
              boxShadow: `0 0 28px 10px ${risingOrbColors.orbColor}99`,
            }}
          />
        )}

        {/* Yeni bırakılan ışık küresi (kalp kavanozun içine iniş) */}
        {droppingOrbColors && (
          <motion.div
            aria-hidden="true"
            initial={
              prefersReducedMotion
                ? { opacity: 0.9, scale: 1 }
                : { y: -42, scale: 1.5, opacity: 0.95 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 0, scale: 0.8 }
                : { y: 125, scale: [1.5, 0.9, 0.55], opacity: [0.95, 1, 0] }
            }
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.72, ease: [0.33, 1, 0.68, 1] }}
            className="pointer-events-none absolute left-1/2 top-[12%] z-30 h-6 w-6 -translate-x-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle, #FFF9ED 0%, ${droppingOrbColors.orbGlow} 35%, ${droppingOrbColors.orbColor} 68%, transparent 100%)`,
              boxShadow: `0 0 24px 8px ${droppingOrbColors.orbColor}90`,
            }}
          />
        )}

        {/* Kalp şeklinde cam kavanoz ön cam yansımaları ve mantar tıpa SVG */}
        <svg
          viewBox="0 0 300 340"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none relative z-20 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id="heartGlassOutline" x1="28" y1="54" x2="274" y2="306" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF6F8" stopOpacity="0.65" />
              <stop offset="40%" stopColor="#F5D69E" stopOpacity="0.32" />
              <stop offset="75%" stopColor="#B8D0E3" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#FFF6F8" stopOpacity="0.58" />
            </linearGradient>

            <linearGradient id="heartLeftLobeHighlight" x1="42" y1="62" x2="90" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="heartRightRim" x1="264" y1="90" x2="200" y2="275" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5D69E" stopOpacity="0.36" />
              <stop offset="60%" stopColor="#FFF6F8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#F5D69E" stopOpacity="0.28" />
            </linearGradient>

            <linearGradient id="heartCorkGrad" x1="118" y1="16" x2="182" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#AE835E" />
              <stop offset="50%" stopColor="#8B6343" />
              <stop offset="100%" stopColor="#68472D" />
            </linearGradient>
          </defs>

          {/* Kalp cam dış kontur */}
          <path
            d="M 122 64
               L 122 76
               C 102 44, 42 42, 24 102
               C 6 162, 46 226, 144 308
               Q 150 314 156 308
               C 254 226, 294 162, 276 102
               C 258 42, 198 44, 178 76
               L 178 64"
            stroke="url(#heartGlassOutline)"
            strokeWidth="1.8"
          />

          {/* Cam iç kalınlık konturu */}
          <path
            d="M 127 82
               C 104 54, 51 54, 36 105
               C 21 155, 57 214, 150 296
               C 243 214, 279 155, 264 105
               C 249 54, 196 54, 173 82"
            stroke="#FFF6F8"
            strokeOpacity="0.14"
            strokeWidth="1"
          />

          {/* Sol kalp lobu parlak cam hilal yansıması */}
          <path
            d="M 88 64 C 60 66, 40 84, 34 114 C 28 144, 40 176, 62 204 C 48 175, 42 146, 47 116 C 53 89, 68 72, 92 67 Z"
            fill="url(#heartLeftLobeHighlight)"
          />
          <path
            d="M 55 126 C 54 148, 61 171, 74 192"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Sağ kalp lobu küçük cam parıltısı */}
          <path
            d="M 216 68 C 234 72, 248 82, 255 98"
            stroke="#FFF6F8"
            strokeOpacity="0.34"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Sağ alt kenar sıcak gül-altın kenar yansıması */}
          <path
            d="M 267 114 C 272 152, 250 202, 176 276"
            stroke="url(#heartRightRim)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Kalp boyun cam ağız halkası */}
          <ellipse
            cx="150"
            cy="64"
            rx="33"
            ry="7"
            fill="#2B1620"
            fillOpacity="0.55"
            stroke="#FFF6F8"
            strokeOpacity="0.45"
            strokeWidth="1.3"
          />

          {/* Hareketli Mantar Tıpa */}
          <motion.g
            animate={
              isUncorked
                ? prefersReducedMotion
                  ? { y: -12, opacity: 0.9 }
                  : { y: -24, x: -3, rotate: -7 }
                : { y: 0, x: 0, rotate: 0 }
            }
            transition={{
              type: 'spring',
              stiffness: 170,
              damping: 18,
              mass: 0.9,
            }}
            style={{ originX: '150px', originY: '45px' }}
          >
            <path
              d="M 121 24
                 C 121 18, 179 18, 179 24
                 L 174 61
                 C 174 66, 126 66, 126 61
                 Z"
              fill="url(#heartCorkGrad)"
              stroke="#4D321F"
              strokeOpacity="0.7"
              strokeWidth="1"
            />
            <ellipse
              cx="150"
              cy="24"
              rx="29"
              ry="6"
              fill="#BD926C"
              stroke="#5A3C26"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
            <path
              d="M 128 30 L 130 58"
              stroke="#EAD0B2"
              strokeOpacity="0.26"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <g fill="#3E2818" fillOpacity="0.36">
              <circle cx="136" cy="36" r="1.1" />
              <circle cx="144" cy="45" r="0.9" />
              <circle cx="157" cy="39" r="1.2" />
              <circle cx="165" cy="48" r="0.9" />
              <circle cx="150" cy="54" r="1.0" />
              <circle cx="139" cy="52" r="0.8" />
              <circle cx="161" cy="33" r="0.9" />
              <ellipse cx="152" cy="46" rx="1.4" ry="0.7" />
            </g>
          </motion.g>

          {/* Ön cam dudak parlaması */}
          <path
            d="M 117 64 C 117 69.5, 183 69.5, 183 64"
            stroke="#FFF6F8"
            strokeOpacity="0.62"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        {/* Üzerine gelindiğinde ince ipucu */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.2em] text-[#2B1D22]/65 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          Dokun ve bir ışık çek
        </span>
      </motion.button>
    </div>
  );
};
