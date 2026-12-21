import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  HelpCircle,
  Play,
  RefreshCw,
  Shuffle,
  Timer,
  XCircle,
} from 'lucide-react';
import type {
  ChapterId,
  DifficultyLevel,
  MockExamRecord,
  QuizQuestion,
} from '../types/course';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUIZZES } from '../data/quizzes';
import {
  CHAPTER_STATIC_LIST,
  DIFFICULTY_LABELS,
  DIFFICULTY_TONES,
  formatShortDate,
  formatTimerMMSS,
  getChapterLabel,
} from '../utils/courseHelpers';
import { useRouter } from '../hooks/useRouter';
import { useProgress } from '../hooks/useProgress';
import { useAnnouncer } from '../hooks/useAnnouncer';
import { ChapterBadge } from '../components/ui/ChapterBadge';
import { RichText } from '../components/ui/RichText';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ResponsiveTable } from '../components/ui/ResponsiveTable';

type QuizMode = 'training' | 'exam' | 'mistakes';
type QuestionTypeFilter = 'all' | QuizQuestion['type'];

const EXAM_DURATION_SECONDS = 25 * 60;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const NAV_WINDOW_SIZE = 20;

const QUESTION_TYPE_LABELS: Record<QuizQuestion['type'], string> = {
  mcq: 'QCM',
  'true-false': 'Vrai / Faux',
  calculation: 'Calcul',
};

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildMockExamPool(allQuizzes: QuizQuestion[], scope: 'all' | ChapterId): QuizQuestion[] {
  if (scope !== 'all') {
    return shuffleArray(allQuizzes.filter((q) => q.chapterId === scope)).slice(0, 20);
  }

  const quotas: Record<ChapterId, number> = {
    ch1: 3,
    ch2: 3,
    ch3: 2,
    ch4: 3,
    ch5: 3,
    ch6: 3,
    ch7: 3,
  };

  const selected: QuizQuestion[] = [];
  const usedIds = new Set<string>();

  for (const ch of CHAPTER_STATIC_LIST) {
    const pool = shuffleArray(allQuizzes.filter((q) => q.chapterId === ch.id));
    for (const q of pool.slice(0, quotas[ch.id])) {
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  if (selected.length < 20) {
    const remaining = shuffleArray(allQuizzes.filter((q) => !usedIds.has(q.id)));
    selected.push(...remaining.slice(0, 20 - selected.length));
  }

  return shuffleArray(selected).slice(0, 20);
}

export function QuizView() {
  const { searchParams } = useRouter();
  const { progress, recordQuizAnswer, addMockExamRecord } = useProgress();
  const { announce } = useAnnouncer();

  const initialModeParam = searchParams.get('mode');
  const initialMode: QuizMode =
    initialModeParam === 'examen'
      ? 'exam'
      : initialModeParam === 'erreurs'
        ? 'mistakes'
        : 'training';

  const initialChapterParam = searchParams.get('chapitre') as ChapterId | null;
  const initialChapter: 'all' | ChapterId =
    initialChapterParam && CHAPTER_STATIC_LIST.some((c) => c.id === initialChapterParam)
      ? initialChapterParam
      : 'all';

  const [mode, setMode] = useState<QuizMode>(initialMode);
  const [chapterFilter, setChapterFilter] = useState<'all' | ChapterId>(initialChapter);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>('all');
  const [typeFilter, setTypeFilter] = useState<QuestionTypeFilter>('all');

  // --- État mode Entraînement (conserve les réponses de la session courante) ---
  const [trainingIndex, setTrainingIndex] = useState(0);
  const [trainingShuffleSeed, setTrainingShuffleSeed] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, number>>({});
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // --- État mode Révision des erreurs ---
  const [mistakeSessionIds, setMistakeSessionIds] = useState<string[]>([]);
  const [mistakeIndex, setMistakeIndex] = useState(0);
  const [mistakeAnswers, setMistakeAnswers] = useState<Record<string, number>>({});

  // --- État mode Examen Blanc (/20) ---
  const [examScope, setExamScope] = useState<'all' | ChapterId>(initialChapter);
  const [examPhase, setExamPhase] = useState<'setup' | 'running' | 'finished'>('setup');
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examCurrentIdx, setExamCurrentIdx] = useState(0);
  const [examSecondsLeft, setExamSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [examStartTs, setExamStartTs] = useState<number>(0);
  const [latestExamReport, setLatestExamReport] = useState<MockExamRecord | null>(null);

  useEffect(() => {
    const pMode = searchParams.get('mode');
    if (pMode === 'examen') setMode('exam');
    else if (pMode === 'erreurs') setMode('mistakes');

    const pCh = searchParams.get('chapitre') as ChapterId | null;
    if (pCh && CHAPTER_STATIC_LIST.some((c) => c.id === pCh)) {
      setChapterFilter(pCh);
      setExamScope(pCh);
    }
  }, [searchParams]);

  const trainingPool = useMemo(() => {
    const base = ALL_QUIZZES.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
    return trainingShuffleSeed === 0 ? base : shuffleArray(base);
  }, [chapterFilter, difficultyFilter, typeFilter, trainingShuffleSeed]);

  useEffect(() => {
    const targetId = searchParams.get('q');
    if (!targetId) {
      setTrainingIndex(0);
      return;
    }
    const foundIdx = trainingPool.findIndex((q) => q.id === targetId);
    if (foundIdx >= 0) {
      setMode('training');
      setTrainingIndex(foundIdx);
    }
  }, [searchParams, trainingPool]);

  useEffect(() => {
    if (trainingIndex >= trainingPool.length && trainingPool.length > 0) {
      setTrainingIndex(0);
    }
  }, [trainingPool.length, trainingIndex]);

  const currentMistakeQuestions = useMemo(() => {
    return ALL_QUIZZES.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      const stat = progress.quizStats[q.id];
      return stat !== undefined && !stat.lastCorrect;
    });
  }, [chapterFilter, progress.quizStats]);

  const refreshMistakeSession = useCallback(() => {
    setMistakeSessionIds(currentMistakeQuestions.map((q) => q.id));
    setMistakeIndex(0);
    setMistakeAnswers({});
  }, [currentMistakeQuestions]);

  useEffect(() => {
    if (mode === 'mistakes') {
      setMistakeSessionIds(currentMistakeQuestions.map((q) => q.id));
      setMistakeIndex(0);
      setMistakeAnswers({});
    }
  }, [mode, chapterFilter]);

  const mistakePool = useMemo(() => {
    const byId = new Map(ALL_QUIZZES.map((q) => [q.id, q]));
    return mistakeSessionIds
      .map((id) => byId.get(id))
      .filter((q): q is QuizQuestion => q !== undefined);
  }, [mistakeSessionIds]);

  const totalWrongCount = useMemo(
    () => Object.values(progress.quizStats).filter((s) => !s.lastCorrect).length,
    [progress.quizStats],
  );

  // Statistiques de la session d'entraînement en cours
  const sessionStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of trainingPool) {
      const chosen = sessionAnswers[q.id];
      if (chosen !== undefined) {
        answered += 1;
        if (chosen === q.correctIndex) correct += 1;
      }
    }
    const score20 = answered > 0 ? ((correct / answered) * 20).toFixed(1).replace('.', ',') : '—';
    return { answered, correct, score20 };
  }, [trainingPool, sessionAnswers]);

  const submitMockExam = useCallback(() => {
    if (examQuestions.length === 0) return;

    const perChapter: MockExamRecord['perChapter'] = {};
    let correctCount = 0;

    for (const q of examQuestions) {
      const chosen = examAnswers[q.id];
      const isCorrect = chosen === q.correctIndex;
      if (isCorrect) correctCount += 1;
      recordQuizAnswer(q.id, isCorrect);

      const prevCh = perChapter[q.chapterId] ?? { correct: 0, total: 0 };
      perChapter[q.chapterId] = {
        correct: prevCh.correct + (isCorrect ? 1 : 0),
        total: prevCh.total + 1,
      };
    }

    const total = examQuestions.length;
    const scoreOver20 = Math.round((correctCount / total) * 20 * 10) / 10;
    const durationSeconds = Math.min(
      EXAM_DURATION_SECONDS,
      Math.max(1, Math.round((Date.now() - examStartTs) / 1000)),
    );

    const record: MockExamRecord = {
      id: `exam-${Date.now()}`,
      dateIso: new Date().toISOString(),
      scoreOver20,
      correctCount,
      totalQuestions: total,
      durationSeconds,
      perChapter,
    };

    addMockExamRecord(record);
    setLatestExamReport(record);
    setExamPhase('finished');
    announce(`Examen blanc terminé. Votre note est de ${scoreOver20} sur 20.`);
  }, [examQuestions, examAnswers, examStartTs, recordQuizAnswer, addMockExamRecord, announce]);

  useEffect(() => {
    if (mode !== 'exam' || examPhase !== 'running') return;
    const interval = window.setInterval(() => {
      setExamSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [mode, examPhase]);

  useEffect(() => {
    if (examPhase === 'running' && examSecondsLeft === 0) {
      submitMockExam();
    }
  }, [examPhase, examSecondsLeft, submitMockExam]);

  const startMockExam = (scopeOverride?: 'all' | ChapterId) => {
    const targetScope = scopeOverride ?? examScope;
    const pool = buildMockExamPool(ALL_QUIZZES, targetScope);
    if (pool.length === 0) return;
    setExamScope(targetScope);
    setMode('exam');
    setExamQuestions(pool);
    setExamAnswers({});
    setExamCurrentIdx(0);
    setExamSecondsLeft(EXAM_DURATION_SECONDS);
    setExamStartTs(Date.now());
    setLatestExamReport(null);
    setExamPhase('running');
    announce(`Examen blanc démarré : ${pool.length} questions, 25 minutes.`);
  };

  // Fenêtre de navigation paginée (20 questions max par page dans le panneau latéral)
  const renderInteractiveWorkspace = (
    pool: QuizQuestion[],
    currentIdx: number,
    answersMap: Record<string, number>,
    onSelectOpt: (q: QuizQuestion, optIdx: number) => void,
    onJump: (idx: number) => void,
    isMistakesMode = false,
  ) => {
    const safeIdx = Math.min(currentIdx, pool.length - 1);
    const question = pool[safeIdx];
    const selectedOpt = answersMap[question.id] ?? null;
    const answered = selectedOpt !== null;
    const isCorrect = selectedOpt === question.correctIndex;
    const keyLabels = question.type === 'true-false' ? ['V', 'F'] : OPTION_LETTERS;
    const progressPct = Math.round(((safeIdx + 1) / pool.length) * 100);

    const windowStart = Math.floor(safeIdx / NAV_WINDOW_SIZE) * NAV_WINDOW_SIZE;
    const windowSlice = pool.slice(windowStart, windowStart + NAV_WINDOW_SIZE);

    return (
      <div className="quiz-workspace-grid">
        {/* Colonne principale (8 cols) — Question Stage Stitch */}
        <article className="quiz-stage-card" aria-label="Question en cours">
          {/* Barre de progression & métadonnées */}
          <div className="stack-sm">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <span
                className="tabular-nums"
                style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)' }}
              >
                Question {safeIdx + 1} / {pool.length}
              </span>
              <div className="row-wrap" style={{ gap: 'var(--space-1)' }}>
                <ChapterBadge chapterId={question.chapterId} compact />
                <span className="pill-badge">{QUESTION_TYPE_LABELS[question.type]}</span>
                <span className="pill-badge" data-tone={DIFFICULTY_TONES[question.difficulty]}>
                  {DIFFICULTY_LABELS[question.difficulty]}
                </span>
                {question.slideRef && (
                  <span className="section-slide-ref">{question.slideRef}</span>
                )}
              </div>
            </div>
            <progress
              className="progress-bar"
              value={progressPct}
              max={100}
              aria-label={`Question ${safeIdx + 1} sur ${pool.length}`}
            />
          </div>

          {/* Énoncé */}
          <div className="stack-md">
            <div className="quiz-prompt-heading">
              <RichText text={question.prompt} as="div" />
            </div>

            {question.codeSnippet && (
              <CodeBlock
                language={question.codeSnippet.language}
                title="Extrait fourni"
                code={question.codeSnippet.code}
              />
            )}
          </div>

          {/* 4 cartes de réponse A, B, C, D */}
          <div className="quiz-options" role="group" aria-label="Choix de réponse">
            {question.options.map((opt, oIdx) => {
              let state: 'selected' | 'correct' | 'wrong' | undefined;
              if (answered) {
                if (oIdx === question.correctIndex) state = 'correct';
                else if (oIdx === selectedOpt) state = 'wrong';
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  className="quiz-option-btn"
                  data-state={state}
                  disabled={answered}
                  aria-pressed={selectedOpt === oIdx}
                  onClick={() => onSelectOpt(question, oIdx)}
                >
                  <span className="quiz-option-key" aria-hidden="true">
                    {keyLabels[oIdx] ?? oIdx + 1}
                  </span>
                  <span>
                    <RichText text={opt} />
                  </span>
                  <span aria-hidden="true">
                    {answered && oIdx === question.correctIndex && (
                      <CheckCircle2 size={20} style={{ color: 'var(--status-success)' }} />
                    )}
                    {answered && oIdx === selectedOpt && oIdx !== question.correctIndex && (
                      <XCircle size={20} style={{ color: 'var(--status-danger)' }} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Boîte d'explication pédagogique inline (Stitch) */}
          {answered && (
            <div
              className="quiz-explanation-box"
              data-correct={isCorrect ? 'true' : 'false'}
              role="status"
            >
              <GraduationCap
                size={20}
                style={{
                  flexShrink: 0,
                  marginBlockStart: '0.15rem',
                  color: isCorrect ? 'var(--status-success)' : 'var(--accent-terracotta)',
                }}
                aria-hidden="true"
              />
              <div className="stack-sm" style={{ gap: '0.25rem' }}>
                <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                  {isCorrect
                    ? 'Bonne réponse — Explication du cours'
                    : 'Réponse incorrecte — Explication du cours'}
                </p>
                <div style={{ fontSize: 'var(--text-sm)', lineHeight: 1.55 }}>
                  <RichText text={question.explanation} as="p" />
                </div>
              </div>
            </div>
          )}

          {/* Pied Précédente / Suivante */}
          <footer
            className="row-wrap"
            style={{
              justifyContent: 'space-between',
              paddingBlockStart: 'var(--space-4)',
              borderBlockStart: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              disabled={safeIdx === 0}
              onClick={() => onJump(Math.max(0, safeIdx - 1))}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Précédente</span>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              disabled={safeIdx >= pool.length - 1}
              onClick={() => onJump(Math.min(pool.length - 1, safeIdx + 1))}
            >
              <span>Suivante</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </footer>
        </article>

        {/* Panneau latéral (4 cols) — Session en cours + Accès Examen Blanc (Stitch) */}
        <aside className="quiz-session-panel" aria-label="Statut de la session">
          <div className="card stack-md">
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
              {isMistakesMode ? 'Session de rattrapage' : 'Session en cours'}
            </h2>

            {!isMistakesMode && (
              <div className="session-stat-grid">
                <div className="session-stat-tile">
                  <span className="field-label">Score en direct</span>
                  <span
                    className="session-stat-value"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {sessionStats.score20 === '—' ? '—' : `${sessionStats.score20} / 20`}
                  </span>
                  <span className="text-secondary tabular-nums" style={{ fontSize: 'var(--text-xs)' }}>
                    {sessionStats.correct} / {sessionStats.answered} validée
                    {sessionStats.answered > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="session-stat-tile">
                  <span className="field-label">Série en cours</span>
                  <div className="row-wrap" style={{ gap: '0.35rem' }}>
                    <Flame
                      size={18}
                      style={{ color: 'var(--accent-terracotta)' }}
                      aria-hidden="true"
                    />
                    <span className="session-stat-value">{currentStreak}</span>
                  </div>
                  <span className="text-secondary tabular-nums" style={{ fontSize: 'var(--text-xs)' }}>
                    Record : {bestStreak}
                  </span>
                </div>
              </div>
            )}

            {/* Grille de navigation rapide par numéro */}
            <div className="stack-sm">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <span className="field-label">
                  Progression ({pool.length} question{pool.length > 1 ? 's' : ''})
                </span>
                {pool.length > NAV_WINDOW_SIZE && (
                  <span className="text-muted mono" style={{ fontSize: 'var(--text-xs)' }}>
                    {windowStart + 1}–{Math.min(windowStart + NAV_WINDOW_SIZE, pool.length)}
                  </span>
                )}
              </div>

              <div className="session-nav-grid" role="navigation" aria-label="Accès rapide aux questions">
                {windowSlice.map((item, offset) => {
                  const realIdx = windowStart + offset;
                  const ans = answersMap[item.id];
                  let dotState: 'correct' | 'wrong' | undefined;
                  if (ans !== undefined) {
                    dotState = ans === item.correctIndex ? 'correct' : 'wrong';
                  }
                  const isCurr = realIdx === safeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="session-q-dot"
                      data-state={dotState}
                      data-current={isCurr ? 'true' : undefined}
                      aria-current={isCurr ? 'step' : undefined}
                      aria-label={`Question ${realIdx + 1}`}
                      onClick={() => onJump(realIdx)}
                    >
                      {realIdx + 1}
                    </button>
                  );
                })}
              </div>

              {pool.length > NAV_WINDOW_SIZE && (
                <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockStart: '0.25rem' }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={windowStart === 0}
                    onClick={() => onJump(Math.max(0, windowStart - NAV_WINDOW_SIZE))}
                  >
                    <ArrowLeft size={13} aria-hidden="true" />
                    <span>Lot préc.</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={windowStart + NAV_WINDOW_SIZE >= pool.length}
                    onClick={() =>
                      onJump(Math.min(pool.length - 1, windowStart + NAV_WINDOW_SIZE))
                    }
                  >
                    <span>Lot suiv.</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Carte accès rapide Examen Blanc 25 min */}
          <div className="card-subtle stack-md">
            <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div className="stack-sm" style={{ gap: '0.2rem' }}>
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    color: 'var(--accent-terracotta)',
                  }}
                >
                  Mode chronométré
                </span>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
                  Examen Blanc 25 min
                </h3>
              </div>
              <Timer size={20} style={{ color: 'var(--accent-terracotta)' }} aria-hidden="true" />
            </div>
            <p className="text-secondary" style={{ fontSize: 'var(--text-xs)', lineHeight: 1.5 }}>
              20 questions aléatoires réparties sur les 7 chapitres avec notation officielle sur /20.
            </p>
            <button
              type="button"
              className="btn btn-outline-primary"
              style={{ inlineSize: '100%' }}
              onClick={() => startMockExam('all')}
            >
              Démarrer l’Examen Blanc
            </button>
          </div>
        </aside>
      </div>
    );
  };

  return (
    <div className="container page-workspace">
      {/* En-tête + Sélecteur segmenté des 3 modes (Stitch) */}
      <header className="view-header">
        <div className="stack-sm" style={{ gap: '0.25rem' }}>
          <h1 style={{ fontSize: 'var(--text-2xl)' }}>Quiz interactif & Examen Blanc (/20)</h1>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Évaluez votre maîtrise du cours de Synthèse d’Images par chapitre ou en conditions d’examen ({ALL_QUIZZES.length} questions).
          </p>
        </div>

        <div className="mode-tabs" role="tablist" aria-label="Modes du module Quiz">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'training'}
            className="mode-tab"
            onClick={() => setMode('training')}
          >
            Entraînement
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'exam'}
            className="mode-tab"
            onClick={() => setMode('exam')}
          >
            Examen Blanc (/20)
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'mistakes'}
            className="mode-tab tabular-nums"
            onClick={() => setMode('mistakes')}
          >
            Révision des erreurs · {totalWrongCount}
          </button>
        </div>
      </header>

      {/* MODE 1 : ENTRAÎNEMENT */}
      {mode === 'training' && (
        <section className="stack-lg" aria-label="Mode Entraînement">
          <div className="filters-bar">
            <div className="filter-inline-group">
              <label className="field-inline" htmlFor="quiz-filter-chapter">
                <span className="field-label">Chapitre</span>
                <select
                  id="quiz-filter-chapter"
                  className="field-select"
                  value={chapterFilter}
                  onChange={(e) => {
                    setChapterFilter(e.target.value as 'all' | ChapterId);
                    setTrainingIndex(0);
                  }}
                >
                  <option value="all">Tous les chapitres</option>
                  {CHAPTER_STATIC_LIST.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {getChapterLabel(ch.id, CHAPTERS)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-inline" htmlFor="quiz-filter-diff">
                <span className="field-label">Difficulté</span>
                <select
                  id="quiz-filter-diff"
                  className="field-select"
                  value={difficultyFilter}
                  onChange={(e) => {
                    setDifficultyFilter(e.target.value as 'all' | DifficultyLevel);
                    setTrainingIndex(0);
                  }}
                >
                  <option value="all">Toutes</option>
                  <option value="facile">Facile</option>
                  <option value="moyen">Moyen</option>
                  <option value="difficile">Difficile</option>
                </select>
              </label>

              <label className="field-inline" htmlFor="quiz-filter-type">
                <span className="field-label">Type</span>
                <select
                  id="quiz-filter-type"
                  className="field-select"
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value as QuestionTypeFilter);
                    setTrainingIndex(0);
                  }}
                >
                  <option value="all">Tous</option>
                  <option value="mcq">QCM (4 choix)</option>
                  <option value="true-false">Vrai / Faux</option>
                  <option value="calculation">Calcul</option>
                </select>
              </label>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setTrainingShuffleSeed((s) => s + 1);
                setTrainingIndex(0);
                setSessionAnswers({});
                setCurrentStreak(0);
                announce('Questions mélangées et nouvelle session démarrée.');
              }}
            >
              <Shuffle size={15} aria-hidden="true" />
              <span>Mélanger</span>
            </button>
          </div>

          {trainingPool.length === 0 ? (
            <div className="empty-state">
              <HelpCircle size={28} className="text-muted" aria-hidden="true" />
              <h2 style={{ fontSize: 'var(--text-lg)' }}>
                Aucune question pour cette combinaison de filtres
              </h2>
              <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
                Élargissez un filtre pour reprendre l’entraînement.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setChapterFilter('all');
                  setDifficultyFilter('all');
                  setTypeFilter('all');
                }}
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            renderInteractiveWorkspace(
              trainingPool,
              trainingIndex,
              sessionAnswers,
              (q, optIdx) => {
                setSessionAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                const ok = optIdx === q.correctIndex;
                recordQuizAnswer(q.id, ok);
                setCurrentStreak((prev) => {
                  const next = ok ? prev + 1 : 0;
                  setBestStreak((b) => Math.max(b, next));
                  return next;
                });
                announce(ok ? 'Bonne réponse !' : 'Réponse incorrecte.');
              },
              (nextIdx) => setTrainingIndex(nextIdx),
              false,
            )
          )}
        </section>
      )}

      {/* MODE 2 : EXAMEN BLANC (/20) */}
      {mode === 'exam' && (
        <section aria-label="Mode Examen Blanc chronométré">
          {examPhase === 'setup' && (
            <div className="stack-lg">
              <div className="card stack-md" style={{ maxInlineSize: '48rem' }}>
                <div className="stack-sm" style={{ gap: '0.35rem' }}>
                  <span
                    style={{
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600,
                      color: 'var(--accent-terracotta)',
                    }}
                  >
                    Simulation officielle · 25 minutes
                  </span>
                  <h2 style={{ fontSize: 'var(--text-xl)' }}>Préparer votre Examen Blanc (/20)</h2>
                </div>
                <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
                  L’épreuve tire <strong>20 questions</strong> équilibrées sur les 7 chapitres (ou
                  ciblées sur un chapitre), avec chronomètre de <strong>25 minutes</strong>,
                  navigation libre entre les questions et bilan détaillé par chapitre à la
                  soumission.
                </p>

                <div className="field-group" style={{ maxInlineSize: '24rem' }}>
                  <label htmlFor="exam-scope-select" className="field-label">
                    Périmètre de l’examen
                  </label>
                  <select
                    id="exam-scope-select"
                    className="field-select"
                    value={examScope}
                    onChange={(e) => setExamScope(e.target.value as 'all' | ChapterId)}
                  >
                    <option value="all">Programme complet — 7 chapitres (recommandé)</option>
                    {CHAPTER_STATIC_LIST.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        Ciblé : {getChapterLabel(ch.id, CHAPTERS)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="row-wrap">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={ALL_QUIZZES.length === 0}
                    onClick={() => startMockExam()}
                  >
                    <Play size={16} aria-hidden="true" />
                    <span>Démarrer l’examen blanc (25 min)</span>
                  </button>
                </div>
              </div>

              {progress.mockExamHistory.length > 0 && (
                <div className="stack-sm">
                  <h3 style={{ fontSize: 'var(--text-lg)' }}>Historique des examens blancs</h3>
                  <ResponsiveTable
                    caption="Examens blancs enregistrés localement"
                    headers={['Date', 'Note /20', 'Réussite', 'Durée']}
                    rows={progress.mockExamHistory.slice(0, 8).map((rec) => [
                      formatShortDate(rec.dateIso),
                      `**${rec.scoreOver20} / 20**`,
                      `${rec.correctCount} / ${rec.totalQuestions}`,
                      formatTimerMMSS(rec.durationSeconds),
                    ])}
                  />
                </div>
              )}
            </div>
          )}

          {examPhase === 'running' && examQuestions.length > 0 && (() => {
            const q = examQuestions[examCurrentIdx];
            const chosen = examAnswers[q.id];
            const keyLabels = q.type === 'true-false' ? ['V', 'F'] : OPTION_LETTERS;
            const answeredCount = Object.keys(examAnswers).length;

            return (
              <div className="quiz-workspace-grid">
                <article className="quiz-stage-card" aria-label="Question d'examen en cours">
                  <div className="stack-sm">
                    <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                      <span
                        className="tabular-nums"
                        style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}
                      >
                        Question {examCurrentIdx + 1} / {examQuestions.length}
                      </span>
                      <div className="row-wrap" style={{ gap: 'var(--space-1)' }}>
                        <ChapterBadge chapterId={q.chapterId} compact />
                        <span className="pill-badge">{QUESTION_TYPE_LABELS[q.type]}</span>
                        <span className="pill-badge" data-tone={DIFFICULTY_TONES[q.difficulty]}>
                          {DIFFICULTY_LABELS[q.difficulty]}
                        </span>
                      </div>
                    </div>
                    <progress
                      className="progress-bar"
                      value={answeredCount}
                      max={examQuestions.length}
                      aria-label={`${answeredCount} questions répondues sur ${examQuestions.length}`}
                    />
                  </div>

                  <div className="stack-md">
                    <div className="quiz-prompt-heading">
                      <RichText text={q.prompt} as="div" />
                    </div>
                    {q.codeSnippet && (
                      <CodeBlock
                        language={q.codeSnippet.language}
                        title="Extrait fourni"
                        code={q.codeSnippet.code}
                      />
                    )}
                  </div>

                  <div className="quiz-options" role="radiogroup" aria-label="Choix de réponse">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = chosen === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className="quiz-option-btn"
                          data-state={isSelected ? 'selected' : undefined}
                          onClick={() =>
                            setExamAnswers((prev) => ({
                              ...prev,
                              [q.id]: oIdx,
                            }))
                          }
                        >
                          <span className="quiz-option-key" aria-hidden="true">
                            {keyLabels[oIdx] ?? oIdx + 1}
                          </span>
                          <span>
                            <RichText text={opt} />
                          </span>
                          <span />
                        </button>
                      );
                    })}
                  </div>

                  <footer
                    className="row-wrap"
                    style={{
                      justifyContent: 'space-between',
                      paddingBlockStart: 'var(--space-4)',
                      borderBlockStart: '1px solid var(--border-subtle)',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={examCurrentIdx === 0}
                      onClick={() => setExamCurrentIdx((i) => Math.max(0, i - 1))}
                    >
                      <ArrowLeft size={16} aria-hidden="true" />
                      <span>Précédente</span>
                    </button>

                    {examCurrentIdx < examQuestions.length - 1 ? (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                          setExamCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                        }
                      >
                        <span>Suivante</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={submitMockExam}>
                        Terminer et corriger
                      </button>
                    )}
                  </footer>
                </article>

                <aside className="quiz-session-panel" aria-label="Chronomètre et navigation d'examen">
                  <div className="card stack-md">
                    <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                      <div
                        className="exam-timer"
                        data-urgent={examSecondsLeft <= 180 ? 'true' : undefined}
                        role="timer"
                        aria-label={`Temps restant : ${formatTimerMMSS(examSecondsLeft)}`}
                      >
                        <Clock size={16} aria-hidden="true" />
                        <span>{formatTimerMMSS(examSecondsLeft)}</span>
                      </div>
                      <span className="text-secondary tabular-nums" style={{ fontSize: 'var(--text-xs)' }}>
                        <strong>{answeredCount}</strong> / {examQuestions.length}
                      </span>
                    </div>

                    <div className="stack-sm">
                      <span className="field-label">Grille de l’épreuve (1–{examQuestions.length})</span>
                      <div className="session-nav-grid" role="navigation" aria-label="Numéros des questions">
                        {examQuestions.map((item, idx) => {
                          const isAnswered = examAnswers[item.id] !== undefined;
                          const isCurrent = idx === examCurrentIdx;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              className="session-q-dot"
                              data-state={isAnswered ? 'answered' : undefined}
                              data-current={isCurrent ? 'true' : undefined}
                              aria-current={isCurrent ? 'step' : undefined}
                              aria-label={`Question ${idx + 1}${isAnswered ? ' (répondue)' : ''}`}
                              onClick={() => setExamCurrentIdx(idx)}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ inlineSize: '100%' }}
                      onClick={submitMockExam}
                    >
                      Terminer et corriger l’examen
                    </button>
                  </div>
                </aside>
              </div>
            );
          })()}

          {examPhase === 'finished' && latestExamReport && (
            <div className="stack-lg">
              <div className="card stack-md">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="stack-sm" style={{ gap: '0.25rem' }}>
                    <span
                      className="pill-badge"
                      data-tone={latestExamReport.scoreOver20 >= 10 ? 'success' : 'danger'}
                    >
                      Bilan de votre examen blanc
                    </span>
                    <h2 className="tabular-nums" style={{ fontSize: 'var(--text-3xl)' }}>
                      Note : {latestExamReport.scoreOver20} / 20
                    </h2>
                    <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
                      {latestExamReport.correctCount} bonne{latestExamReport.correctCount > 1 ? 's' : ''}{' '}
                      réponse{latestExamReport.correctCount > 1 ? 's' : ''} sur{' '}
                      {latestExamReport.totalQuestions} · Temps utilisé :{' '}
                      <span className="mono tabular-nums">
                        {formatTimerMMSS(latestExamReport.durationSeconds)}
                      </span>
                    </p>
                  </div>

                  <div className="row-wrap">
                    <button type="button" className="btn btn-primary" onClick={() => startMockExam()}>
                      <RefreshCw size={15} aria-hidden="true" />
                      <span>Nouvel examen blanc</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setExamPhase('setup')}
                    >
                      Changer de périmètre
                    </button>
                  </div>
                </div>
              </div>

              <ResponsiveTable
                caption="Bilan détaillé par chapitre"
                headers={['Chapitre', 'Bonnes réponses', 'Réussite', 'Diagnostic']}
                rows={CHAPTER_STATIC_LIST.filter((ch) => latestExamReport.perChapter[ch.id]).map(
                  (ch) => {
                    const stat = latestExamReport.perChapter[ch.id]!;
                    const pct = Math.round((stat.correct / stat.total) * 100);
                    const verdict =
                      pct >= 80
                        ? 'Point fort'
                        : pct >= 50
                          ? 'Moyen — à consolider'
                          : 'Prioritaire à revoir';
                    return [
                      getChapterLabel(ch.id, CHAPTERS),
                      `${stat.correct} / ${stat.total}`,
                      `${pct} %`,
                      verdict,
                    ];
                  },
                )}
              />

              <div className="stack-md">
                <h3 style={{ fontSize: 'var(--text-xl)' }}>Correction détaillée des questions</h3>
                {examQuestions.map((q, idx) => {
                  const chosen = examAnswers[q.id];
                  const isRight = chosen === q.correctIndex;
                  return (
                    <article key={q.id} className="card stack-sm">
                      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                        <div className="row-wrap">
                          <span className="pill-badge mono">Q{idx + 1}</span>
                          <ChapterBadge chapterId={q.chapterId} compact />
                          <span className="pill-badge" data-tone={isRight ? 'success' : 'danger'}>
                            {isRight ? 'Correct' : chosen === undefined ? 'Non répondue' : 'Incorrect'}
                          </span>
                        </div>
                        {q.slideRef && <span className="section-slide-ref">{q.slideRef}</span>}
                      </div>

                      <div style={{ fontWeight: 600 }}>
                        <RichText text={q.prompt} as="div" />
                      </div>

                      <div className="stack-sm" style={{ fontSize: 'var(--text-sm)' }}>
                        {!isRight && chosen !== undefined && (
                          <p style={{ color: 'var(--status-danger)' }}>
                            <strong>Votre réponse :</strong> <RichText text={q.options[chosen]} />
                          </p>
                        )}
                        <p style={{ color: 'var(--status-success)' }}>
                          <strong>Bonne réponse :</strong>{' '}
                          <RichText text={q.options[q.correctIndex]} />
                        </p>
                        <p className="text-secondary">
                          <RichText text={q.explanation} />
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* MODE 3 : RÉVISION DES ERREURS */}
      {mode === 'mistakes' && (
        <section className="stack-lg" aria-label="Mode Révision des erreurs">
          <div className="filters-bar">
            <label className="field-inline" htmlFor="mistakes-chapter-filter">
              <span className="field-label">Chapitre</span>
              <select
                id="mistakes-chapter-filter"
                className="field-select"
                value={chapterFilter}
                onChange={(e) => setChapterFilter(e.target.value as 'all' | ChapterId)}
              >
                <option value="all">Tous les chapitres</option>
                {CHAPTER_STATIC_LIST.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {getChapterLabel(ch.id, CHAPTERS)}
                  </option>
                ))}
              </select>
            </label>

            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshMistakeSession}>
              <RefreshCw size={14} aria-hidden="true" />
              <span>Actualiser ({currentMistakeQuestions.length})</span>
            </button>
          </div>

          {mistakePool.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2
                size={32}
                style={{ color: 'var(--status-success)' }}
                aria-hidden="true"
              />
              <h2 style={{ fontSize: 'var(--text-lg)' }}>Zéro erreur en attente !</h2>
              <p className="text-secondary" style={{ maxInlineSize: '34rem', fontSize: 'var(--text-sm)' }}>
                Toutes les questions auxquelles vous avez répondu dans ce périmètre sont maîtrisées.
                Continuez en mode Entraînement ou tentez un Examen Blanc (/20).
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setMode('training')}
              >
                Retourner en mode Entraînement
              </button>
            </div>
          ) : (
            renderInteractiveWorkspace(
              mistakePool,
              mistakeIndex,
              mistakeAnswers,
              (q, optIdx) => {
                setMistakeAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                const ok = optIdx === q.correctIndex;
                recordQuizAnswer(q.id, ok);
                announce(
                  ok
                    ? 'Bravo, erreur corrigée !'
                    : 'Encore incorrecte — relisez l’explication ci-dessous.',
                );
              },
              (nextIdx) => setMistakeIndex(nextIdx),
              true,
            )
          )}
        </section>
      )}
    </div>
  );
}
