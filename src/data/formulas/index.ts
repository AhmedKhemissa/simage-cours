import type { ChapterId, FormulaItem } from '../../types/course';
import { formulasCh1 } from './ch1';
import { formulasCh2 } from './ch2';
import { formulasCh3 } from './ch3';
import { formulasCh4 } from './ch4';
import { formulasCh5 } from './ch5';
import { formulasCh6 } from './ch6';
import { formulasCh7 } from './ch7';

/**
 * Agrégateur consolidé des formules et matrices du formulaire de révision.
 */
export const ALL_FORMULAS: FormulaItem[] = [
  ...formulasCh1,
  ...formulasCh2,
  ...formulasCh3,
  ...formulasCh4,
  ...formulasCh5,
  ...formulasCh6,
  ...formulasCh7,
];

export function getFormulasByChapter(chapterId: ChapterId): FormulaItem[] {
  return ALL_FORMULAS.filter((f) => f.chapterId === chapterId);
}
