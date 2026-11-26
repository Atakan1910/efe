import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Feather, X } from 'lucide-react';
import { COUPLE_CONFIG } from '../config/couple';
import type { AuthorId } from '../types/note';

interface AddNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: { author: AuthorId; text: string; moment?: string }) => void;
}

export const AddNoteModal: React.FC<AddNoteModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [author, setAuthor] = useState<AuthorId>('efe');
  const [text, setText] = useState('');
  const [moment, setMoment] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 140);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedText = text.trim();
    if (!cleanedText) return;

    onSubmit({
      author,
      text: cleanedText,
      moment: moment.trim() || undefined,
    });
    setText('');
    setMoment('');
  };

  const activeAuthor = COUPLE_CONFIG.authors[author];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="add-note-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.25 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-note-title"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B1D22]/[0.52] px-4 py-6 backdrop-blur-[4px]"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.96 }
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
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[450px]"
          >
            {/* Mektup defteri alt sayfası */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-y-1.5 rotate-[1deg] rounded-[4px] bg-[#E2D8C6]/85 shadow-[0_24px_54px_rgba(0,0,0,0.58)]"
            />

            <form
              onSubmit={handleSubmit}
              className="cotton-paper relative overflow-hidden rounded-[4px] border border-[#DFD5C3] px-6 pb-6 pt-6 text-[#231F20] shadow-[0_28px_68px_rgba(0,0,0,0.68)] sm:px-8 sm:pb-7 sm:pt-7"
            >
              {/* Pamuklu kağıt greni */}
              <div
                aria-hidden="true"
                className="grain-overlay pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
              />

              {/* Defter kenar çizgisi */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-5 w-px bg-[#B86B63]/20 sm:left-7"
              />

              <div className="relative pl-3">
                {/* Üst başlık */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[#5C544E]">
                      <Feather className="h-3.5 w-3.5 text-[#B86B63]" strokeWidth={1.7} />
                      <span className="font-sans text-[10px] uppercase tracking-[0.2em]">
                        Mektup Defteri
                      </span>
                    </div>
                    <h2
                      id="add-note-title"
                      className="mt-1 font-serif text-2xl font-medium tracking-[0.02em] text-[#231F20]"
                    >
                      Yeni Işık Bırak
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Kapat"
                    className="rounded-full p-1.5 text-[#5C544E] transition-colors hover:bg-[#231F20]/[0.08] hover:text-[#231F20]"
                  >
                    <X className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                </div>

                {/* Kimden seçimi */}
                <div className="mt-5">
                  <span className="block font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C544E]">
                    Bu ışık kimden?
                  </span>
                  <div className="mt-2 flex gap-2.5">
                    {(['efe', 'isil'] as const).map((id) => {
                      const item = COUPLE_CONFIG.authors[id];
                      const selected = author === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setAuthor(id)}
                          aria-pressed={selected}
                          className={`flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2 font-serif text-base italic transition-all ${
                            selected
                              ? 'border-[#231F20]/35 bg-[#231F20]/[0.06] text-[#231F20] shadow-sm'
                              : 'border-[#231F20]/[0.14] bg-transparent text-[#5C544E] hover:border-[#231F20]/25'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full transition-transform"
                            style={{
                              backgroundColor: item.orbColor,
                              boxShadow: selected ? `0 0 8px ${item.orbColor}` : 'none',
                              transform: selected ? 'scale(1.1)' : 'scale(0.92)',
                            }}
                          />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p
                    className="mt-2 font-serif text-sm italic"
                    style={{ color: activeAuthor.paperInk }}
                  >
                    {activeAuthor.signature}
                  </p>
                </div>

                {/* Defter çizgili not alanı */}
                <div className="mt-4">
                  <label htmlFor="note-text" className="sr-only">
                    Notunuz
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="note-text"
                    rows={4}
                    maxLength={420}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Kavanozun içine bırakmak istediğin küçük bir anı ya da cümle..."
                    className="notebook-lines paper-scroll w-full resize-none rounded-[3px] border border-[#231F20]/[0.12] bg-transparent px-3 py-2 font-hand text-[1.5rem] leading-[34px] text-[#231F20] placeholder:text-[#5C544E]/45 focus:border-[#231F20]/30 focus:outline-none sm:text-[1.6rem]"
                  />
                  <div className="mt-1 flex justify-end">
                    <span className="font-sans text-[10px] tracking-[0.1em] text-[#5C544E]/60">
                      {text.length}/420
                    </span>
                  </div>
                </div>

                {/* İsteğe bağlı an / tarih etiketi */}
                <div className="mt-2">
                  <label
                    htmlFor="note-moment"
                    className="block font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C544E]"
                  >
                    An veya tarih etiketi (isteğe bağlı)
                  </label>
                  <input
                    id="note-moment"
                    type="text"
                    maxLength={60}
                    value={moment}
                    onChange={(e) => setMoment(e.target.value)}
                    placeholder="Örn: Yağmurlu bir akşam, Pazar kahvesi..."
                    className="mt-1.5 w-full border-b border-[#231F20]/[0.18] bg-transparent pb-1.5 font-sans text-xs text-[#231F20] placeholder:text-[#5C544E]/45 focus:border-[#231F20]/45 focus:outline-none"
                  />
                </div>

                {/* Gönder butonu */}
                <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#231F20]/10 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full px-4 py-2 font-sans text-xs font-medium tracking-[0.04em] text-[#5C544E] transition-colors hover:text-[#231F20]"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="inline-flex items-center gap-2 rounded-full bg-[#231F20] px-5 py-2 font-sans text-xs font-medium tracking-[0.05em] text-[#F4EFE6] transition-all hover:bg-[#373132] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: activeAuthor.orbColor,
                        boxShadow: `0 0 6px ${activeAuthor.orbColor}`,
                      }}
                    />
                    <span>Kavanoza Bırak</span>
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
