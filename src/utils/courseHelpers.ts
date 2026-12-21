import type {
  Chapter,
  ChapterId,
  ChapterSlug,
  DifficultyLevel,
  ExerciseCategory,
  ExerciseMasteryStatus,
} from '../types/course';

export interface ChapterStaticInfo {
  id: ChapterId;
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  slug: ChapterSlug;
  shortTitle: string;
  accentVar: string;
}

/**
 * Métadonnées statiques de secours alignées sur les 7 chapitres officiels du module SIM.
 * Garantit que les badges, couleurs et filtres fonctionnent indépendamment des lots de données.
 */
export const CHAPTER_STATIC_LIST: ChapterStaticInfo[] = [
  { id: 'ch1', number: 1, slug: 'introduction', shortTitle: 'Introduction', accentVar: 'var(--ch-1)' },
  { id: 'ch2', number: 2, slug: 'visualisation', shortTitle: 'Visualisation', accentVar: 'var(--ch-2)' },
  { id: 'ch3', number: 3, slug: 'materiel-gpu', shortTitle: 'Matériel GPU', accentVar: 'var(--ch-3)' },
  { id: 'ch4', number: 4, slug: 'modelisation-3d', shortTitle: 'Modélisation 3D', accentVar: 'var(--ch-4)' },
  { id: 'ch5', number: 5, slug: 'parties-cachees', shortTitle: 'Parties cachées', accentVar: 'var(--ch-5)' },
  { id: 'ch6', number: 6, slug: 'eclairement', shortTitle: 'Éclairement', accentVar: 'var(--ch-6)' },
  {
    id: 'ch7',
    number: 7,
    slug: 'modelisation-procedurale',
    shortTitle: 'Procédural & Fractales',
    accentVar: 'var(--ch-7)',
  },
];

export const CHAPTER_STATIC_MAP: Record<ChapterId, ChapterStaticInfo> = CHAPTER_STATIC_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ChapterId, ChapterStaticInfo>,
);

export function getChapterAccentVar(chapterId: ChapterId): string {
  return CHAPTER_STATIC_MAP[chapterId]?.accentVar ?? 'var(--accent-primary)';
}

export function getChapterLabel(chapterId: ChapterId, chapters?: Chapter[]): string {
  const found = chapters?.find((c) => c.id === chapterId);
  if (found) return `Ch.${found.number} · ${found.shortTitle}`;
  const stat = CHAPTER_STATIC_MAP[chapterId];
  return stat ? `Ch.${stat.number} · ${stat.shortTitle}` : chapterId;
}

export function getAdjacentChapters(
  chapters: Chapter[],
  currentId: ChapterId,
): { prev: Chapter | null; next: Chapter | null } {
  const index = chapters.findIndex((ch) => ch.id === currentId);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? chapters[index - 1] : null,
    next: index < chapters.length - 1 ? chapters[index + 1] : null,
  };
}

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

export const DIFFICULTY_TONES: Record<DifficultyLevel, 'success' | 'warning' | 'danger'> = {
  facile: 'success',
  moyen: 'warning',
  difficile: 'danger',
};

export const EXERCISE_CATEGORIES: ExerciseCategory[] = [
  'Question de cours',
  'Calcul & Démonstration',
  'Algorithme & Trace',
  'Comparaison',
  'Code GLSL',
];

export const MASTERY_LABELS: Record<ExerciseMasteryStatus, string> = {
  todo: 'À faire',
  review: 'À revoir',
  mastered: 'Maîtrisé',
};

export function formatTimerMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback ci-dessous
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
