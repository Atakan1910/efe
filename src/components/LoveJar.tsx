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
  targetYRatio: number;
}

const LOGICAL_WIDTH = 280;
const LOGICAL_HEIGHT = 370;

/**
 * Eczacı kavanozunun iç boşluk sınırlarını y eksenine göre hesaplar.
 * Parçacıklar cam duvarların dışına taşmadan omuz ve gövde kavisini takip eder.
 */
function getInteriorBounds(y: number): { left: number; right: number; top: number; bottom: number } {
  const top = 96;
  const bottom = 320;
  const center = LOGICAL_WIDTH / 2;

  let halfWidth = 81;
  if (y < 142) {
    const t = Math.max(0, Math.min(1, (y - top) / (142 - top)));
    const eased = 1 - Math.pow(1 - t, 2.1);
    halfWidth = 28 + eased * (81 - 28);
  } else if (y > 296) {
    const t = Math.max(0, Math.min(1, (y - 296) / (bottom - 296)));
    halfWidth = 81 - t * 18;
  }

  return {
    left: center - halfWidth,
    right: center + halfWidth,
    top,
    bottom,
  };
}

function createParticleFromNote(note: LoveNote, index: number, total: number): FireflyParticle {
  const ratio = total > 1 ? index / (total - 1) : 0.5;
  const targetYRatio = 0.16 + ((index * 0.37) % 0.72);
  const y = 112 + ratio * 192;
  const bounds = getInteriorBounds(y);
  const spread = ((index * 73) % 100) / 100;
  const x = bounds.left + 12 + spread * Math.max(20, bounds.right - bounds.left - 24);

  return {
    id: note.id,
    author: note.author,
    isFavorite: Boolean(note.isFavorite),
    x,
    y,
    vx: (((index * 19) % 11) - 5) * 0.045,
    vy: (((index * 23) % 11) - 5) * 0.04,
    radius: note.isFavorite ? 4.3 : 3.5 + (index % 3) * 0.35,
    glowRadius: note.isFavorite ? 26 : 20 + (index % 3) * 2.5,
    phase: index * 1.37,
    speed: 0.016 + (index % 5) * 0.004,
    targetYRatio,
  };
}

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
    x: LOGICAL_WIDTH / 2,
    y: LOGICAL_HEIGHT / 2,
    active: false,
  });
  const risingIdRef = useRef<string | null>(risingOrbNoteId);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    risingIdRef.current = risingOrbNoteId;
  }, [risingOrbNoteId]);

  // Not listesi değiştiğinde var olan parçacık konumlarını koruyarak senkronize et
  useEffect(() => {
    const existingMap = new Map(particlesRef.current.map((p) => [p.id, p]));
    particlesRef.current = notes.map((note, idx) => {
      const existing = existingMap.get(note.id);
      if (existing) {
        existing.isFavorite = Boolean(note.isFavorite);
        existing.author = note.author;
        existing.radius = note.isFavorite ? 4.3 : Math.min(existing.radius, 4.1);
        existing.glowRadius = note.isFavorite ? 26 : 21;
        return existing;
      }
      const created = createParticleFromNote(note, idx, notes.length);
      // Yeni eklenen not için boyun kısmından süzülme başlangıcı
      if (!note.isInitial) {
        created.x = LOGICAL_WIDTH / 2 + (Math.random() - 0.5) * 26;
        created.y = 114;
        created.vy = 0.65;
      }
      return created;
    });
  }, [notes]);

  // Kavanoz karıştırıldığında parçacıklara yumuşak bir girdap ivmesi ver
  useEffect(() => {
    if (stirTick === 0 || prefersReducedMotion) return;
    const cx = LOGICAL_WIDTH / 2;
    const cy = 220;

    particlesRef.current.forEach((p, idx) => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.max(18, Math.hypot(dx, dy));
      const tangentX = -dy / dist;
      const tangentY = dx / dist;
      const impulse = 1.15 + (idx % 4) * 0.22;
      p.vx += tangentX * impulse + (Math.random() - 0.5) * 0.7;
      p.vy += tangentY * impulse - 0.55;
    });
  }, [stirTick, prefersReducedMotion]);

  // 60fps Canvas ateş böceği fiziği ve yumuşak parıltı çizimi
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

      // Fizik adımı
      if (!prefersReducedMotion) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.phase += p.speed;

          // Organik ateş böceği salınımı ve hafif dikey denge
          const preferredY = 110 + p.targetYRatio * 195;
          p.vx += Math.cos(p.phase * 1.1 + i) * 0.011;
          p.vy += Math.sin(p.phase * 0.9 + i * 0.7) * 0.01 + (preferredY - p.y) * 0.00055;

          // Yakındaki ışık kürelerinin birbirine nazik tepkisi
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

          // İmleç/dokunuş yakınlığında nazik tepki
          if (pointerRef.current.active) {
            const dx = p.x - pointerRef.current.x;
            const dy = p.y - pointerRef.current.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 6 && dist < 68) {
              const swirl = ((68 - dist) / 68) * 0.04;
              p.vx += (-dy / dist) * swirl;
              p.vy += (dx / dist) * swirl;
            }
          }

          // Sürtünme ve hız sınırı (sakin akış için)
          p.vx *= 0.978;
          p.vy *= 0.978;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 1.85) {
            p.vx = (p.vx / speed) * 1.85;
            p.vy = (p.vy / speed) * 1.85;
          }

          p.x += p.vx;
          p.y += p.vy;

          // Cam duvar sınırlarından yumuşak sekme
          const bounds = getInteriorBounds(p.y);
          const margin = p.radius + 3;
          if (p.y < bounds.top + margin) {
            p.y = bounds.top + margin;
            p.vy = Math.abs(p.vy) * 0.65 + 0.04;
          } else if (p.y > bounds.bottom - margin) {
            p.y = bounds.bottom - margin;
            p.vy = -Math.abs(p.vy) * 0.65 - 0.04;
          }

          if (p.x < bounds.left + margin) {
            p.x = bounds.left + margin;
            p.vx = Math.abs(p.vx) * 0.72 + 0.05;
          } else if (p.x > bounds.right - margin) {
            p.x = bounds.right - margin;
            p.vx = -Math.abs(p.vx) * 0.72 - 0.05;
          }
        }
      }

      // Katmanlı ışıma çizimi
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (risingIdRef.current && p.id === risingIdRef.current) continue;

        const breath = prefersReducedMotion
          ? 0.85
          : 0.68 + 0.32 * Math.sin(time * 1.8 + p.phase * 1.4);
        const palette = COUPLE_CONFIG.authors[p.author];
        const rgbBase = p.author === 'isil' ? '232, 184, 109' : '137, 168, 194';
        const rgbCore = p.author === 'isil' ? '245, 214, 158' : '184, 208, 227';

        const haloR = p.glowRadius * (0.92 + breath * 0.22);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, haloR);
        gradient.addColorStop(0, `rgba(${rgbCore}, ${0.88 * breath})`);
        gradient.addColorStop(0.24, `rgba(${rgbBase}, ${0.42 * breath})`);
        gradient.addColorStop(0.62, `rgba(${rgbBase}, ${0.11 * breath})`);
        gradient.addColorStop(1, `rgba(${rgbBase}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();

        // İnce çekirdek noktası
        ctx.fillStyle = palette.orbGlow;
        ctx.globalAlpha = 0.72 + 0.28 * breath;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (0.85 + breath * 0.16), 0, Math.PI * 2);
        ctx.fill();

        // Favori notlarda ince ikinci ışık halkası
        if (p.isFavorite) {
          ctx.strokeStyle = `rgba(${rgbCore}, ${0.28 * breath})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + 3.8 + breath * 1.4, 0, Math.PI * 2);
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
    <div className="relative flex items-center justify-center">
      {/* Kavanoz altı sıcak masa yansıması */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-1/2 h-8 w-[76%] -translate-x-1/2 rounded-full blur-xl transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(232,184,109,0.22) 0%, rgba(137,168,194,0.1) 50%, transparent 78%)',
          opacity: isHovered ? 0.95 : 0.68,
        }}
      />

      <motion.button
        type="button"
        onClick={onJarClick}
        onPointerEnter={() => setIsHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label="Kavanozdan bir ışık notu çek"
        animate={
          stirTick > 0 && !prefersReducedMotion
            ? {
                rotate: [0, -3.2, 2.8, -1.8, 0.9, 0],
                transition: { duration: 0.72, ease: 'easeInOut' },
              }
            : { rotate: 0 }
        }
        whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
        className="group relative block h-[min(52dvh,350px)] w-[calc(min(52dvh,350px)*0.756)] max-w-[78vw] cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B86D]/50 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B0C10] sm:h-[min(56dvh,400px)] sm:w-[calc(min(56dvh,400px)*0.756)]"
        style={{ transformOrigin: '50% 82%' }}
      >
        {/* Kavanoz içindeki ateş böceği Canvas katmanı */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Çekilen ışık küresi (kavanoz boynundan yukarı süzülüş) */}
        {risingOrbColors && (
          <motion.div
            aria-hidden="true"
            initial={
              prefersReducedMotion
                ? { opacity: 0.3, scale: 0.9 }
                : { y: 120, scale: 0.5, opacity: 0.25 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, scale: 1.15 }
                : { y: -38, scale: [0.65, 1.35, 1.85], opacity: [0.6, 1, 0.95] }
            }
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-1/2 top-[11%] z-20 h-6 w-6 -translate-x-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle, #FFF9ED 0%, ${risingOrbColors.orbGlow} 32%, ${risingOrbColors.orbColor} 65%, transparent 100%)`,
              boxShadow: `0 0 28px 10px ${risingOrbColors.orbColor}88`,
            }}
          />
        )}

        {/* Yeni bırakılan ışık küresi (kavanozun içine iniş) */}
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
                : { y: 145, scale: [1.5, 0.9, 0.55], opacity: [0.95, 1, 0] }
            }
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.72, ease: [0.33, 1, 0.68, 1] }}
            className="pointer-events-none absolute left-1/2 top-[12%] z-20 h-6 w-6 -translate-x-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle, #FFF9ED 0%, ${droppingOrbColors.orbGlow} 35%, ${droppingOrbColors.orbColor} 68%, transparent 100%)`,
              boxShadow: `0 0 24px 8px ${droppingOrbColors.orbColor}80`,
            }}
          />
        )}

        {/* Özel çizilmiş antika eczacı kavanozu ve mantar tıpa SVG */}
        <svg
          viewBox="0 0 280 370"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none relative z-10 h-full w-full overflow-visible"
        >
          <defs>
            {/* Cam gövde saydam iç tonu */}
            <linearGradient id="jarGlassFill" x1="48" y1="74" x2="232" y2="338" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F4EFE6" stopOpacity="0.065" />
              <stop offset="28%" stopColor="#B8D0E3" stopOpacity="0.022" />
              <stop offset="72%" stopColor="#16141A" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#E8B86D" stopOpacity="0.055" />
            </linearGradient>

            {/* Sol cam yansıma hilali */}
            <linearGradient id="leftHighlight" x1="56" y1="100" x2="88" y2="310" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F4EFE6" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#F4EFE6" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#F4EFE6" stopOpacity="0.16" />
            </linearGradient>

            {/* Sağ sıcak mum ışığı kenar yansıması */}
            <linearGradient id="rightWarmRim" x1="226" y1="110" x2="205" y2="320" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E8B86D" stopOpacity="0.14" />
              <stop offset="55%" stopColor="#F4EFE6" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#E8B86D" stopOpacity="0.18" />
            </linearGradient>

            {/* Kalın cam taban gradyanı */}
            <linearGradient id="jarBaseGlass" x1="65" y1="316" x2="215" y2="345" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F4EFE6" stopOpacity="0.12" />
              <stop offset="50%" stopColor="#E8B86D" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#89A8C2" stopOpacity="0.11" />
            </linearGradient>

            {/* Mantar tıpa dokusu gradyanı */}
            <linearGradient id="corkGradient" x1="102" y1="18" x2="178" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A67C58" />
              <stop offset="48%" stopColor="#855E3F" />
              <stop offset="100%" stopColor="#63432B" />
            </linearGradient>

            {/* Cam dış kontur parlaması */}
            <linearGradient id="glassOutline" x1="48" y1="60" x2="232" y2="340" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F4EFE6" stopOpacity="0.34" />
              <stop offset="35%" stopColor="#B8D0E3" stopOpacity="0.16" />
              <stop offset="75%" stopColor="#E8B86D" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#F4EFE6" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Kavanoz masa gölgesi */}
          <ellipse cx="140" cy="347" rx="78" ry="9" fill="#050507" fillOpacity="0.72" />

          {/* Ana cam kavanoz gövdesi */}
          <path
            d="M 103 68
               L 103 82
               C 103 95, 52 108, 49 144
               L 49 306
               C 49 330, 67 342, 95 342
               L 185 342
               C 213 342, 231 330, 231 306
               L 231 144
               C 228 108, 177 95, 177 82
               L 177 68"
            fill="url(#jarGlassFill)"
            stroke="url(#glassOutline)"
            strokeWidth="1.45"
          />

          {/* Cam iç duvar kalınlık çizgisi */}
          <path
            d="M 108 82
               C 108 97, 58 110, 56 146
               L 56 303
               C 56 320, 72 329, 96 329
               L 184 329
               C 208 329, 224 320, 224 303
               L 224 146
               C 222 110, 172 97, 172 82"
            stroke="#F4EFE6"
            strokeOpacity="0.065"
            strokeWidth="1"
          />

          {/* Kalın cam taban kırılması */}
          <path
            d="M 60 315 C 74 327, 94 331, 140 331 C 186 331, 206 327, 220 315 C 218 331, 202 340, 184 340 L 96 340 C 78 340, 62 331, 60 315 Z"
            fill="url(#jarBaseGlass)"
          />

          {/* Sol kenar cam hilal yansıması */}
          <path
            d="M 63 142 C 64 121, 79 110, 93 102 C 81 114, 72 126, 70 146 L 70 296 C 70 307, 74 315, 81 321 C 69 316, 63 306, 63 294 Z"
            fill="url(#leftHighlight)"
          />
          <path
            d="M 80 156 L 80 282"
            stroke="#F4EFE6"
            strokeOpacity="0.13"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Sağ kenar sıcak yansıma */}
          <path
            d="M 218 144 C 217 125, 206 113, 193 105 C 204 115, 211 128, 212 148 L 212 297 C 212 308, 208 315, 202 320 C 212 315, 218 306, 218 295 Z"
            fill="url(#rightWarmRim)"
          />

          {/* Kavanoz boyun dudak halkası (arka & ön cam dudak) */}
          <ellipse
            cx="140"
            cy="68"
            rx="43"
            ry="8.5"
            fill="#17161D"
            fillOpacity="0.55"
            stroke="#F4EFE6"
            strokeOpacity="0.28"
            strokeWidth="1.3"
          />

          {/* Hareketli Mantar Tıpa */}
          <motion.g
            animate={
              isUncorked
                ? prefersReducedMotion
                  ? { y: -12, opacity: 0.9 }
                  : { y: -26, x: -4, rotate: -7 }
                : { y: 0, x: 0, rotate: 0 }
            }
            transition={{
              type: 'spring',
              stiffness: 170,
              damping: 18,
              mass: 0.9,
            }}
            style={{ originX: '140px', originY: '48px' }}
          >
            {/* Mantar gövde */}
            <path
              d="M 103 27
                 C 103 20, 177 20, 177 27
                 L 171 65
                 C 171 71, 109 71, 109 65
                 Z"
              fill="url(#corkGradient)"
              stroke="#49301E"
              strokeOpacity="0.7"
              strokeWidth="1"
            />
            {/* Mantar üst yüzeyi */}
            <ellipse
              cx="140"
              cy="27"
              rx="37"
              ry="7.5"
              fill="#B68B65"
              stroke="#573923"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
            {/* Mantar sol ışık vurgusu */}
            <path
              d="M 111 33 L 114 62"
              stroke="#E7C9A9"
              strokeOpacity="0.22"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Mantar doğal gözenek dokusu */}
            <g fill="#3E2818" fillOpacity="0.34">
              <circle cx="122" cy="39" r="1.2" />
              <circle cx="131" cy="48" r="0.9" />
              <circle cx="147" cy="42" r="1.3" />
              <circle cx="158" cy="51" r="1.0" />
              <circle cx="138" cy="58" r="1.1" />
              <circle cx="124" cy="55" r="0.8" />
              <circle cx="153" cy="36" r="0.9" />
              <circle cx="164" cy="44" r="1.1" />
              <circle cx="116" cy="47" r="1.0" />
              <ellipse cx="143" cy="50" rx="1.6" ry="0.8" />
              <ellipse cx="129" cy="35" rx="1.4" ry="0.7" />
            </g>
          </motion.g>

          {/* Kavanoz ön cam dudak parlaması */}
          <path
            d="M 97 68 C 97 74.5, 183 74.5, 183 68"
            stroke="#F4EFE6"
            strokeOpacity="0.42"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 101 76 C 114 81, 166 81, 179 76"
            stroke="#F4EFE6"
            strokeOpacity="0.16"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>

        {/* Üzerine gelindiğinde çok ince dokunsal ipucu */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          Dokun ve bir ışık çek
        </span>
      </motion.button>
    </div>
  );
};
