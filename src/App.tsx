import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Feather, Volume2, VolumeX, Wind } from 'lucide-react';
import { AddNoteModal } from './components/AddNoteModal';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { BackgroundAtmosphere } from './components/BackgroundAtmosphere';
import { LoveJar } from './components/LoveJar';
import { NoteCardModal } from './components/NoteCardModal';
import { VinylPlayer } from './components/VinylPlayer';
import { COUPLE_CONFIG, getDaysTogether } from './config/couple';
import type { AuthorId, LoveNote } from './types/note';
import { soundEngine } from './utils/sound';
import {
  exportNotesAsJson,
  loadStoredNotes,
  parseAndMergeImportedNotes,
  saveNotesToStorage,
} from './utils/storage';

export function App() {
  const [notes, setNotes] = useState<LoveNote[]>(() => loadStoredNotes());
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);

  const [stirTick, setStirTick] = useState(0);
  const [burstTick, setBurstTick] = useState(0);
  const [risingOrb, setRisingOrb] = useState<{ id: string; author: AuthorId } | null>(null);
  const [droppingOrbAuthor, setDroppingOrbAuthor] = useState<AuthorId | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const recentIdsRef = useRef<string[]>([]);
  const drawTimerRef = useRef<number | null>(null);
  const dropTimerRef = useRef<number | null>(null);
  const dropClearTimerRef = useRef<number | null>(null);

  const daysTogether = useMemo(() => getDaysTogether(COUPLE_CONFIG.startDate), []);

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) ?? null,
    [notes, selectedNoteId],
  );

  // Notlar değiştikçe localStorage'a yaz
  useEffect(() => {
    saveNotesToStorage(notes);
  }, [notes]);

  useEffect(() => {
    return () => {
      if (drawTimerRef.current) window.clearTimeout(drawTimerRef.current);
      if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current);
      if (dropClearTimerRef.current) window.clearTimeout(dropClearTimerRef.current);
    };
  }, []);

  const pickNextNote = useCallback(
    (excludeId?: string | null): LoveNote | null => {
      if (notes.length === 0) return null;
      if (notes.length === 1) return notes[0];

      // Yakın zamanda çekilen notları öncelemeden dışarıda bırak (tekrarı azalt)
      const recentWindow = Math.max(1, Math.min(notes.length - 1, Math.floor(notes.length * 0.55)));
      const excluded = new Set(recentIdsRef.current.slice(-recentWindow));
      if (excludeId) excluded.add(excludeId);

      let pool = notes.filter((n) => !excluded.has(n.id));
      if (pool.length === 0) {
        pool = notes.filter((n) => n.id !== excludeId);
      }
      if (pool.length === 0) {
        pool = notes;
      }

      const chosen = pool[Math.floor(Math.random() * pool.length)];
      recentIdsRef.current = [...recentIdsRef.current.slice(-recentWindow), chosen.id];
      return chosen;
    },
    [notes],
  );

  const handleDrawNote = useCallback(() => {
    if (risingOrb || notes.length === 0) return;

    const chosen = pickNextNote(selectedNoteId);
    if (!chosen) return;

    if (drawTimerRef.current) window.clearTimeout(drawTimerRef.current);

    setSelectedNoteId(null);
    setRisingOrb({ id: chosen.id, author: chosen.author });
    setBurstTick((prev) => prev + 1);
    soundEngine.playDrawChime(chosen.author);

    drawTimerRef.current = window.setTimeout(() => {
      setRisingOrb(null);
      setSelectedNoteId(chosen.id);
    }, 520);
  }, [notes.length, pickNextNote, risingOrb, selectedNoteId]);

  const handleDrawAnotherInsideModal = useCallback(() => {
    const nextNote = pickNextNote(selectedNoteId);
    if (!nextNote) return;
    soundEngine.playDrawChime(nextNote.author);
    setSelectedNoteId(nextNote.id);
  }, [pickNextNote, selectedNoteId]);

  const handleCloseNoteModal = useCallback(() => {
    setSelectedNoteId(null);
    soundEngine.playCloseSoft();
  }, []);

  const handleStirJar = useCallback(() => {
    setStirTick((prev) => prev + 1);
    setBurstTick((prev) => prev + 1);
    soundEngine.playStirChimes();
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = !isSoundOn;
    soundEngine.setEnabled(next);
    setIsSoundOn(next);
  }, [isSoundOn]);

  const handleToggleFavorite = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, isFavorite: !note.isFavorite } : note)),
    );
  }, []);

  const handleAddNote = useCallback(
    ({ author, text, moment }: { author: AuthorId; text: string; moment?: string }) => {
      const nextNumber = notes.reduce((max, n) => Math.max(max, n.number), 0) + 1;
      const newNote: LoveNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        number: nextNumber,
        author,
        text,
        moment,
        createdAt: new Date().toISOString(),
        isFavorite: false,
        isInitial: false,
      };

      setIsAddModalOpen(false);
      setDroppingOrbAuthor(author);
      setBurstTick((prev) => prev + 1);
      soundEngine.playDropChime(author);

      if (dropTimerRef.current) window.clearTimeout(dropTimerRef.current);
      if (dropClearTimerRef.current) window.clearTimeout(dropClearTimerRef.current);
      dropTimerRef.current = window.setTimeout(() => {
        setNotes((prev) => [...prev, newNote]);
      }, 540);
      dropClearTimerRef.current = window.setTimeout(() => {
        setDroppingOrbAuthor(null);
      }, 740);
    },
    [notes],
  );

  const handleDeleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (selectedNoteId === id) {
        setSelectedNoteId(null);
      }
    },
    [selectedNoteId],
  );

  const handleSelectNoteFromArchive = useCallback((note: LoveNote) => {
    setIsArchiveOpen(false);
    soundEngine.playDrawChime(note.author);
    setSelectedNoteId(note.id);
  }, []);

  const handleImportJson = useCallback(
    (rawJson: string) => {
      const result = parseAndMergeImportedNotes(rawJson, notes);
      setNotes(result.merged);
      return {
        addedCount: result.addedCount,
        updatedFavorites: result.updatedFavorites,
      };
    },
    [notes],
  );

  const isJarUncorked = Boolean(risingOrb || droppingOrbAuthor || selectedNote);

  return (
    <div className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden px-2 py-4 sm:px-6 sm:py-6 lg:px-10">
      <BackgroundAtmosphere burstTrigger={burstTick} />

      {/* Üst Kısım: Minimal Başlık ve Sağ Üst İkonlar */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1520px] items-start justify-between gap-3 px-1">
        <div>
          <h1 className="font-serif text-[1.45rem] font-normal leading-none tracking-[0.04em] text-[#2B1D22] sm:text-[1.85rem]">
            Işık Kavanozu
          </h1>
          <p className="mt-1 font-serif text-xs italic tracking-[0.04em] text-[#2B1D22]/[0.72] sm:text-sm">
            {COUPLE_CONFIG.subtitle}
          </p>
        </div>

        <nav aria-label="Üst kontroller" className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={isSoundOn}
            aria-label={isSoundOn ? 'Sesi kapat' : 'Atmosfer sesini aç'}
            title={isSoundOn ? 'Sesi kapat' : 'Atmosfer sesi'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors sm:h-10 sm:w-10 ${
              isSoundOn
                ? 'border-[#2B1D22]/45 bg-[#2B1D22] text-[#F4EFE6]'
                : 'border-[#2B1D22]/[0.2] bg-[#F4EFE6]/[0.35] text-[#2B1D22]/80 hover:border-[#2B1D22]/40 hover:bg-[#F4EFE6]/[0.6] hover:text-[#2B1D22]'
            }`}
          >
            {isSoundOn ? (
              <Volume2 className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsArchiveOpen(true)}
            aria-label="Işık Arşivi"
            title="Işık Arşivi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2B1D22]/[0.2] bg-[#F4EFE6]/[0.35] text-[#2B1D22]/80 transition-colors hover:border-[#2B1D22]/40 hover:bg-[#F4EFE6]/[0.6] hover:text-[#2B1D22] sm:h-10 sm:w-10"
          >
            <BookOpen className="h-4 w-4" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            aria-label="Yeni Işık Bırak"
            title="Yeni Işık Bırak"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#2B1D22]/[0.24] bg-[#2B1D22] px-3 text-[#F4EFE6] transition-colors hover:bg-[#3E2A31] sm:h-10 sm:px-4"
          >
            <Feather className="h-3.5 w-3.5" strokeWidth={1.65} />
            <span className="hidden font-sans text-[11px] font-medium tracking-[0.06em] sm:inline">
              Yeni Işık Bırak
            </span>
          </button>
        </nav>
      </header>

      {/* Merkez: Solda Kocaman Efe, Ortada Kalp Kavanoz, Sağda Kocaman Işıl */}
      <main className="relative z-10 flex min-h-0 flex-1 items-center justify-center py-1">
        <div className="mx-auto flex w-full max-w-[1520px] items-center justify-center gap-2 sm:gap-5 md:gap-8 lg:gap-12">
          {/* Sol: Dev Efe */}
          <div className="flex flex-1 flex-col items-end justify-center text-right">
            <motion.span
              initial={prefersReducedMotion ? undefined : { opacity: 0, x: -18 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              className="font-serif text-[clamp(2.65rem,11.2vw,11.25rem)] font-normal leading-[0.86] tracking-[0.02em] text-[#2B1D22] drop-shadow-[0_4px_22px_rgba(255,247,249,0.5)] select-none"
            >
              {COUPLE_CONFIG.authors.efe.name}
            </motion.span>
            <span
              aria-hidden="true"
              className="mt-2 h-[2.5px] w-[min(14vw,96px)] rounded-full bg-gradient-to-l from-[#4A6B87]/80 to-transparent sm:mt-4"
            />
          </div>

          {/* Merkez: Kalp Şeklinde İnteraktif Cam Kavanoz */}
          <LoveJar
            notes={notes}
            isUncorked={isJarUncorked}
            stirTick={stirTick}
            risingOrbAuthor={risingOrb?.author ?? null}
            risingOrbNoteId={risingOrb?.id ?? null}
            droppingOrbAuthor={droppingOrbAuthor}
            onJarClick={handleDrawNote}
          />

          {/* Sağ: Dev Işıl */}
          <div className="flex flex-1 flex-col items-start justify-center text-left">
            <motion.span
              initial={prefersReducedMotion ? undefined : { opacity: 0, x: 18 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              className="font-serif text-[clamp(2.65rem,11.2vw,11.25rem)] font-normal leading-[0.86] tracking-[0.02em] text-[#2B1D22] drop-shadow-[0_4px_22px_rgba(255,247,249,0.5)] select-none"
            >
              {COUPLE_CONFIG.authors.isil.name}
            </motion.span>
            <span
              aria-hidden="true"
              className="mt-2 h-[2.5px] w-[min(14vw,96px)] rounded-full bg-gradient-to-r from-[#9A6B26]/80 to-transparent sm:mt-4"
            />
          </div>
        </div>
      </main>

      {/* Alt Kısım: Sade Kontroller & İlişki Sayacı */}
      <footer className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center gap-3 pb-1 sm:gap-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDrawNote}
            disabled={Boolean(risingOrb) || notes.length === 0}
            className="group inline-flex items-center gap-2.5 rounded-full border border-[#2B1D22]/[0.24] bg-[#F4EFE6]/[0.55] px-5 py-2.5 font-serif text-[15px] tracking-[0.03em] text-[#2B1D22] shadow-[0_6px_22px_rgba(88,44,58,0.12)] backdrop-blur-[2px] transition-all hover:border-[#2B1D22]/45 hover:bg-[#F4EFE6]/[0.82] disabled:opacity-60 sm:px-6 sm:text-base"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#B86B63] shadow-[0_0_8px_rgba(184,107,99,0.75)] transition-transform duration-300 group-hover:scale-125"
            />
            <span>Kavanozdan Bir Not Çek</span>
          </button>

          <button
            type="button"
            onClick={handleStirJar}
            aria-label="Kavanozu karıştır"
            title="Karıştır"
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#2B1D22]/[0.2] bg-[#F4EFE6]/[0.45] text-[#2B1D22]/80 transition-all hover:border-[#2B1D22]/45 hover:bg-[#F4EFE6]/[0.78] hover:text-[#2B1D22] active:scale-95"
          >
            <Wind className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Plak Çalar: Masaüstünde sol alt köşede, mobilde alt çubukta */}
        <VinylPlayer
          daysTogether={daysTogether}
          onVinylAction={() => setBurstTick((prev) => prev + 1)}
        />

        {/* İlişki sayacı */}
        <div className="flex items-center gap-3 text-center">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#4A6B87]/75"
            title={COUPLE_CONFIG.authors.efe.name}
          />
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#2B1D22]/75">
            Birlikte geçen {daysTogether} gün
          </p>
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#9A6B26]/80"
            title={COUPLE_CONFIG.authors.isil.name}
          />
        </div>
      </footer>

      {/* Açılan Pamuklu Kağıt Not Kartı */}
      <NoteCardModal
        note={selectedNote}
        onClose={handleCloseNoteModal}
        onDrawAnother={handleDrawAnotherInsideModal}
        onToggleFavorite={handleToggleFavorite}
        totalNotes={notes.length}
      />

      {/* Yeni Işık Bırakma Modalı */}
      <AddNoteModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddNote}
      />

      {/* Işık Arşivi Yan Çekmecesi */}
      <ArchiveDrawer
        isOpen={isArchiveOpen}
        notes={notes}
        onClose={() => setIsArchiveOpen(false)}
        onSelectNote={handleSelectNoteFromArchive}
        onToggleFavorite={handleToggleFavorite}
        onDeleteNote={handleDeleteNote}
        onExportJson={() => exportNotesAsJson(notes)}
        onImportJson={handleImportJson}
      />
    </div>
  );
}

export default App;
