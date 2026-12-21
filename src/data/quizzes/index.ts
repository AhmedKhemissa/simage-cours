import type { ChapterId, QuizQuestion } from '../../types/course';
import { quizzesCh1 } from './ch1';
import { quizzesCh2 } from './ch2';
import { quizzesCh3 } from './ch3';
import { quizzesCh4 } from './ch4';
import { quizzesCh5 } from './ch5';
import { quizzesCh6 } from './ch6';
import { quizzesCh7 } from './ch7';

/**
 * Agrégateur des 140 questions de quiz (20 par chapitre).
 */
export const ALL_QUIZZES: QuizQuestion[] = [
  ...quizzesCh1,
  ...quizzesCh2,
  ...quizzesCh3,
  ...quizzesCh4,
  ...quizzesCh5,
  ...quizzesCh6,
  ...quizzesCh7,
];

export function getQuizzesByChapter(chapterId: ChapterId): QuizQuestion[] {
  return ALL_QUIZZES.filter((q) => q.chapterId === chapterId);
}
