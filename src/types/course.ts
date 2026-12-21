// src/types/course.ts

/** Identifiants canoniques des 7 chapitres du module SIM (USTHB M2 IV). */
export type ChapterId = 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7';

/** Slugs URL propres pour le routage SPA (sans collision avec les ancres #id). */
export type ChapterSlug =
  | 'introduction'
  | 'visualisation'
  | 'materiel-gpu'
  | 'modelisation-3d'
  | 'parties-cachees'
  | 'eclairement'
  | 'modelisation-procedurale';

/** Identifiants des 7 laboratoires visuels interactifs (1 par chapitre). */
export type LabId =
  | 'lab-ch1-scene-pipeline'
  | 'lab-ch2-transform-projection'
  | 'lab-ch3-raster-gpu'
  | 'lab-ch4-mesh-quadtree'
  | 'lab-ch5-zbuffer-bsp'
  | 'lab-ch6-phong-raytracing'
  | 'lab-ch7-fractals-mandelbrot';

/** Identifiants des schémas SVG pédagogiques enregistrés dans DiagramRegistry.tsx. */
export type DiagramId =
  | 'ch1-disciplines-cycle'
  | 'ch1-scene-to-image'
  | 'ch1-pipeline-steps'
  | 'ch2-viewing-pipeline'
  | 'ch2-camera-frame'
  | 'ch2-projections-compare'
  | 'ch3-gpu-pipeline'
  | 'ch3-vao-vbo-ibo'
  | 'ch3-supersampling-grid'
  | 'ch4-polygon-tables'
  | 'ch4-normal-ccw'
  | 'ch4-csg-quadtree'
  | 'ch5-backface-zbuffer'
  | 'ch5-depth-sort-cycle'
  | 'ch5-bsp-tree'
  | 'ch6-phong-vectors'
  | 'ch6-snell-descartes'
  | 'ch6-ray-tracing-tree'
  | 'ch7-koch-construction'
  | 'ch7-mandelbrot-julia-map'
  | 'ch7-shape-grammar';

/** Variantes des encadrés pédagogiques. */
export type CalloutVariant = 'remember' | 'exam' | 'example' | 'note';

/** Langages pris en charge par le composant CodeBlock. */
export type CodeLanguage = 'glsl' | 'pseudocode' | 'cpp' | 'math';

/** Niveaux de difficulté normalisés (Quiz & Exercices). */
export type DifficultyLevel = 'facile' | 'moyen' | 'difficile';

/** Catégories d'exercices et questions de cours. */
export type ExerciseCategory =
  | 'Question de cours'
  | 'Calcul & Démonstration'
  | 'Algorithme & Trace'
  | 'Comparaison'
  | 'Code GLSL';

/** Statut d'auto-évaluation étudiant sur un exercice. */
export type ExerciseMasteryStatus = 'todo' | 'review' | 'mastered';

/** Légende d'une variable dans un bloc de formule ou une fiche du formulaire. */
export interface FormulaVariable {
  /** Symbole LaTeX sans délimiteurs $, ex: "\\vec{N}" ou "k_d". */
  symbol: string;
  /** Signification claire en français (supporte RichText inline $...$). */
  meaning: string;
}

/**
 * Union discriminée des blocs de contenu d'une section de cours.
 * Tous les champs texte supportent la syntaxe RichText :
 * - `$...$` (LaTeX inline) et `$$...$$` (LaTeX display)
 * - `**gras**`, `*italique*`, `` `code` ``
 */
export type ContentBlock =
  | {
      type: 'paragraph';
      text: string;
    }
  | {
      type: 'list';
      ordered?: boolean;
      title?: string;
      items: string[];
    }
  | {
      type: 'formula';
      id?: string;
      title: string;
      /** Expression LaTeX pure (SANS délimiteurs $$). Utiliser String.raw`...`. */
      latex: string;
      variables?: FormulaVariable[];
      note?: string;
    }
  | {
      type: 'table';
      id?: string;
      caption: string;
      headers: string[];
      rows: string[][];
      /** Si true, la 1re cellule de chaque ligne est rendue en <th scope="row"> sticky. */
      stickyFirstCol?: boolean;
    }
  | {
      type: 'code';
      language: CodeLanguage;
      title: string;
      code: string;
      caption?: string;
      /** Numéros de lignes (base 1) à mettre en évidence. */
      highlightLines?: number[];
    }
  | {
      type: 'callout';
      variant: CalloutVariant;
      title: string;
      /** Paragraphes ou points de l'encadré (RichText). */
      body: string[];
      /** Formule LaTeX display optionnelle (SANS délimiteurs $$). */
      latex?: string;
    }
  | {
      type: 'diagram';
      diagramId: DiagramId;
      title: string;
      caption: string;
      slideRef?: string;
    }
  | {
      type: 'steps';
      title?: string;
      steps: Array<{
        label: string;
        detail: string;
        /** Formule LaTeX display optionnelle (SANS délimiteurs $$). */
        latex?: string;
      }>;
    };

/** Section thématique d'un chapitre (ancre du sommaire scrollspy). */
export interface ChapterSection {
  /** ID HTML unique dans le chapitre, kebab-case (ex: "ch2-coordonnees-homogenes"). */
  id: string;
  title: string;
  /** Référence exacte aux diapositives du PDF source (ex: "Diapositives 11–14"). */
  slideRange?: string;
  /** Phrase d'accroche facultative affichée sous le titre de section. */
  summary?: string;
  blocks: ContentBlock[];
}

/** Métadonnées du laboratoire interactif associé à un chapitre. */
export interface ChapterLabMeta {
  labId: LabId;
  title: string;
  subtitle: string;
  slideRefs: string;
  objectives: string[];
}

/** Structure complète d'un chapitre du cours. */
export interface Chapter {
  id: ChapterId;
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  slug: ChapterSlug;
  title: string;
  /** Libellé court pour la barre latérale, les filtres et le pipeline d'accueil. */
  shortTitle: string;
  subtitle: string;
  sourcePdf: string;
  slideCount: number;
  estimatedMinutes: number;
  /** Mots-clés de synthèse pour la carte du tableau de bord et la recherche. */
  keywords: string[];
  /** Objectifs d'apprentissage en tête de chapitre. */
  objectives: string[];
  /** Points clés incontournables pour l'examen (encadré de fin de chapitre). */
  examChecklist: string[];
  /** Laboratoire interactif embarqué automatiquement dans sa section dédiée. */
  lab: ChapterLabMeta;
  sections: ChapterSection[];
}

/** Question de quiz (20 par chapitre = 140 au total). */
export interface QuizQuestion {
  /** Convention stricte : "q-ch1-01" .. "q-ch7-20". */
  id: string;
  chapterId: ChapterId;
  type: 'mcq' | 'true-false' | 'calculation';
  difficulty: DifficultyLevel;
  /** Énoncé (supporte RichText inline/display LaTeX et `code`). */
  prompt: string;
  /** Extrait GLSL ou pseudo-code optionnel affiché sous l'énoncé. */
  codeSnippet?: {
    language: CodeLanguage;
    code: string;
  };
  /**
   * Propositions de réponse (supportent RichText LaTeX).
   * - true-false : exactement ['Vrai', 'Faux']
   * - mcq / calculation : exactement 4 propositions
   */
  options: string[];
  /** Index 0-based de la bonne réponse dans `options`. */
  correctIndex: number;
  /** Explication pédagogique détaillée avec formules LaTeX. */
  explanation: string;
  slideRef?: string;
  tags?: string[];
}

/** Étape d'un corrigé détaillé d'exercice. */
export interface ExerciseSolutionStep {
  heading?: string;
  /** Texte explicatif (RichText). */
  text: string;
  /** Formule LaTeX display optionnelle (SANS délimiteurs $$). */
  latex?: string;
  code?: {
    language: CodeLanguage;
    content: string;
  };
}

/** Exercice ou question de cours (9 par chapitre = 63 au total). */
export interface CourseExercise {
  /** Convention stricte : "ex-ch1-01" .. "ex-ch7-09". */
  id: string;
  chapterId: ChapterId;
  /** Numéro de 1 à 9 dans le chapitre. */
  number: number;
  title: string;
  category: ExerciseCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  /** Énoncé principal (RichText). */
  prompt: string;
  /** Sous-questions numérotées (a, b, c ou 1, 2, 3) optionnelles (RichText). */
  subQuestions?: string[];
  /** Données mathématiques ou matrices de départ (LaTeX display sans $$). */
  givenLatex?: string;
  /** Code de départ éventuel (ex. shader GLSL ou pseudo-code à analyser/modifier). */
  codeSnippet?: {
    language: CodeLanguage;
    code: string;
  };
  /** Tableau de données d'entrée éventuel. */
  dataTable?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  /** Indice progressif masqué dans un <details> natif (RichText). */
  hint: string;
  /** Corrigé complet étape par étape masqué dans un <details> natif. */
  solution: ExerciseSolutionStep[];
  /** Synthèse / erreur classique à éviter. */
  keyTakeaway?: string;
  slideRef?: string;
}

/** Entrée du Formulaire de révision consolidé. */
export interface FormulaItem {
  /** Convention stricte : "f-ch2-01", etc. */
  id: string;
  chapterId: ChapterId;
  /** Sous-thème (ex: "Transformations 3D", "Modèle de Phong", "Dimension fractale"). */
  category: string;
  title: string;
  /** Expression LaTeX pure (SANS délimiteurs $$). */
  latex: string;
  variables?: FormulaVariable[];
  /** Indication concise sur le contexte d'utilisation à l'examen. */
  whenToUse: string;
  slideRef?: string;
  isExamEssential?: boolean;
}

/** Statistiques de réponse sur une question de quiz individuelle. */
export interface QuizQuestionStat {
  attempts: number;
  correctCount: number;
  lastCorrect: boolean;
  lastAnsweredAt: string;
}

/** Bilan archivé d'un examen blanc (/20). */
export interface MockExamRecord {
  id: string;
  dateIso: string;
  scoreOver20: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  perChapter: Partial<Record<ChapterId, { correct: number; total: number }>>;
}

/** Progression globale persistée dans localStorage ("sim-usthb-progress-v1"). */
export interface UserProgress {
  version: 1;
  chaptersRead: Record<
    ChapterId,
    {
      completed: boolean;
      sectionsVisited: string[];
      lastVisitedAt?: string;
    }
  >;
  quizStats: Record<string, QuizQuestionStat>;
  mockExamHistory: MockExamRecord[];
  exerciseStatus: Record<string, ExerciseMasteryStatus>;
  exerciseDrafts: Record<string, string>;
  bookmarkedFormulas: string[];
}

/** Entrée normalisée de l'index de recherche globale (<dialog>). */
export interface SearchResultItem {
  id: string;
  kind: 'chapter' | 'section' | 'formula' | 'quiz' | 'exercise' | 'lab';
  chapterId: ChapterId;
  title: string;
  snippet: string;
  /** URL SPA cible (ex: "/cours/visualisation#ch2-clipping-3d"). */
  href: string;
  /** Texte normalisé (minuscules, sans diacritiques) pour filtrage instantané. */
  searchText: string;
}
