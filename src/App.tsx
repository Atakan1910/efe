import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Feather, Volume2, VolumeX, Wind } from 'lucide-react';
import { AddNoteModal } from './components/AddNoteModal';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { BackgroundAtmosphere } from './components/BackgroundAtmosphere';
import { LoveJar } from './components/LoveJar';
import { NoteCardModal } from './components/NoteCardModal';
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
  const [risingOrb, setRisingOrb] = useState<{ id: string; author: AuthorId } | null>(null);
  const [droppingOrbAuthor, setDroppingOrbAuthor] = useState<AuthorId | null>(null);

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
    <div className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden px-4 py-4 sm:px-8 sm:py-6">
      <BackgroundAtmosphere />

      {/* Üst Kısım: Minimal Başlık ve Sağ Üst İkonlar */}
      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-[1.6rem] font-normal leading-none tracking-[0.04em] text-[#F4EFE6] sm:text-[2.15rem]">
            {COUPLE_CONFIG.title}
          </h1>
          <p className="mt-1.5 font-serif text-xs italic tracking-[0.04em] text-[#F4EFE6]/[0.58] sm:text-sm">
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
                ? 'border-[#E8B86D]/45 bg-[#E8B86D]/[0.12] text-[#F5D69E]'
                : 'border-[#F4EFE6]/[0.12] bg-[#16141A]/60 text-[#F4EFE6]/65 hover:border-[#F4EFE6]/[0.28] hover:text-[#F4EFE6]'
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F4EFE6]/[0.12] bg-[#16141A]/60 text-[#F4EFE6]/[0.68] transition-colors hover:border-[#F4EFE6]/[0.28] hover:text-[#F4EFE6] sm:h-10 sm:w-10"
          >
            <BookOpen className="h-4 w-4" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            aria-label="Yeni Işık Bırak"
            title="Yeni Işık Bırak"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#E8B86D]/30 bg-[#16141A]/75 px-3 text-[#F5D69E] transition-colors hover:border-[#E8B86D]/60 hover:bg-[#E8B86D]/10 sm:h-10 sm:px-4"
          >
            <Feather className="h-3.5 w-3.5" strokeWidth={1.65} />
            <span className="hidden font-sans text-[11px] font-medium tracking-[0.06em] sm:inline">
              Yeni Işık Bırak
            </span>
          </button>
        </nav>
      </header>

      {/* Merkez: İnteraktif Cam Kavanoz Sahnesi */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center py-1">
        <LoveJar
          notes={notes}
          isUncorked={isJarUncorked}
          stirTick={stirTick}
          risingOrbAuthor={risingOrb?.author ?? null}
          risingOrbNoteId={risingOrb?.id ?? null}
          droppingOrbAuthor={droppingOrbAuthor}
          onJarClick={handleDrawNote}
        />
      </main>

      {/* Alt Kısım: Sade Kontroller & İlişki Sayacı */}
      <footer className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center gap-3.5 pb-1 sm:gap-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDrawNote}
            disabled={Boolean(risingOrb) || notes.length === 0}
            className="group inline-flex items-center gap-2.5 rounded-full border border-[#F4EFE6]/[0.22] bg-[#16141A]/70 px-5 py-2.5 font-serif text-[15px] tracking-[0.03em] text-[#F4EFE6] transition-all hover:border-[#E8B86D]/55 hover:bg-[#1B1921] hover:text-[#F5D69E] disabled:opacity-60 sm:px-6 sm:text-base"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#E8B86D] shadow-[0_0_8px_#E8B86D] transition-transform duration-300 group-hover:scale-125"
            />
            <span>Kavanozdan Bir Not Çek</span>
          </button>

          <button
            type="button"
            onClick={handleStirJar}
            aria-label="Kavanozu karıştır"
            title="Karıştır"
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#F4EFE6]/[0.14] bg-[#16141A]/60 text-[#F4EFE6]/65 transition-all hover:border-[#89A8C2]/45 hover:text-[#B8D0E3] active:scale-95"
          >
            <Wind className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* İlişki sayacı ve ince iki renk ışık göstergesi */}
        <div className="flex items-center gap-3 text-center">
          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-[#89A8C2]/70"
            title={COUPLE_CONFIG.authors.efe.name}
          />
          <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/[0.46]">
            Birlikte geçen {daysTogether} gün
          </p>
          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-[#E8B86D]/75"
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
