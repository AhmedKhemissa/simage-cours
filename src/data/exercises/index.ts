import type { ChapterId, CourseExercise } from '../../types/course';
import { exercisesCh1 } from './ch1';
import { exercisesCh2 } from './ch2';
import { exercisesCh3 } from './ch3';
import { exercisesCh4 } from './ch4';
import { exercisesCh5 } from './ch5';
import { exercisesCh6 } from './ch6';
import { exercisesCh7 } from './ch7';

/**
 * Agrégateur des 63 exercices et questions de cours (9 par chapitre).
 */
export const ALL_EXERCISES: CourseExercise[] = [
  ...exercisesCh1,
  ...exercisesCh2,
  ...exercisesCh3,
  ...exercisesCh4,
  ...exercisesCh5,
  ...exercisesCh6,
  ...exercisesCh7,
];

export function getExercisesByChapter(chapterId: ChapterId): CourseExercise[] {
  return ALL_EXERCISES.filter((ex) => ex.chapterId === chapterId);
}
