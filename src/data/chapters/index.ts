import type { Chapter, ChapterId, ChapterSlug } from '../../types/course';
import { ch1 } from './ch1';
import { ch2 } from './ch2';
import { ch3 } from './ch3';
import { ch4 } from './ch4';
import { ch5 } from './ch5';
import { ch6 } from './ch6';
import { ch7 } from './ch7';

/**
 * Agrégateur ordonné des 7 chapitres du module SIM (USTHB M2 IV, Dr A. Dahmane).
 */
export const CHAPTERS: Chapter[] = [ch1, ch2, ch3, ch4, ch5, ch6, ch7];

export function getChapterById(id: ChapterId): Chapter | undefined {
  return CHAPTERS.find((chapter) => chapter.id === id);
}

export function getChapterBySlug(slug: ChapterSlug | string): Chapter | undefined {
  return CHAPTERS.find((chapter) => chapter.slug === slug);
}
