import katex from 'katex';
import { CHAPTERS } from '../src/data/chapters/index';
import { ALL_QUIZZES } from '../src/data/quizzes/index';
import { ALL_EXERCISES } from '../src/data/exercises/index';
import { ALL_FORMULAS } from '../src/data/formulas/index';
import type { ChapterId, ContentBlock } from '../src/types/course';

const CHAPTER_IDS: ChapterId[] = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'];

const errors: string[] = [];
let latexChecked = 0;

function checkPureLatex(expr: string, context: string, displayMode = true) {
  if (!expr || !expr.trim()) {
    errors.push(`[LATEX VIDE] ${context}`);
    return;
  }
  if (expr.includes('$')) {
    errors.push(`[LATEX CONTIENT $] ${context}: ${expr.slice(0, 80)}`);
    return;
  }
  try {
    katex.renderToString(expr, { displayMode, throwOnError: true, strict: 'warn' });
    latexChecked += 1;
  } catch (err) {
    errors.push(`[LATEX ERREUR] ${context}: ${err instanceof Error ? err.message : String(err)} | expr=${expr.slice(0, 120)}`);
  }
}

function checkRichText(text: string, context: string) {
  if (typeof text !== 'string') return;
  // Extract $$...$$ first, then $...$
  let i = 0;
  let remaining = '';
  while (i < text.length) {
    if (text[i] === '$' && text[i + 1] === '$') {
      const end = text.indexOf('$$', i + 2);
      if (end === -1) {
        errors.push(`[RICHTEXT $$ NON FERMÉ] ${context}: ${text.slice(i, i + 60)}`);
        return;
      }
      const expr = text.slice(i + 2, end).trim();
      try {
        katex.renderToString(expr, { displayMode: true, throwOnError: true, strict: 'warn' });
        latexChecked += 1;
      } catch (err) {
        errors.push(`[RICHTEXT $$ ERREUR] ${context}: ${err instanceof Error ? err.message : String(err)} | expr=${expr.slice(0, 100)}`);
      }
      i = end + 2;
    } else {
      remaining += text[i];
      i += 1;
    }
  }
  // Remove inline code `...` before parsing $...$
  const withoutCode = remaining.replace(/`[^`]*`/g, '');
  let j = 0;
  while (j < withoutCode.length) {
    if (withoutCode[j] === '$' && withoutCode[j - 1] !== '\\') {
      const end = withoutCode.indexOf('$', j + 1);
      if (end === -1) {
        errors.push(`[RICHTEXT $ NON FERMÉ] ${context}: ${withoutCode.slice(j, j + 60)}`);
        return;
      }
      const expr = withoutCode.slice(j + 1, end).trim();
      if (expr.length > 0) {
        try {
          katex.renderToString(expr, { displayMode: false, throwOnError: true, strict: 'warn' });
          latexChecked += 1;
        } catch (err) {
          errors.push(`[RICHTEXT $ ERREUR] ${context}: ${err instanceof Error ? err.message : String(err)} | expr=${expr.slice(0, 100)}`);
        }
      }
      j = end + 1;
    } else {
      j += 1;
    }
  }
}

function checkBlock(block: ContentBlock, context: string) {
  switch (block.type) {
    case 'paragraph':
      checkRichText(block.text, `${context}.paragraph`);
      break;
    case 'list':
      if (block.title) checkRichText(block.title, `${context}.list.title`);
      block.items.forEach((item, idx) => checkRichText(item, `${context}.list[${idx}]`));
      break;
    case 'formula':
      checkPureLatex(block.latex, `${context}.formula(${block.title})`, true);
      if (block.note) checkRichText(block.note, `${context}.formula.note`);
      block.variables?.forEach((v, idx) => {
        checkPureLatex(v.symbol, `${context}.formula.var[${idx}].symbol`, false);
        checkRichText(v.meaning, `${context}.formula.var[${idx}].meaning`);
      });
      break;
    case 'table':
      checkRichText(block.caption, `${context}.table.caption`);
      block.headers.forEach((h, idx) => checkRichText(h, `${context}.table.header[${idx}]`));
      block.rows.forEach((row, r) => {
        if (row.length !== block.headers.length) {
          errors.push(`[TABLE COLONNES] ${context}.row[${r}] a ${row.length} cellules pour ${block.headers.length} en-têtes`);
        }
        row.forEach((cell, c) => checkRichText(cell, `${context}.table[${r}][${c}]`));
      });
      break;
    case 'code':
      if (!block.code.trim()) errors.push(`[CODE VIDE] ${context}`);
      if (block.caption) checkRichText(block.caption, `${context}.code.caption`);
      break;
    case 'callout':
      block.body.forEach((p, idx) => checkRichText(p, `${context}.callout[${idx}]`));
      if (block.latex) checkPureLatex(block.latex, `${context}.callout.latex`, true);
      break;
    case 'diagram':
      checkRichText(block.caption, `${context}.diagram(${block.diagramId}).caption`);
      break;
    case 'steps':
      if (block.title) checkRichText(block.title, `${context}.steps.title`);
      block.steps.forEach((st, idx) => {
        checkRichText(st.label, `${context}.steps[${idx}].label`);
        checkRichText(st.detail, `${context}.steps[${idx}].detail`);
        if (st.latex) checkPureLatex(st.latex, `${context}.steps[${idx}].latex`, true);
      });
      break;
  }
}

// 1. Chapters check
if (CHAPTERS.length !== 7) {
  errors.push(`Attendu 7 chapitres, trouvé ${CHAPTERS.length}`);
}

const sectionIds = new Set<string>();
const diagramIdsUsed = new Set<string>();

for (const ch of CHAPTERS) {
  if (ch.sections.length === 0) errors.push(`Chapitre ${ch.id} sans section`);
  ch.objectives.forEach((o, i) => checkRichText(o, `${ch.id}.objectives[${i}]`));
  ch.examChecklist.forEach((e, i) => checkRichText(e, `${ch.id}.examChecklist[${i}]`));
  for (const sec of ch.sections) {
    if (sectionIds.has(sec.id)) errors.push(`Section ID dupliqué: ${sec.id}`);
    sectionIds.add(sec.id);
    if (sec.summary) checkRichText(sec.summary, `${sec.id}.summary`);
    sec.blocks.forEach((b, idx) => {
      if (b.type === 'diagram') diagramIdsUsed.add(b.diagramId);
      checkBlock(b, `${sec.id}.blocks[${idx}]`);
    });
  }
}

// 2. Quizzes check
if (ALL_QUIZZES.length !== 140) {
  errors.push(`Attendu 140 quiz, trouvé ${ALL_QUIZZES.length}`);
}
const quizIds = new Set<string>();
for (const chId of CHAPTER_IDS) {
  const list = ALL_QUIZZES.filter((q) => q.chapterId === chId);
  if (list.length !== 20) errors.push(`Chapitre ${chId}: attendu 20 quiz, trouvé ${list.length}`);
}
for (const q of ALL_QUIZZES) {
  if (quizIds.has(q.id)) errors.push(`Quiz ID dupliqué: ${q.id}`);
  quizIds.add(q.id);
  const expectedLen = q.type === 'true-false' ? 2 : 4;
  if (q.options.length !== expectedLen) {
    errors.push(`Quiz ${q.id} (${q.type}): attendu ${expectedLen} options, trouvé ${q.options.length}`);
  }
  if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
    errors.push(`Quiz ${q.id}: correctIndex=${q.correctIndex} hors bornes [0..${q.options.length - 1}]`);
  }
  checkRichText(q.prompt, `${q.id}.prompt`);
  q.options.forEach((opt, i) => checkRichText(opt, `${q.id}.options[${i}]`));
  checkRichText(q.explanation, `${q.id}.explanation`);
}

// 3. Exercises check
if (ALL_EXERCISES.length !== 63) {
  errors.push(`Attendu 63 exercices, trouvé ${ALL_EXERCISES.length}`);
}
const exIds = new Set<string>();
for (const chId of CHAPTER_IDS) {
  const list = ALL_EXERCISES.filter((e) => e.chapterId === chId);
  if (list.length !== 9) errors.push(`Chapitre ${chId}: attendu 9 exercices, trouvé ${list.length}`);
}
for (const ex of ALL_EXERCISES) {
  if (exIds.has(ex.id)) errors.push(`Exercice ID dupliqué: ${ex.id}`);
  exIds.add(ex.id);
  checkRichText(ex.prompt, `${ex.id}.prompt`);
  ex.subQuestions?.forEach((sq, i) => checkRichText(sq, `${ex.id}.subQuestions[${i}]`));
  if (ex.givenLatex) checkPureLatex(ex.givenLatex, `${ex.id}.givenLatex`, true);
  if (ex.dataTable) {
    checkRichText(ex.dataTable.caption, `${ex.id}.dataTable.caption`);
    ex.dataTable.headers.forEach((h, i) => checkRichText(h, `${ex.id}.dataTable.headers[${i}]`));
    ex.dataTable.rows.forEach((r, ri) =>
      r.forEach((c, ci) => checkRichText(c, `${ex.id}.dataTable[${ri}][${ci}]`)),
    );
  }
  checkRichText(ex.hint, `${ex.id}.hint`);
  ex.solution.forEach((st, i) => {
    if (st.heading) checkRichText(st.heading, `${ex.id}.solution[${i}].heading`);
    checkRichText(st.text, `${ex.id}.solution[${i}].text`);
    if (st.latex) checkPureLatex(st.latex, `${ex.id}.solution[${i}].latex`, true);
  });
  if (ex.keyTakeaway) checkRichText(ex.keyTakeaway, `${ex.id}.keyTakeaway`);
}

// 4. Formulas check
const fIds = new Set<string>();
for (const chId of CHAPTER_IDS) {
  const list = ALL_FORMULAS.filter((f) => f.chapterId === chId);
  if (list.length < 4) errors.push(`Chapitre ${chId}: trop peu de formules (${list.length})`);
}
for (const f of ALL_FORMULAS) {
  if (fIds.has(f.id)) errors.push(`Formule ID dupliqué: ${f.id}`);
  fIds.add(f.id);
  checkPureLatex(f.latex, `${f.id}.latex`, true);
  checkRichText(f.whenToUse, `${f.id}.whenToUse`);
  f.variables?.forEach((v, i) => {
    checkPureLatex(v.symbol, `${f.id}.var[${i}].symbol`, false);
    checkRichText(v.meaning, `${f.id}.var[${i}].meaning`);
  });
}

console.log('=== RÉSUMÉ DE VALIDATION DES DONNÉES SIM ===');
console.log(`Chapitres       : ${CHAPTERS.length} / 7 (${sectionIds.size} sections)`);
console.log(`Schémas utilisés: ${diagramIdsUsed.size} / 21`);
console.log(`Quiz            : ${ALL_QUIZZES.length} / 140`);
console.log(`Exercices       : ${ALL_EXERCISES.length} / 63`);
console.log(`Formules        : ${ALL_FORMULAS.length}`);
console.log(`Maths KaTeX OK  : ${latexChecked} expressions validées`);
console.log(`Erreurs         : ${errors.length}`);

if (errors.length > 0) {
  console.error('\n--- ERREURS DÉTECTÉES ---');
  for (const e of errors.slice(0, 50)) console.error(' •', e);
  throw new Error(`${errors.length} erreur(s) de validation détectée(s).`);
}
console.log('\n✅ VALIDATION 100 % RÉUSSIE !');
