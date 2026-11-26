export type AuthorId = 'efe' | 'isil';

export interface LoveNote {
  id: string;
  number: number;
  author: AuthorId;
  text: string;
  moment?: string;
  createdAt: string;
  isFavorite?: boolean;
  isInitial?: boolean;
}

export type ArchiveFilter = 'all' | 'efe' | 'isil' | 'favorites';

export interface NotesBackupPayload {
  version: 1;
  exportedAt: string;
  couple: string;
  notes: LoveNote[];
}
