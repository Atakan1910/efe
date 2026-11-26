import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { COUPLE_CONFIG } from '../config/couple';
import type { ArchiveFilter, LoveNote } from '../types/note';

interface ArchiveDrawerProps {
  isOpen: boolean;
  notes: LoveNote[];
  onClose: () => void;
  onSelectNote: (note: LoveNote) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (rawText: string) => { addedCount: number; updatedFavorites: number };
}

const FILTERS: { id: ArchiveFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'efe', label: "Efe'nin Notları" },
  { id: 'isil', label: "Işıl'ın Notları" },
  { id: 'favorites', label: 'Saklananlar' },
];

export const ArchiveDrawer: React.FC<ArchiveDrawerProps> = ({
  isOpen,
  notes,
  onClose,
  onSelectNote,
  onToggleFavorite,
  onDeleteNote,
  onExportJson,
  onImportJson,
}) => {
  const [activeFilter, setActiveFilter] = useState<ArchiveFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) {
      setConfirmDeleteId(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredNotes = useMemo(() => {
    const ordered = [...notes].sort((a, b) => b.number - a.number);
    switch (activeFilter) {
      case 'efe':
        return ordered.filter((n) => n.author === 'efe');
      case 'isil':
        return ordered.filter((n) => n.author === 'isil');
      case 'favorites':
        return ordered.filter((n) => Boolean(n.isFavorite));
      default:
        return ordered;
    }
  }, [notes, activeFilter]);

  const favoritesCount = useMemo(
    () => notes.filter((n) => Boolean(n.isFavorite)).length,
    [notes],
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const content = await file.text();
      const result = onImportJson(content);
      if (result.addedCount === 0 && result.updatedFavorites === 0) {
        setStatusMessage({ text: 'Tüm ışıklar zaten kavanozda kayıtlı.' });
      } else {
        setStatusMessage({
          text: `${result.addedCount} yeni ışık kavanoza eklendi.`,
        });
      }
    } catch (err) {
      setStatusMessage({
        text: err instanceof Error ? err.message : 'Dosya yüklenemedi.',
        isError: true,
      });
    }
  };

  const handleExportClick = () => {
    onExportJson();
    setStatusMessage({ text: 'Yedek dosyası (JSON) indirildi.' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="archive-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.24 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-drawer-title"
          className="fixed inset-0 z-40 flex justify-end bg-[#2B1D22]/[0.48] backdrop-blur-[3px]"
        >
          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-[420px] flex-col border-l border-[#F4EFE6]/[0.12] bg-[#24161C] text-[#F4EFE6] shadow-[-20px_0_60px_rgba(43,29,34,0.45)]"
          >
            {/* İnce nocturnal film greni */}
            <div
              aria-hidden="true"
              className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.032] mix-blend-overlay"
            />

            {/* Çekmece üst başlığı */}
            <div className="relative border-b border-[#F4EFE6]/[0.08] px-5 pb-4 pt-5 sm:px-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2
                    id="archive-drawer-title"
                    className="font-serif text-2xl font-normal tracking-[0.03em] text-[#F4EFE6]"
                  >
                    Işık Arşivi
                  </h2>
                  <p className="mt-0.5 font-sans text-[11px] uppercase tracking-[0.18em] text-[#F4EFE6]/45">
                    {notes.length} ışık · {favoritesCount} saklanan
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Arşivi kapat"
                  className="rounded-full p-2 text-[#F4EFE6]/55 transition-colors hover:bg-[#F4EFE6]/[0.08] hover:text-[#F4EFE6]"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              {/* Filtre sekmeleri */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {FILTERS.map((filter) => {
                  const active = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setActiveFilter(filter.id)}
                      className={`rounded-full border px-3 py-1.5 font-sans text-[11px] tracking-[0.04em] transition-colors ${
                        active
                          ? 'border-[#E8B86D]/45 bg-[#E8B86D]/[0.12] text-[#F5D69E]'
                          : 'border-[#F4EFE6]/10 bg-transparent text-[#F4EFE6]/60 hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6]/85'
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Not listesi */}
            <div className="heirloom-scroll relative flex-1 space-y-2.5 overflow-y-auto px-5 py-4 sm:px-6">
              {filteredNotes.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center text-center">
                  <Sparkles className="h-5 w-5 text-[#F4EFE6]/25" strokeWidth={1.5} />
                  <p className="mt-3 font-serif text-base italic text-[#F4EFE6]/55">
                    {activeFilter === 'favorites'
                      ? 'Henüz saklanan bir ışık yok.'
                      : 'Bu filtrede henüz bir ışık yok.'}
                  </p>
                </div>
              ) : (
                filteredNotes.map((note) => {
                  const author = COUPLE_CONFIG.authors[note.author];
                  const isConfirmingDelete = confirmDeleteId === note.id;

                  return (
                    <div
                      key={note.id}
                      className="group relative rounded-[6px] border border-[#F4EFE6]/[0.09] bg-[#2D1C23]/85 transition-colors hover:border-[#F4EFE6]/[0.2] hover:bg-[#35222A]"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectNote(note)}
                        className="w-full px-4 py-3.5 text-left focus:outline-none"
                      >
                        <div className="flex items-center justify-between gap-2 pr-14">
                          <div className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: author.orbColor,
                                boxShadow: `0 0 8px ${author.orbColor}99`,
                              }}
                            />
                            <span className="font-serif text-sm italic text-[#F4EFE6]/85">
                              {author.signature}
                            </span>
                          </div>
                          <span className="font-sans text-[10px] tracking-[0.14em] text-[#F4EFE6]/35">
                            #{note.number}
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-2 font-serif text-[15px] leading-relaxed text-[#F4EFE6]/[0.78]">
                          “{note.text}”
                        </p>

                        {note.moment && (
                          <span className="mt-2 inline-block font-sans text-[10px] uppercase tracking-[0.15em] text-[#F4EFE6]/40">
                            {note.moment}
                          </span>
                        )}
                      </button>

                      {/* Sağ üst hızlı aksiyonlar (Sakla ve özel notlarda Sil) */}
                      <div className="absolute right-2.5 top-2.5 flex items-center gap-1">
                        {!note.isInitial && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isConfirmingDelete) {
                                onDeleteNote(note.id);
                                setConfirmDeleteId(null);
                              } else {
                                setConfirmDeleteId(note.id);
                              }
                            }}
                            aria-label={isConfirmingDelete ? 'Silmeyi onayla' : 'Notu sil'}
                            title={isConfirmingDelete ? 'Silmek için tekrar dokun' : 'Sil'}
                            className={`rounded-full px-1.5 py-1 text-[10px] transition-colors ${
                              isConfirmingDelete
                                ? 'bg-[#B86B63]/25 text-[#F4EFE6]'
                                : 'text-[#F4EFE6]/30 opacity-75 hover:text-[#B86B63] group-hover:opacity-100'
                            }`}
                          >
                            {isConfirmingDelete ? 'Sil?' : <Trash2 className="h-3.5 w-3.5" />}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(note.id);
                          }}
                          aria-pressed={Boolean(note.isFavorite)}
                          aria-label={note.isFavorite ? 'Saklananlardan çıkar' : 'Sakla'}
                          className={`rounded-full p-1.5 transition-colors ${
                            note.isFavorite
                              ? 'text-[#E8B86D]'
                              : 'text-[#F4EFE6]/30 hover:text-[#F4EFE6]/70'
                          }`}
                        >
                          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Alt yedekleme ve içe aktarma alanı */}
            <div className="relative border-t border-[#F4EFE6]/[0.1] bg-[#1D1116] px-5 py-4 sm:px-6">
              {statusMessage && (
                <p
                  className={`mb-3 font-sans text-[11px] tracking-[0.03em] ${
                    statusMessage.isError ? 'text-[#E1988F]' : 'text-[#E8B86D]/90'
                  }`}
                >
                  {statusMessage.text}
                </p>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportClick}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F4EFE6]/[0.14] px-3 py-2 font-sans text-[11px] tracking-[0.06em] text-[#F4EFE6]/80 transition-colors hover:border-[#E8B86D]/40 hover:text-[#F4EFE6]"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Yedekle (JSON)</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F4EFE6]/[0.14] px-3 py-2 font-sans text-[11px] tracking-[0.06em] text-[#F4EFE6]/80 transition-colors hover:border-[#89A8C2]/45 hover:text-[#F4EFE6]"
                >
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Yükle</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
