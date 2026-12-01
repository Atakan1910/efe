import React, { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Disc3, ExternalLink, Maximize2, Pause, Play, Video, X } from 'lucide-react';
import { COUPLE_CONFIG } from '../config/couple';
import { soundEngine } from '../utils/sound';

interface VinylPlayerProps {
  daysTogether: number;
  onVinylAction?: () => void;
}

interface VinylDiscArtworkProps {
  isPlaying: boolean;
  sizeClass: string;
  daysTogether: number;
  detailed?: boolean;
  prefersReducedMotion: boolean;
}

const VinylDiscArtwork: React.FC<VinylDiscArtworkProps> = ({
  isPlaying,
  sizeClass,
  daysTogether,
  detailed = true,
  prefersReducedMotion,
}) => {
  const uid = useId().replace(/:/g, '');
  const waxId = `vinylWax-${uid}`;
  const labelId = `vinylLabel-${uid}`;
  const topArcId = `vinylTopArc-${uid}`;
  const bottomArcId = `vinylBottomArc-${uid}`;

  return (
    <div className={`relative select-none ${sizeClass}`}>
      <div
        className="vinyl-spin relative h-full w-full rounded-full shadow-[0_10px_26px_rgba(32,14,22,0.52)]"
        style={{
          animationPlayState: isPlaying && !prefersReducedMotion ? 'running' : 'paused',
        }}
      >
        <svg
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={waxId} cx="50%" cy="50%" r="50%">
              <stop offset="30%" stopColor="#2D1821" />
              <stop offset="68%" stopColor="#180D12" />
              <stop offset="94%" stopColor="#2A1720" />
              <stop offset="100%" stopColor="#10080C" />
            </radialGradient>
            <radialGradient id={labelId} cx="42%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#FAF5EC" />
              <stop offset="55%" stopColor="#EBD5DA" />
              <stop offset="100%" stopColor="#D7B1BA" />
            </radialGradient>
            <path id={topArcId} d="M 67 100 A 33 33 0 1 1 133 100" />
            <path id={bottomArcId} d="M 134 103 A 34 34 0 0 1 66 103" />
          </defs>

          <circle cx="100" cy="100" r="98" fill={`url(#${waxId})`} stroke="#4C2B38" strokeWidth="1.2" />

          {/* Plak yivleri */}
          <g stroke="#643B4C" strokeWidth="0.48" fill="none">
            <circle cx="100" cy="100" r="94" strokeOpacity="0.36" />
            <circle cx="100" cy="100" r="89" strokeOpacity="0.22" />
            <circle cx="100" cy="100" r="84" strokeOpacity="0.34" />
            <circle cx="100" cy="100" r="79" strokeOpacity="0.2" />
            <circle cx="100" cy="100" r="74" strokeOpacity="0.36" />
            <circle cx="100" cy="100" r="69" strokeOpacity="0.22" />
            <circle cx="100" cy="100" r="64" strokeOpacity="0.32" />
            <circle cx="100" cy="100" r="59" strokeOpacity="0.22" />
            <circle cx="100" cy="100" r="54" strokeOpacity="0.34" />
            <circle cx="100" cy="100" r="48" strokeOpacity="0.26" />
          </g>

          {/* Konsepte uygun toz pembe & pamuklu kağıt göbek etiketi */}
          <circle
            cx="100"
            cy="100"
            r="41"
            fill={`url(#${labelId})`}
            stroke="#B86B63"
            strokeWidth="1.2"
          />
          <circle
            cx="100"
            cy="100"
            r="36"
            fill="none"
            stroke="#2B1D22"
            strokeOpacity="0.16"
            strokeWidth="0.6"
          />

          {detailed && (
            <>
              <text
                fill="#5C3A44"
                fontSize="5.2"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                letterSpacing="1.2"
              >
                <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
                  EFE &amp; IŞIL · {daysTogether}. GÜN
                </textPath>
              </text>

              <text
                x="100"
                y="88"
                textAnchor="middle"
                fill="#944F48"
                fontSize="7.4"
                fontFamily="Cormorant Garamond, serif"
                fontStyle="italic"
              >
                {COUPLE_CONFIG.song.artist}
              </text>
              <text
                x="100"
                y="118"
                textAnchor="middle"
                fill="#2B1D22"
                fontSize="8.8"
                fontFamily="Cormorant Garamond, serif"
                fontWeight="600"
              >
                {COUPLE_CONFIG.song.title}
              </text>

              <text
                fill="#5C3A44"
                fontSize="4.6"
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="1.1"
              >
                <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
                  33⅓ RPM · ÖZEL BASKI
                </textPath>
              </text>
            </>
          )}

          {/* Pirinç merkez mili */}
          <circle cx="100" cy="100" r="7.2" fill="#C79E63" stroke="#7E5B2B" strokeWidth="1" />
          <circle cx="100" cy="100" r="2.7" fill="#2B1D22" />
        </svg>
      </div>

      {/* Dönen plağın üstünde sabit duran çapraz stüdyo/mum ışığı yansıması */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 32deg, rgba(255,245,248,0.18) 0deg, transparent 42deg, transparent 175deg, rgba(245,214,158,0.16) 210deg, transparent 255deg, transparent 360deg)',
        }}
      />
    </div>
  );
};

interface TonearmProps {
  isPlaying: boolean;
  className?: string;
}

const TonearmSvg: React.FC<TonearmProps> = ({ isPlaying, className = 'h-[138px] w-[44px]' }) => (
  <motion.div
    aria-hidden="true"
    animate={{
      rotate: isPlaying ? 5 : -25,
    }}
    transition={{
      type: 'spring',
      stiffness: 110,
      damping: 16,
    }}
    style={{ transformOrigin: '24px 26px' }}
    className={`pointer-events-none ${className}`}
  >
    <svg viewBox="0 0 46 142" fill="none" className="h-full w-full drop-shadow-[0_4px_8px_rgba(32,14,22,0.38)]">
      {/* Karşı ağırlık silindiri */}
      <rect x="17" y="2" width="14" height="12" rx="3" fill="#462833" stroke="#C79E63" strokeWidth="1" />
      <rect x="22" y="13" width="4" height="7" fill="#9A743B" />

      {/* Pirinç pivot tabanı */}
      <circle cx="24" cy="26" r="13.5" fill="#B98E52" stroke="#6E4E24" strokeWidth="1.2" />
      <circle cx="24" cy="26" r="7.5" fill="#E8CE9E" stroke="#8C6530" strokeWidth="0.8" />
      <circle cx="24" cy="26" r="2.5" fill="#462833" />

      {/* S-kıvrımlı antika pirinç kol */}
      <path
        d="M 24 33 L 24 72 C 24 88, 12 96, 11 116"
        stroke="#C89E61"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M 24 33 L 24 72 C 24 88, 12 96, 11 116"
        stroke="#F6E3BE"
        strokeOpacity="0.5"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Rosewood & pirinç iğne başlığı */}
      <rect
        x="4.5"
        y="113"
        width="11.5"
        height="20"
        rx="2.5"
        transform="rotate(8 10 123)"
        fill="#2B1D22"
        stroke="#C89E61"
        strokeWidth="1.1"
      />
      <circle cx="9.5" cy="132" r="1.8" fill="#F5D69E" />
    </svg>
  </motion.div>
);

export const VinylPlayer: React.FC<VinylPlayerProps> = ({ daysTogether, onVinylAction }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showYoutubeEmbed, setShowYoutubeEmbed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      soundEngine.stopVinylPlayback(false);
    };
  }, []);

  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded]);

  const togglePlay = () => {
    if (isPlaying) {
      soundEngine.stopVinylPlayback(true);
      setIsPlaying(false);
    } else {
      setShowYoutubeEmbed(false);
      soundEngine.startVinylPlayback();
      setIsPlaying(true);
      onVinylAction?.();
    }
  };

  const handleOpenYoutubeEmbed = () => {
    if (!showYoutubeEmbed) {
      if (isPlaying) {
        soundEngine.stopVinylPlayback(false);
        setIsPlaying(false);
      }
      setShowYoutubeEmbed(true);
    } else {
      setShowYoutubeEmbed(false);
    }
  };

  return (
    <>
      {/* Masaüstü Büyük Pikap (Plakçalar) Kasası - Sol Alt */}
      <div className="hidden lg:fixed lg:bottom-5 lg:left-6 lg:z-20 lg:block xl:bottom-6 xl:left-8">
        <div className="relative w-[295px] rounded-[18px] border border-[#3B222C]/45 bg-gradient-to-br from-[#52313D] via-[#3E232E] to-[#2B171F] p-[7px] shadow-[0_22px_48px_rgba(43,20,30,0.38)] xl:w-[332px]">
          {/* İç pamuklu kağıt & toz pembe fırçalanmış tabla yüzeyi */}
          <div className="cotton-paper relative overflow-hidden rounded-[12px] border border-[#DFD5C3] px-3.5 pb-3 pt-3 text-[#2B1D22] shadow-[inset_0_2px_10px_rgba(68,32,44,0.12)] xl:px-4 xl:pb-3.5 xl:pt-3.5">
            <div
              aria-hidden="true"
              className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
            />

            {/* Köşe pirinç vidalar */}
            <span aria-hidden="true" className="absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-[#B98E52]/70" />
            <span aria-hidden="true" className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#B98E52]/70" />

            <div className="relative flex items-center justify-between gap-2">
              {/* Sol: Büyük Dönen Plak Tablası */}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Plağı durdur' : 'İğneyi indir ve plağı çal'}
                title={isPlaying ? 'Plağı durdur' : 'İğneyi indir ve çal'}
                className="group relative flex shrink-0 items-center justify-center rounded-full bg-[#24141B]/[0.12] p-1.5 shadow-[inset_0_2px_8px_rgba(43,29,34,0.22)] transition-transform hover:scale-[1.015] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B1D22]/45"
              >
                <VinylDiscArtwork
                  isPlaying={isPlaying}
                  sizeClass="h-[146px] w-[146px] xl:h-[168px] xl:w-[168px]"
                  daysTogether={daysTogether}
                  detailed
                  prefersReducedMotion={Boolean(prefersReducedMotion)}
                />
              </button>

              {/* Sağ: Pirinç İğne Kolu ve Kontroller */}
              <div className="relative flex h-[158px] flex-1 flex-col items-end justify-between pl-1 xl:h-[180px]">
                {/* Üstte iğne kolu + dinlenme mandalı */}
                <div className="relative flex w-full justify-end pr-1">
                  {/* İğne dinlenme standı */}
                  <span
                    aria-hidden="true"
                    className="absolute right-[26px] top-[78px] h-3.5 w-1.5 rounded-full bg-[#9A743B]/55"
                  />
                  <TonearmSvg
                    isPlaying={isPlaying}
                    className="h-[110px] w-[38px] xl:h-[124px] xl:w-[42px]"
                  />
                </div>

                {/* Altta hız/ses düğmeleri & pilot ışık */}
                <div className="flex w-full items-center justify-between gap-1.5 pt-1">
                  {/* Küçük hız kadranı ve pilot LED */}
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full transition-all duration-500 ${
                        isPlaying
                          ? 'bg-[#E8B86D] shadow-[0_0_8px_#E8B86D]'
                          : 'bg-[#944F48]/35'
                      }`}
                    />
                    <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#5C544E]">
                      33⅓
                    </span>
                  </div>

                  {/* Çal / Durdur ve Büyüt butonları */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Plağı durdur' : 'İğneyi indir ve çal'}
                      title={isPlaying ? 'Durdur' : 'İğneyi İndir'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#2B1D22] text-[#F4EFE6] shadow-sm transition-transform hover:scale-105 hover:bg-[#3F2A31] active:scale-95"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5" strokeWidth={2} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsExpanded(true)}
                      aria-label="Plakçaları ve klibi büyüt"
                      title="Plak Kapağı & Gerçek Şarkı"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2B1D22]/20 bg-[#FAF5EC]/70 text-[#2B1D22]/80 transition-colors hover:border-[#2B1D22]/45 hover:text-[#2B1D22]"
                    >
                      <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Alt Pirinç İsim Plakası */}
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="relative mt-2.5 flex w-full items-center justify-between gap-2 rounded-[6px] border border-[#B98E52]/40 bg-gradient-to-r from-[#EBD5DA]/75 via-[#F4EFE6] to-[#EBD5DA]/75 px-3 py-1.5 text-left transition-colors hover:border-[#9A743B]/65"
            >
              <div className="min-w-0">
                <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-[#944F48]">
                  Şarkımız · Özel Plak
                </span>
                <p className="truncate font-serif text-[14px] font-medium leading-tight text-[#2B1D22]">
                  {COUPLE_CONFIG.song.artist} — <span className="italic">{COUPLE_CONFIG.song.title}</span>
                </p>
              </div>
              <Disc3
                className={`h-4 w-4 shrink-0 text-[#944F48] ${isPlaying && !prefersReducedMotion ? 'animate-spin' : ''}`}
                style={{ animationDuration: '4s' }}
                strokeWidth={1.6}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobil & Tablet Plakçalar Kasası (Footer içinde tam görünür) */}
      <div className="w-full max-w-[336px] rounded-[14px] border border-[#3B222C]/40 bg-gradient-to-br from-[#52313D] to-[#2B171F] p-[5px] shadow-[0_12px_28px_rgba(43,20,30,0.28)] lg:hidden">
        <div className="cotton-paper relative flex items-center justify-between gap-2.5 overflow-hidden rounded-[10px] border border-[#DFD5C3] px-2.5 py-2 text-[#2B1D22]">
          <div
            aria-hidden="true"
            className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
          />

          {/* Sol: Plak ve Mini İğne Kolu */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Plağı durdur' : 'Plağı çal'}
            className="relative flex shrink-0 items-center justify-center rounded-full bg-[#24141B]/10 p-1"
          >
            <VinylDiscArtwork
              isPlaying={isPlaying}
              sizeClass="h-[72px] w-[72px]"
              daysTogether={daysTogether}
              detailed={false}
              prefersReducedMotion={Boolean(prefersReducedMotion)}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 top-1 h-8 w-1 origin-top rounded-full bg-gradient-to-b from-[#C79E63] to-[#7A5628] shadow-sm transition-transform duration-500"
              style={{
                transform: isPlaying ? 'rotate(24deg)' : 'rotate(-14deg)',
              }}
            />
          </button>

          {/* Orta: Şarkı bilgisi */}
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="relative min-w-0 flex-1 text-left"
          >
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  isPlaying ? 'bg-[#E8B86D] shadow-[0_0_6px_#E8B86D]' : 'bg-[#944F48]/45'
                }`}
              />
              <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#944F48]">
                Plakçalar · 33⅓ RPM
              </span>
            </div>
            <p className="mt-0.5 truncate font-serif text-[15px] font-medium leading-tight text-[#2B1D22]">
              {COUPLE_CONFIG.song.title}
            </p>
            <p className="truncate font-serif text-xs italic text-[#5C544E]">
              {COUPLE_CONFIG.song.artist}
            </p>
          </button>

          {/* Sağ: Butonlar */}
          <div className="relative flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Plağı durdur' : 'Plağı çal'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#2B1D22] text-[#F4EFE6] shadow-sm"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5" strokeWidth={2} />
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              aria-label="Plakçaları büyüt"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2B1D22]/20 bg-[#FAF5EC]/75 text-[#2B1D22]/80"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>

      {/* Genişletilmiş Plak & Pikap Koleksiyon Modalı */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="vinyl-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.25 }}
            onClick={() => setIsExpanded(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="vinyl-modal-title"
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B1D22]/[0.56] px-4 py-6 backdrop-blur-[5px]"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 20, scale: 0.95 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.96 }
              }
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.34, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="cotton-paper relative w-full max-w-[560px] overflow-hidden rounded-[12px] border border-[#DFD5C3] p-5 text-[#2B1D22] shadow-[0_30px_75px_rgba(34,16,24,0.55)] sm:p-7"
            >
              <div
                aria-hidden="true"
                className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
              />

              {/* Üst başlık */}
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[#944F48]">
                    <Disc3 className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em]">
                      Efe &amp; Işıl · Özel Plak Baskısı
                    </span>
                  </div>
                  <h2
                    id="vinyl-modal-title"
                    className="mt-1 font-serif text-2xl font-medium tracking-[0.02em] text-[#2B1D22] sm:text-3xl"
                  >
                    {COUPLE_CONFIG.song.artist} — <span className="italic">{COUPLE_CONFIG.song.title}</span>
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Plak penceresini kapat"
                  className="rounded-full p-1.5 text-[#5C544E] transition-colors hover:bg-[#2B1D22]/[0.08] hover:text-[#2B1D22]"
                >
                  <X className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>

              {/* Büyük Pikap Tablası */}
              <div className="relative mt-5 rounded-[12px] border border-[#3B222C]/35 bg-gradient-to-br from-[#52313D] via-[#3E232E] to-[#2B171F] p-2 shadow-[0_16px_36px_rgba(43,20,30,0.28)]">
                <div className="relative rounded-[8px] border border-[#DFD5C3]/50 bg-gradient-to-br from-[#EAD3D8] via-[#DFC0C8] to-[#CFA6B0] p-4 shadow-[inset_0_2px_10px_rgba(68,32,44,0.1)] sm:p-6">
                  <span aria-hidden="true" className="absolute left-3 top-3 h-2 w-2 rounded-full bg-[#B98E52]/75" />
                  <span aria-hidden="true" className="absolute right-3 top-3 h-2 w-2 rounded-full bg-[#B98E52]/75" />
                  <span aria-hidden="true" className="absolute bottom-3 left-3 h-2 w-2 rounded-full bg-[#B98E52]/75" />
                  <span aria-hidden="true" className="absolute bottom-3 right-3 h-2 w-2 rounded-full bg-[#B98E52]/75" />

                  <div className="relative flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
                    {/* Plak kapağı kartı */}
                    <div className="hidden w-[144px] shrink-0 flex-col justify-between rounded-[4px] border border-[#2B1D22]/[0.14] bg-[#F4EFE6] p-3.5 shadow-[0_12px_28px_rgba(43,29,34,0.22)] sm:flex sm:h-[192px]">
                      <div>
                        <span className="block font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-[#944F48]">
                          Şarkımız
                        </span>
                        <p className="mt-1 font-serif text-base font-medium leading-snug text-[#2B1D22]">
                          {COUPLE_CONFIG.song.title}
                        </p>
                        <p className="font-serif text-xs italic text-[#5C544E]">
                          {COUPLE_CONFIG.song.artist}
                        </p>
                      </div>

                      <div className="my-2 flex items-center justify-center">
                        <svg viewBox="0 0 44 40" className="h-9 w-9 text-[#B86B63]" fill="none">
                          <path
                            d="M22 35 C22 35 5 24 5 13 C5 7.5 9.5 4 14.5 4 C18 4 20.5 6 22 8.5 C23.5 6 26 4 29.5 4 C34.5 4 39 7.5 39 13 C39 24 22 35 22 35 Z"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            fill="#D9B6BE"
                            fillOpacity="0.38"
                          />
                        </svg>
                      </div>

                      <span className="block border-t border-[#2B1D22]/10 pt-2 font-sans text-[8px] uppercase tracking-[0.16em] text-[#5C544E]">
                        {daysTogether}. Gün Hatırası
                      </span>
                    </div>

                    {/* Pikap diski ve hareketli pirinç iğne kolu */}
                    <div className="relative flex items-center justify-center pr-5">
                      <div className="relative rounded-full bg-[#24141B]/12 p-2 shadow-[inset_0_2px_8px_rgba(43,29,34,0.25)]">
                        <VinylDiscArtwork
                          isPlaying={isPlaying}
                          sizeClass="h-[196px] w-[196px] sm:h-[224px] sm:w-[224px]"
                          daysTogether={daysTogether}
                          detailed
                          prefersReducedMotion={Boolean(prefersReducedMotion)}
                        />
                      </div>

                      <TonearmSvg
                        isPlaying={isPlaying}
                        className="absolute -right-1 top-2 z-20 h-[142px] w-[46px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {showYoutubeEmbed && (
                <div className="relative mt-4 overflow-hidden rounded-[8px] border border-[#2B1D22]/15 bg-[#1D1116]">
                  <div className="aspect-video w-full">
                    <iframe
                      title={`${COUPLE_CONFIG.song.artist} - ${COUPLE_CONFIG.song.title}`}
                      src={`https://www.youtube-nocookie.com/embed/${COUPLE_CONFIG.song.youtubeId}?autoplay=1&rel=0`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              )}

              {/* Alt kontroller */}
              <div className="relative mt-5 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2B1D22] px-4 py-2 font-sans text-xs font-medium tracking-[0.04em] text-[#F4EFE6] transition-colors hover:bg-[#3F2A31]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Plağı Durdur</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>İğneyi İndir · Çal</span>
                    </>
                  )}
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenYoutubeEmbed}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-sans text-xs font-medium transition-colors ${
                      showYoutubeEmbed
                        ? 'border-[#B86B63] bg-[#B86B63]/15 text-[#944F48]'
                        : 'border-[#2B1D22]/20 text-[#2B1D22]/85 hover:border-[#2B1D22]/40'
                    }`}
                  >
                    <Video className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>{showYoutubeEmbed ? 'Klibi Gizle' : 'Şarkıyı Oynat'}</span>
                  </button>

                  <a
                    href={COUPLE_CONFIG.song.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#2B1D22]/20 px-3 py-2 font-sans text-xs font-medium text-[#2B1D22]/80 transition-colors hover:border-[#2B1D22]/40 hover:text-[#2B1D22]"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-3 w-3" strokeWidth={1.7} />
                  </a>

                  <a
                    href={COUPLE_CONFIG.song.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#2B1D22]/20 px-3 py-2 font-sans text-xs font-medium text-[#2B1D22]/80 transition-colors hover:border-[#2B1D22]/40 hover:text-[#2B1D22]"
                  >
                    <span>Spotify</span>
                    <ExternalLink className="h-3 w-3" strokeWidth={1.7} />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
