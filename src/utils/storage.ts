import { COUPLE_CONFIG } from '../config/couple';
import { INITIAL_NOTES } from '../data/initialNotes';
import type { LoveNote, NotesBackupPayload } from '../types/note';

const STORAGE_KEY = 'isik-kavanozu:notes:v1';

function isValidNote(candidate: unknown): candidate is LoveNote {
  if (!candidate || typeof candidate !== 'object') return false;
  const item = candidate as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    (item.author === 'efe' || item.author === 'isil') &&
    typeof item.text === 'string' &&
    item.text.trim().length > 0 &&
    typeof item.createdAt === 'string'
  );
}

/**
 * Not listesini numaralarıyla normalize eder ve yerel depolamadan yükler.
 */
export function loadStoredNotes(): LoveNote[] {
  if (typeof window === 'undefined') return INITIAL_NOTES;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_NOTES;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_NOTES;
    }

    const validNotes = parsed.filter(isValidNote).map((note, index) => ({
      ...note,
      number: typeof note.number === 'number' && note.number > 0 ? note.number : index + 1,
      isFavorite: Boolean(note.isFavorite),
    }));

    return validNotes.length > 0 ? validNotes : INITIAL_NOTES;
  } catch {
    return INITIAL_NOTES;
  }
}

export function saveNotesToStorage(notes: LoveNote[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Depolama kotası veya gizli mod kısıtlaması durumunda sessizce devam et
  }
}

export function exportNotesAsJson(notes: LoveNote[]): void {
  const payload: NotesBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    couple: COUPLE_CONFIG.title,
    notes,
  };

  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `isik-kavanozu-yedek-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * İçe aktarılan JSON dosyasını ayrıştırır ve mevcut notlarla çakışmadan birleştirir.
 */
export function parseAndMergeImportedNotes(
  rawJson: string,
  existingNotes: LoveNote[],
): { merged: LoveNote[]; addedCount: number; updatedFavorites: number } {
  const parsed = JSON.parse(rawJson) as unknown;
  let incomingRaw: unknown[] = [];

  if (Array.isArray(parsed)) {
    incomingRaw = parsed;
  } else if (
    parsed &&
    typeof parsed === 'object' &&
    'notes' in parsed &&
    Array.isArray((parsed as { notes: unknown }).notes)
  ) {
    incomingRaw = (parsed as { notes: unknown[] }).notes;
  } else {
    throw new Error('Geçersiz yedek dosyası formatı.');
  }

  const incomingNotes = incomingRaw.filter(isValidNote);
  if (incomingNotes.length === 0) {
    throw new Error('Dosyada geçerli bir not bulunamadı.');
  }

  const byId = new Map<string, LoveNote>();
  existingNotes.forEach((n) => byId.set(n.id, { ...n }));

  let maxNumber = existingNotes.reduce((max, n) => Math.max(max, n.number), 0);
  let addedCount = 0;
  let updatedFavorites = 0;

  for (const item of incomingNotes) {
    const existing = byId.get(item.id);
    if (existing) {
      if (item.isFavorite && !existing.isFavorite) {
        existing.isFavorite = true;
        updatedFavorites += 1;
      }
      continue;
    }

    // Aynı içerik farklı id ile varsa çoğaltma yapma
    const duplicateText = Array.from(byId.values()).some(
      (n) => n.author === item.author && n.text.trim() === item.text.trim(),
    );
    if (duplicateText) continue;

    maxNumber += 1;
    byId.set(item.id, {
      ...item,
      number: maxNumber,
      isFavorite: Boolean(item.isFavorite),
    });
    addedCount += 1;
  }

  return {
    merged: Array.from(byId.values()),
    addedCount,
    updatedFavorites,
  };
}
