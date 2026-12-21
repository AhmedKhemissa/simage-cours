import type { ChapterId, UserProgress } from '../types/course';

export const PROGRESS_STORAGE_KEY = 'sim-usthb-progress-v1';

const ALL_CHAPTER_IDS: ChapterId[] = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'];

export function createInitialProgress(): UserProgress {
  const chaptersRead = {} as UserProgress['chaptersRead'];
  for (const id of ALL_CHAPTER_IDS) {
    chaptersRead[id] = {
      completed: false,
      sectionsVisited: [],
    };
  }

  return {
    version: 1,
    chaptersRead,
    quizStats: {},
    mockExamHistory: [],
    exerciseStatus: {},
    exerciseDrafts: {},
    bookmarkedFormulas: [],
  };
}

export function loadProgress(): UserProgress {
  const fallback = createInitialProgress();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (!parsed || parsed.version !== 1) return fallback;

    const mergedChaptersRead = { ...fallback.chaptersRead };
    if (parsed.chaptersRead && typeof parsed.chaptersRead === 'object') {
      for (const id of ALL_CHAPTER_IDS) {
        const entry = parsed.chaptersRead[id];
        if (entry && typeof entry === 'object') {
          mergedChaptersRead[id] = {
            completed: Boolean(entry.completed),
            sectionsVisited: Array.isArray(entry.sectionsVisited)
              ? entry.sectionsVisited.filter((s): s is string => typeof s === 'string')
              : [],
            lastVisitedAt: typeof entry.lastVisitedAt === 'string' ? entry.lastVisitedAt : undefined,
          };
        }
      }
    }

    return {
      version: 1,
      chaptersRead: mergedChaptersRead,
      quizStats:
        parsed.quizStats && typeof parsed.quizStats === 'object' ? parsed.quizStats : {},
      mockExamHistory: Array.isArray(parsed.mockExamHistory) ? parsed.mockExamHistory : [],
      exerciseStatus:
        parsed.exerciseStatus && typeof parsed.exerciseStatus === 'object'
          ? parsed.exerciseStatus
          : {},
      exerciseDrafts:
        parsed.exerciseDrafts && typeof parsed.exerciseDrafts === 'object'
          ? parsed.exerciseDrafts
          : {},
      bookmarkedFormulas: Array.isArray(parsed.bookmarkedFormulas)
        ? parsed.bookmarkedFormulas.filter((f): f is string => typeof f === 'string')
        : [],
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress: UserProgress): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function resetProgressStorage(): UserProgress {
  const fresh = createInitialProgress();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignorer
    }
  }
  return fresh;
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}
