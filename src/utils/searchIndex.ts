import type {
  Chapter,
  CourseExercise,
  FormulaItem,
  QuizQuestion,
  SearchResultItem,
} from '../types/course';

/**
 * Normalise une chaîne pour la recherche (minuscules, sans accents/diacritiques).
 */
export function normalizeSearchText(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Nettoie sommairement la syntaxe RichText / LaTeX pour obtenir un aperçu lisible.
 */
export function cleanRichPreview(raw: string, maxLength = 150): string {
  const cleaned = raw
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, '')
    .replace(/\\vec\{([^}]+)\}/g, '$1')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}

export function buildSearchIndex(
  chapters: Chapter[],
  quizzes: QuizQuestion[],
  exercises: CourseExercise[],
  formulas: FormulaItem[],
): SearchResultItem[] {
  const items: SearchResultItem[] = [];

  for (const ch of chapters) {
    items.push({
      id: `search-ch-${ch.id}`,
      kind: 'chapter',
      chapterId: ch.id,
      title: `Chapitre ${ch.number} : ${ch.title}`,
      snippet: ch.subtitle,
      href: `/cours/${ch.slug}`,
      searchText: normalizeSearchText(
        `chapitre ${ch.number} ${ch.title} ${ch.shortTitle} ${ch.subtitle} ${ch.keywords.join(' ')} ${ch.objectives.join(' ')}`,
      ),
    });

    items.push({
      id: `search-lab-${ch.lab.labId}`,
      kind: 'lab',
      chapterId: ch.id,
      title: `Laboratoire Ch.${ch.number} — ${ch.lab.title}`,
      snippet: ch.lab.subtitle,
      href: `/cours/${ch.slug}#laboratoire`,
      searchText: normalizeSearchText(
        `laboratoire simulation interactif ${ch.lab.title} ${ch.lab.subtitle} ${ch.lab.objectives.join(' ')} ${ch.shortTitle}`,
      ),
    });

    for (const sec of ch.sections) {
      const blockText = sec.blocks
        .map((block) => {
          switch (block.type) {
            case 'paragraph':
              return block.text;
            case 'list':
              return `${block.title ?? ''} ${block.items.join(' ')}`;
            case 'formula':
              return `${block.title} ${block.latex} ${block.note ?? ''}`;
            case 'table':
              return `${block.caption} ${block.headers.join(' ')}`;
            case 'code':
              return `${block.title} ${block.caption ?? ''}`;
            case 'callout':
              return `${block.title} ${block.body.join(' ')}`;
            case 'diagram':
              return `${block.title} ${block.caption}`;
            case 'steps':
              return `${block.title ?? ''} ${block.steps.map((s) => `${s.label} ${s.detail}`).join(' ')}`;
          }
        })
        .join(' ');

      items.push({
        id: `search-sec-${sec.id}`,
        kind: 'section',
        chapterId: ch.id,
        title: sec.title,
        snippet: sec.summary ? cleanRichPreview(sec.summary) : cleanRichPreview(blockText),
        href: `/cours/${ch.slug}#${sec.id}`,
        searchText: normalizeSearchText(
          `${sec.title} ${sec.summary ?? ''} ${sec.slideRange ?? ''} ${cleanRichPreview(blockText, 400)}`,
        ),
      });
    }
  }

  for (const formula of formulas) {
    items.push({
      id: `search-f-${formula.id}`,
      kind: 'formula',
      chapterId: formula.chapterId,
      title: formula.title,
      snippet: `${formula.category} — ${cleanRichPreview(formula.whenToUse)}`,
      href: `/formulaire?chapitre=${formula.chapterId}#${formula.id}`,
      searchText: normalizeSearchText(
        `formule equation ${formula.title} ${formula.category} ${formula.whenToUse} ${formula.latex}`,
      ),
    });
  }

  for (const ex of exercises) {
    items.push({
      id: `search-ex-${ex.id}`,
      kind: 'exercise',
      chapterId: ex.chapterId,
      title: `Ex. ${ex.number} — ${ex.title}`,
      snippet: `${ex.category} · ${cleanRichPreview(ex.prompt)}`,
      href: `/exercices?chapitre=${ex.chapterId}#${ex.id}`,
      searchText: normalizeSearchText(
        `exercice ${ex.number} ${ex.title} ${ex.category} ${ex.difficulty} ${cleanRichPreview(ex.prompt, 260)}`,
      ),
    });
  }

  for (const q of quizzes) {
    items.push({
      id: `search-q-${q.id}`,
      kind: 'quiz',
      chapterId: q.chapterId,
      title: cleanRichPreview(q.prompt, 92),
      snippet: cleanRichPreview(q.explanation, 130),
      href: `/quiz?chapitre=${q.chapterId}&q=${q.id}`,
      searchText: normalizeSearchText(
        `quiz qcm ${cleanRichPreview(q.prompt, 220)} ${q.tags?.join(' ') ?? ''} ${cleanRichPreview(q.explanation, 160)}`,
      ),
    });
  }

  return items;
}

const KIND_WEIGHT: Record<SearchResultItem['kind'], number> = {
  chapter: 30,
  lab: 24,
  section: 20,
  formula: 16,
  exercise: 12,
  quiz: 8,
};

export function searchItems(
  index: SearchResultItem[],
  query: string,
  limit = 32,
): SearchResultItem[] {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) {
    return index.filter((item) => item.kind === 'chapter' || item.kind === 'lab').slice(0, 14);
  }

  const tokens = normQuery.split(' ').filter(Boolean);
  const scored: Array<{ item: SearchResultItem; score: number }> = [];

  for (const item of index) {
    let matchesAll = true;
    for (const token of tokens) {
      if (!item.searchText.includes(token)) {
        matchesAll = false;
        break;
      }
    }
    if (!matchesAll) continue;

    const normTitle = normalizeSearchText(item.title);
    let score = KIND_WEIGHT[item.kind];

    if (normTitle === normQuery) score += 60;
    else if (normTitle.startsWith(normQuery)) score += 40;
    else if (normTitle.includes(normQuery)) score += 25;

    for (const token of tokens) {
      if (normTitle.includes(token)) score += 10;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}
