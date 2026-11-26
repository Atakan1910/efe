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
  detailed = false,
  prefersReducedMotion,
}) => {
  const uid = useId().replace(/:/g, '');
  const waxId = `vinylWax-${uid}`;
  const labelId = `vinylLabel-${uid}`;
  const topArcId = `vinylTopArc-${uid}`;
  const bottomArcId = `vinylBottomArc-${uid}`;

  return (
    <div className={`relative select-none ${sizeClass}`}>
      {/* Dönen plak diski */}
      <div
        className="vinyl-spin relative h-full w-full rounded-full shadow-[0_8px_22px_rgba(38,18,26,0.42)]"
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
              <stop offset="32%" stopColor="#2A1720" />
              <stop offset="68%" stopColor="#1A0E14" />
              <stop offset="96%" stopColor="#28161E" />
              <stop offset="100%" stopColor="#12090D" />
            </radialGradient>
            <radialGradient id={labelId} cx="42%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#FAF5EC" />
              <stop offset="55%" stopColor="#EBD5DA" />
              <stop offset="100%" stopColor="#D7B1BA" />
            </radialGradient>
            <path id={topArcId} d="M 67 100 A 33 33 0 1 1 133 100" />
            <path id={bottomArcId} d="M 134 103 A 34 34 0 0 1 66 103" />
          </defs>

          {/* Ana plak gövdesi */}
          <circle cx="100" cy="100" r="98" fill={`url(#${waxId})`} stroke="#482935" strokeWidth="1" />

          {/* İnce plak yivleri (grooves) */}
          <g stroke="#5C3646" strokeWidth="0.45" fill="none">
            <circle cx="100" cy="100" r="93" strokeOpacity="0.34" />
            <circle cx="100" cy="100" r="88" strokeOpacity="0.22" />
            <circle cx="100" cy="100" r="83" strokeOpacity="0.32" />
            <circle cx="100" cy="100" r="78" strokeOpacity="0.2" />
            <circle cx="100" cy="100" r="73" strokeOpacity="0.34" />
            <circle cx="100" cy="100" r="68" strokeOpacity="0.22" />
            <circle cx="100" cy="100" r="63" strokeOpacity="0.3" />
            <circle cx="100" cy="100" r="58" strokeOpacity="0.22" />
            <circle cx="100" cy="100" r="53" strokeOpacity="0.32" />
            <circle cx="100" cy="100" r="47" strokeOpacity="0.25" />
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

          {detailed ? (
            <>
              <text
                fill="#5C3A44"
                fontSize="5.4"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                letterSpacing="1.3"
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
          ) : (
            <>
              <circle
                cx="100"
                cy="100"
                r="26"
                fill="none"
                stroke="#B86B63"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
            </>
          )}

          {/* Pirinç merkez mili */}
          <circle cx="100" cy="100" r="7" fill="#C79E63" stroke="#7E5B2B" strokeWidth="1" />
          <circle cx="100" cy="100" r="2.6" fill="#2B1D22" />
        </svg>
      </div>

      {/* Dönen plağın üstünde sabit duran çapraz ışık yansıması */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 32deg, rgba(255,245,248,0.16) 0deg, transparent 42deg, transparent 175deg, rgba(245,214,158,0.14) 210deg, transparent 255deg, transparent 360deg)',
        }}
      />
    </div>
  );
};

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
      {/* Masaüstü Sol Alt Pikap Kartı */}
      <div className="hidden lg:fixed lg:bottom-6 lg:left-7 lg:z-20 lg:flex lg:items-center lg:gap-3 lg:rounded-[16px] lg:border lg:border-[#2B1D22]/[0.18] lg:bg-[#F4EFE6]/[0.66] lg:p-2.5 lg:pr-3.5 lg:shadow-[0_14px_34px_rgba(74,36,48,0.16)] lg:backdrop-blur-[6px]">
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          aria-label="Plak çaları büyüt"
          className="group relative flex shrink-0 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B1D22]/45"
        >
          <VinylDiscArtwork
            isPlaying={isPlaying}
            sizeClass="h-[52px] w-[52px]"
            daysTogether={daysTogether}
            prefersReducedMotion={Boolean(prefersReducedMotion)}
          />
          {/* Mini pirinç pikap iğnesi */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-0.5 -top-0.5 h-6 w-1 origin-top rounded-full bg-gradient-to-b from-[#C79E63] to-[#7A5628] shadow-sm transition-transform duration-500"
            style={{
              transform: isPlaying ? 'rotate(24deg)' : 'rotate(-14deg)',
            }}
          />
        </button>

        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="min-w-0 text-left focus:outline-none"
        >
          <span className="block font-sans text-[9px] font-semibold uppercase tracking-[0.2em] text-[#944F48]">
            Şarkımız
          </span>
          <span className="block truncate font-serif text-[15px] font-medium leading-tight text-[#2B1D22]">
            {COUPLE_CONFIG.song.title}
          </span>
          <span className="block truncate font-serif text-xs italic text-[#2B1D22]/70">
            {COUPLE_CONFIG.song.artist}
          </span>
        </button>

        <div className="ml-1 flex items-center gap-1">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Plağı durdur' : 'Plağı çal'}
            title={isPlaying ? 'Durdur' : 'İğneyi İndir'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#2B1D22] text-[#F4EFE6] transition-transform hover:scale-105 hover:bg-[#3F2A31] active:scale-95"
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
            aria-label="Plak görünümünü aç"
            title="Plağı İncele"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2B1D22]/[0.16] text-[#2B1D22]/75 transition-colors hover:border-[#2B1D22]/35 hover:text-[#2B1D22]"
          >
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.7} />
          </button>
        </div>
      </div>

      {/* Mobil & Tablet Kompakt Plak Çubuğu */}
      <div className="flex items-center gap-2 rounded-full border border-[#2B1D22]/[0.18] bg-[#F4EFE6]/[0.58] py-1 pl-1.5 pr-2 shadow-[0_6px_18px_rgba(74,36,48,0.12)] backdrop-blur-[4px] lg:hidden">
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          aria-label="Plağı aç"
          className="flex items-center gap-2 text-left"
        >
          <VinylDiscArtwork
            isPlaying={isPlaying}
            sizeClass="h-7 w-7"
            daysTogether={daysTogether}
            prefersReducedMotion={Boolean(prefersReducedMotion)}
          />
          <span className="max-w-[165px] truncate font-serif text-xs text-[#2B1D22]">
            <span className="italic text-[#944F48]">{COUPLE_CONFIG.song.artist}</span>
            {' · '}
            {COUPLE_CONFIG.song.title}
          </span>
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Plağı durdur' : 'Plağı çal'}
          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2B1D22] text-[#F4EFE6]"
        >
          {isPlaying ? (
            <Pause className="h-3 w-3" strokeWidth={2} />
          ) : (
            <Play className="ml-0.5 h-3 w-3" strokeWidth={2} />
          )}
        </button>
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
              className="cotton-paper relative w-full max-w-[520px] overflow-hidden rounded-[12px] border border-[#DFD5C3] p-5 text-[#2B1D22] shadow-[0_30px_75px_rgba(34,16,24,0.55)] sm:p-7"
            >
              {/* Pamuklu kağıt greni */}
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

              {/* Pikap tablası ve plak kapağı sahnesi */}
              <div className="relative mt-5 rounded-[10px] border border-[#2B1D22]/[0.12] bg-gradient-to-br from-[#EAD3D8] via-[#DFC0C8] to-[#CFA6B0] p-4 shadow-[inset_0_2px_10px_rgba(68,32,44,0.1)] sm:p-6">
                {/* Köşe pirinç vidalar */}
                <span aria-hidden="true" className="absolute left-3 top-3 h-2 w-2 rounded-full bg-[#B98E52]/65 shadow-inner" />
                <span aria-hidden="true" className="absolute right-3 top-3 h-2 w-2 rounded-full bg-[#B98E52]/65 shadow-inner" />
                <span aria-hidden="true" className="absolute bottom-3 left-3 h-2 w-2 rounded-full bg-[#B98E52]/65 shadow-inner" />
                <span aria-hidden="true" className="absolute bottom-3 right-3 h-2 w-2 rounded-full bg-[#B98E52]/65 shadow-inner" />

                <div className="relative flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
                  {/* Plak kapağı kartı (sol) */}
                  <div className="hidden w-[136px] shrink-0 flex-col justify-between rounded-[4px] border border-[#2B1D22]/[0.14] bg-[#F4EFE6] p-3.5 shadow-[0_12px_28px_rgba(43,29,34,0.22)] sm:flex sm:h-[178px]">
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

                    {/* Kapak kalp arması */}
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
                  <div className="relative flex items-center justify-center pr-4">
                    <div className="relative rounded-full bg-[#24141B]/10 p-2 shadow-[inset_0_2px_8px_rgba(43,29,34,0.25)]">
                      <VinylDiscArtwork
                        isPlaying={isPlaying}
                        sizeClass="h-[192px] w-[192px] sm:h-[214px] sm:w-[214px]"
                        daysTogether={daysTogether}
                        detailed
                        prefersReducedMotion={Boolean(prefersReducedMotion)}
                      />
                    </div>

                    {/* Pikap pirinç iğne kolu (Tonearm) */}
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        rotate: isPlaying ? 4 : -24,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 110,
                        damping: 16,
                      }}
                      style={{ transformOrigin: '20px 20px' }}
                      className="pointer-events-none absolute -right-1 top-2 z-20 h-[138px] w-[42px]"
                    >
                      <svg viewBox="0 0 42 138" fill="none" className="h-full w-full drop-shadow-md">
                        {/* Pirinç pivot tabanı */}
                        <circle cx="20" cy="20" r="13" fill="#B98E52" stroke="#6E4E24" strokeWidth="1.2" />
                        <circle cx="20" cy="20" r="6" fill="#E8CE9E" />
                        {/* S-kıvrımlı kol */}
                        <path
                          d="M 20 26 L 20 68 C 20 84, 10 92, 9 114"
                          stroke="#C89E61"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 20 26 L 20 68 C 20 84, 10 92, 9 114"
                          stroke="#F4DFB7"
                          strokeOpacity="0.45"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                        {/* İğne başlığı (Headshell) */}
                        <rect
                          x="3"
                          y="111"
                          width="11"
                          height="19"
                          rx="2"
                          transform="rotate(8 8 120)"
                          fill="#2B1D22"
                          stroke="#C89E61"
                          strokeWidth="1"
                        />
                        <circle cx="8" cy="129" r="1.6" fill="#E8B86D" />
                      </svg>
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* İsteğe bağlı resmi YouTube klip oynatıcısı */}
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
