import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RefreshCw, Sparkles } from 'lucide-react';
import { COUPLE_CONFIG } from '../config/couple';
import type { LoveNote } from '../types/note';

interface NoteCardModalProps {
  note: LoveNote | null;
  onClose: () => void;
  onDrawAnother: () => void;
  onToggleFavorite: (id: string) => void;
  totalNotes: number;
}

function formatFallbackDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export const NoteCardModal: React.FC<NoteCardModalProps> = ({
  note,
  onClose,
  onDrawAnother,
  onToggleFavorite,
  totalNotes,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!note) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [note, onClose]);

  const authorConfig = note ? COUPLE_CONFIG.authors[note.author] : null;
  const formattedDate = note ? note.moment?.trim() || formatFallbackDate(note.createdAt) : '';

  return (
    <AnimatePresence>
      {note && authorConfig && (
        <motion.div
          key="note-card-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.28 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-card-signature"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B1D22]/[0.52] px-4 py-6 backdrop-blur-[4px]"
        >
          {/* Açılan notun arkasında yazarın renginde çok yumuşak ışık halesi */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
            style={{
              background: `radial-gradient(circle, ${authorConfig.orbColor}22 0%, transparent 70%)`,
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={note.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 22, scale: 0.94, rotate: -1.2 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 1, rotate: 0 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -14, scale: 0.95, rotate: 0.8 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.14 : 0.34,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[440px]"
            >
              {/* Alt katmanda hafifçe dönmüş arşiv kağıdı gölgesi */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -rotate-[1.6deg] rounded-[4px] bg-[#E3D9C7]/85 shadow-[0_22px_50px_rgba(0,0,0,0.55)]"
              />

              {/* Ana pamuklu kağıt not kartı */}
              <article className="cotton-paper relative overflow-hidden rounded-[4px] border border-[#DFD5C3] px-6 pb-6 pt-8 text-[#231F20] shadow-[0_28px_65px_rgba(0,0,0,0.68)] sm:px-9 sm:pb-7 sm:pt-9">
                {/* %3.5 opaklıkta pamuklu kağıt greni */}
                <div
                  aria-hidden="true"
                  className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
                />

                {/* Üstte küçük terracotta balmumu mühür / numara etiketi */}
                <div className="relative mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-[#944F48]/40 bg-[#B86B63] px-2 font-serif text-xs font-medium tracking-wider text-[#F4EFE6] shadow-[inset_0_1px_2px_rgba(255,255,255,0.22),0_2px_6px_rgba(148,79,72,0.35)]"
                      title={`Not #${note.number}`}
                    >
                      #{note.number}
                    </span>
                    <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C544E]/75">
                      {totalNotes} ışıktan biri
                    </span>
                  </div>
                </div>

                {/* Yazar imzası ve renkli ince vurgu çizgisi */}
                <div className="relative mb-5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: authorConfig.orbColor,
                        boxShadow: `0 0 8px ${authorConfig.orbColor}`,
                      }}
                    />
                    <h2
                      id="note-card-signature"
                      className="font-serif text-lg italic tracking-[0.02em] sm:text-xl"
                      style={{ color: authorConfig.paperInk }}
                    >
                      {authorConfig.signature}
                    </h2>
                  </div>
                  <div
                    className="mt-2 h-px w-full opacity-35"
                    style={{
                      background: `linear-gradient(to right, ${authorConfig.paperInk}, transparent 88%)`,
                    }}
                  />
                </div>

                {/* El yazısı not metni */}
                <div className="paper-scroll relative max-h-[38dvh] overflow-y-auto pr-1">
                  <p className="font-hand text-[1.68rem] leading-[1.42] tracking-[0.01em] text-[#231F20] sm:text-[1.92rem]">
                    “{note.text}”
                  </p>
                </div>

                {/* İsteğe bağlı an / tarih etiketi */}
                {formattedDate && (
                  <div className="relative mt-5 flex items-center gap-3 text-[#5C544E]">
                    <span className="h-px w-5 bg-[#231F20]/20" aria-hidden="true" />
                    <span className="font-sans text-[11px] uppercase tracking-[0.16em]">
                      {formattedDate}
                    </span>
                  </div>
                )}

                {/* Alt köşe aksiyonları */}
                <div className="relative mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-[#231F20]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(note.id)}
                    aria-pressed={Boolean(note.isFavorite)}
                    aria-label={note.isFavorite ? 'Saklananlardan çıkar' : 'Favorilere sakla'}
                    title={note.isFavorite ? 'Saklananlardan çıkar' : 'Favorilere sakla'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 font-sans text-[11px] font-medium tracking-[0.05em] transition-colors ${
                      note.isFavorite
                        ? 'border-[#B86B63]/45 bg-[#B86B63]/[0.12] text-[#944F48]'
                        : 'border-[#231F20]/15 bg-transparent text-[#5C544E] hover:border-[#231F20]/30 hover:text-[#231F20]'
                    }`}
                  >
                    <Sparkles
                      className={`h-3.5 w-3.5 transition-transform ${
                        note.isFavorite ? 'scale-110 text-[#B86B63]' : 'text-[#5C544E]'
                      }`}
                      strokeWidth={1.8}
                    />
                    <span className="inline">
                      {note.isFavorite ? 'Saklandı' : 'Sakla'}
                    </span>
                  </button>

                  <div className="ml-auto flex flex-wrap items-center gap-2">
                    {totalNotes > 1 && (
                      <button
                        type="button"
                        onClick={onDrawAnother}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#231F20]/20 px-3.5 py-2 font-sans text-xs font-medium tracking-[0.04em] text-[#231F20]/85 transition-colors hover:border-[#231F20]/40 hover:bg-[#231F20]/[0.04]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.7} />
                        <span>Başka Bir Işık Çek</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center justify-center rounded-full bg-[#231F20] px-4 py-2 font-sans text-xs font-medium tracking-[0.04em] text-[#F4EFE6] transition-colors hover:bg-[#373132]"
                    >
                      Kavanoza Geri Bırak
                    </button>
                  </div>
                </div>
              </article>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
