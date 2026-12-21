import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ChapterId,
  ExerciseMasteryStatus,
  MockExamRecord,
  UserProgress,
} from '../types/course';
import {
  loadProgress,
  PROGRESS_STORAGE_KEY,
  resetProgressStorage,
  saveProgress,
} from '../utils/storage';

export interface ProgressContextValue {
  progress: UserProgress;
  setChapterCompleted: (chapterId: ChapterId, completed: boolean) => void;
  toggleChapterCompleted: (chapterId: ChapterId) => void;
  markSectionVisited: (chapterId: ChapterId, sectionId: string) => void;
  recordQuizAnswer: (questionId: string, isCorrect: boolean) => void;
  addMockExamRecord: (record: MockExamRecord) => void;
  setExerciseStatus: (exerciseId: string, status: ExerciseMasteryStatus) => void;
  setExerciseDraft: (exerciseId: string, draft: string) => void;
  toggleBookmarkFormula: (formulaId: string) => void;
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Synchronisation inter-onglets
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === PROGRESS_STORAGE_KEY || event.key === null) {
        setProgress(loadProgress());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setChapterCompleted = useCallback((chapterId: ChapterId, completed: boolean) => {
    setProgress((prev) => {
      const current = prev.chaptersRead[chapterId];
      return {
        ...prev,
        chaptersRead: {
          ...prev.chaptersRead,
          [chapterId]: {
            ...current,
            completed,
            lastVisitedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const toggleChapterCompleted = useCallback((chapterId: ChapterId) => {
    setProgress((prev) => {
      const current = prev.chaptersRead[chapterId];
      return {
        ...prev,
        chaptersRead: {
          ...prev.chaptersRead,
          [chapterId]: {
            ...current,
            completed: !current.completed,
            lastVisitedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const markSectionVisited = useCallback((chapterId: ChapterId, sectionId: string) => {
    setProgress((prev) => {
      const current = prev.chaptersRead[chapterId];
      if (!current) return prev;
      const alreadyVisited = current.sectionsVisited.includes(sectionId);
      const now = new Date().toISOString();
      if (alreadyVisited && current.lastVisitedAt) {
        return prev;
      }
      return {
        ...prev,
        chaptersRead: {
          ...prev.chaptersRead,
          [chapterId]: {
            ...current,
            sectionsVisited: alreadyVisited
              ? current.sectionsVisited
              : [...current.sectionsVisited, sectionId],
            lastVisitedAt: now,
          },
        },
      };
    });
  }, []);

  const recordQuizAnswer = useCallback((questionId: string, isCorrect: boolean) => {
    setProgress((prev) => {
      const existing = prev.quizStats[questionId];
      return {
        ...prev,
        quizStats: {
          ...prev.quizStats,
          [questionId]: {
            attempts: (existing?.attempts ?? 0) + 1,
            correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
            lastCorrect: isCorrect,
            lastAnsweredAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const addMockExamRecord = useCallback((record: MockExamRecord) => {
    setProgress((prev) => ({
      ...prev,
      mockExamHistory: [record, ...prev.mockExamHistory].slice(0, 25),
    }));
  }, []);

  const setExerciseStatus = useCallback((exerciseId: string, status: ExerciseMasteryStatus) => {
    setProgress((prev) => ({
      ...prev,
      exerciseStatus: {
        ...prev.exerciseStatus,
        [exerciseId]: status,
      },
    }));
  }, []);

  const setExerciseDraft = useCallback((exerciseId: string, draft: string) => {
    setProgress((prev) => {
      if (prev.exerciseDrafts[exerciseId] === draft) return prev;
      const nextDrafts = { ...prev.exerciseDrafts };
      if (!draft.trim()) {
        delete nextDrafts[exerciseId];
      } else {
        nextDrafts[exerciseId] = draft;
      }
      return {
        ...prev,
        exerciseDrafts: nextDrafts,
      };
    });
  }, []);

  const toggleBookmarkFormula = useCallback((formulaId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedFormulas.includes(formulaId);
      return {
        ...prev,
        bookmarkedFormulas: exists
          ? prev.bookmarkedFormulas.filter((id) => id !== formulaId)
          : [...prev.bookmarkedFormulas, formulaId],
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      setChapterCompleted,
      toggleChapterCompleted,
      markSectionVisited,
      recordQuizAnswer,
      addMockExamRecord,
      setExerciseStatus,
      setExerciseDraft,
      toggleBookmarkFormula,
      resetAllProgress,
    }),
    [
      progress,
      setChapterCompleted,
      toggleChapterCompleted,
      markSectionVisited,
      recordQuizAnswer,
      addMockExamRecord,
      setExerciseStatus,
      setExerciseDraft,
      toggleBookmarkFormula,
      resetAllProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress doit être utilisé à l’intérieur de <ProgressProvider>.');
  }
  return ctx;
}
