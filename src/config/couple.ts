import type { AuthorId } from '../types/note';

/**
 * Çift ayarları ve tema kimliği.
 * Bu dosyadaki değerleri değiştirerek isimleri, alt başlığı ve başlangıç tarihini kolayca güncelleyebilirsiniz.
 */
export const COUPLE_CONFIG = {
  /** Üst kısımda görünen ana başlık */
  title: 'Efe & Işıl',

  /** Başlığın altındaki şiirsel alt başlık */
  subtitle: 'Bizi biz yapan küçük ışıklar',

  /** İlişki başlangıç tarihi (YYYY-AA-GG formatında - 2026-11-27 itibarıyla 130 gün) */
  startDate: '2026-07-20',

  /** Eşlerin isimleri, imza kalıpları ve ışık renkleri */
  authors: {
    isil: {
      id: 'isil' as AuthorId,
      name: 'Işıl',
      signature: "Işıl'dan Efe'ye",
      orbColor: '#E8B86D',
      orbGlow: '#F5D69E',
      /** Açılan pamuklu kağıt üzerinde yüksek okunurluk için sıcak kehribar mürekkep */
      paperInk: '#9A6B26',
    },
    efe: {
      id: 'efe' as AuthorId,
      name: 'Efe',
      signature: "Efe'den Işıl'a",
      orbColor: '#89A8C2',
      orbGlow: '#B8D0E3',
      /** Açılan pamuklu kağıt üzerinde yüksek okunurluk için dumanlı gece mavisi mürekkep */
      paperInk: '#4A6B87',
    },
  },

  /** İkincil vurgu ve mum mühür rengi */
  accentColor: '#B86B63',

  /** Çiftin şarkısı ve plak etiketi bilgileri */
  song: {
    artist: 'İsmail YK',
    title: 'Seviyorum Seni',
    editionLabel: 'Özel Baskı · 33⅓ RPM',
    youtubeId: 'rUKMIsDOT4Y',
    youtubeUrl: 'https://www.youtube.com/watch?v=rUKMIsDOT4Y',
    spotifyUrl: 'https://open.spotify.com/search/%C4%B0smail%20YK%20Seviyorum%20Seni',
  },
} as const;

/**
 * Başlangıç tarihinden bugüne kadar geçen gün sayısını yerel takvime göre hesaplar.
 */
export function getDaysTogether(startDateStr: string = COUPLE_CONFIG.startDate): number {
  const [year, month, day] = startDateStr.split('-').map(Number);
  if (!year || !month || !day) return 1;

  const start = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffMs = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}
