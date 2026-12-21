import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Play,
  RefreshCw,
  Shuffle,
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
import { ProgressBar } from '../components/ui/ProgressBar';

type QuizMode = 'training' | 'exam' | 'mistakes';
type QuestionTypeFilter = 'all' | QuizQuestion['type'];

const EXAM_DURATION_SECONDS = 25 * 60;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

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

/**
 * Tirage stratifié de 20 questions :
 * - Programme complet : 3 sur Ch1, Ch2, Ch4, Ch5, Ch6, Ch7 + 2 sur Ch3 (= 20), complété si besoin.
 * - Chapitre unique : jusqu'à 20 questions mélangées de ce chapitre.
 */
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

  // --- État mode Entraînement ---
  const [trainingIndex, setTrainingIndex] = useState(0);
  const [trainingShuffleSeed, setTrainingShuffleSeed] = useState(0);
  const [trainingSelectedOption, setTrainingSelectedOption] = useState<number | null>(null);

  // --- État mode Révision des erreurs ---
  const [mistakeSessionIds, setMistakeSessionIds] = useState<string[]>([]);
  const [mistakeIndex, setMistakeIndex] = useState(0);
  const [mistakeSelectedOption, setMistakeSelectedOption] = useState<number | null>(null);

  // --- État mode Examen Blanc (/20) ---
  const [examScope, setExamScope] = useState<'all' | ChapterId>(initialChapter);
  const [examPhase, setExamPhase] = useState<'setup' | 'running' | 'finished'>('setup');
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examCurrentIdx, setExamCurrentIdx] = useState(0);
  const [examSecondsLeft, setExamSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [examStartTs, setExamStartTs] = useState<number>(0);
  const [latestExamReport, setLatestExamReport] = useState<MockExamRecord | null>(null);

  // Synchronise avec les paramètres URL (ex. navigation depuis Accueil ou Recherche globale)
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

  // Pool Entraînement
  const trainingPool = useMemo(() => {
    const base = ALL_QUIZZES.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
    return trainingShuffleSeed === 0 ? base : shuffleArray(base);
  }, [chapterFilter, difficultyFilter, typeFilter, trainingShuffleSeed]);

  // Saut direct vers ?q=id depuis la recherche globale
  useEffect(() => {
    const targetId = searchParams.get('q');
    if (!targetId) {
      setTrainingIndex(0);
      setTrainingSelectedOption(null);
      return;
    }
    const foundIdx = trainingPool.findIndex((q) => q.id === targetId);
    if (foundIdx >= 0) {
      setMode('training');
      setTrainingIndex(foundIdx);
      setTrainingSelectedOption(null);
    }
  }, [searchParams, trainingPool]);

  useEffect(() => {
    if (trainingIndex >= trainingPool.length && trainingPool.length > 0) {
      setTrainingIndex(0);
      setTrainingSelectedOption(null);
    }
  }, [trainingPool.length, trainingIndex]);

  // Liste actuelle des erreurs (persistée dans progress)
  const currentMistakeQuestions = useMemo(() => {
    return ALL_QUIZZES.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      const stat = progress.quizStats[q.id];
      return stat !== undefined && !stat.lastCorrect;
    });
  }, [chapterFilter, progress.quizStats]);

  // Initialise la session d'erreurs à l'entrée dans l'onglet ou changement de chapitre
  const refreshMistakeSession = useCallback(() => {
    setMistakeSessionIds(currentMistakeQuestions.map((q) => q.id));
    setMistakeIndex(0);
    setMistakeSelectedOption(null);
  }, [currentMistakeQuestions]);

  useEffect(() => {
    if (mode === 'mistakes') {
      setMistakeSessionIds(currentMistakeQuestions.map((q) => q.id));
      setMistakeIndex(0);
      setMistakeSelectedOption(null);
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

  // Soumission finale de l'examen blanc
  const submitMockExam = useCallback(() => {
    if (examQuestions.length === 0) return;

    const perChapter: MockExamRecord['perChapter'] = {};
    let correctCount = 0;

    for (const q of examQuestions) {
      const chosen = examAnswers[q.id];
      const isCorrect = chosen === q.correctIndex;
      if (isCorrect) correctCount += 1;

      if (chosen !== undefined) {
        recordQuizAnswer(q.id, isCorrect);
      } else {
        recordQuizAnswer(q.id, false);
      }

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

  // Chronomètre Examen Blanc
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

  const startMockExam = () => {
    const pool = buildMockExamPool(ALL_QUIZZES, examScope);
    if (pool.length === 0) return;
    setExamQuestions(pool);
    setExamAnswers({});
    setExamCurrentIdx(0);
    setExamSecondsLeft(EXAM_DURATION_SECONDS);
    setExamStartTs(Date.now());
    setLatestExamReport(null);
    setExamPhase('running');
    announce(`Examen blanc démarré : ${pool.length} questions, 25 minutes.`);
  };

  // Rendu commun d'une question en mode Entraînement ou Révision des erreurs
  const renderInteractiveQuestion = (
    question: QuizQuestion,
    currentIdx: number,
    totalCount: number,
    selectedOpt: number | null,
    onSelectOpt: (optIdx: number) => void,
    onPrev: () => void,
    onNext: () => void,
  ) => {
    const answered = selectedOpt !== null;
    const isCorrect = selectedOpt === question.correctIndex;
    const keyLabels = question.type === 'true-false' ? ['V', 'F'] : OPTION_LETTERS;

    return (
      <article className="quiz-card stack-md">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <div className="row-wrap">
            <span className="pill-badge mono tabular-nums">
              Question {currentIdx + 1} / {totalCount}
            </span>
            <ChapterBadge chapterId={question.chapterId} />
            <span className="pill-badge">{QUESTION_TYPE_LABELS[question.type]}</span>
            <span className="pill-badge" data-tone={DIFFICULTY_TONES[question.difficulty]}>
              {DIFFICULTY_LABELS[question.difficulty]}
            </span>
          </div>
          {question.slideRef && <span className="section-slide-ref">{question.slideRef}</span>}
        </div>

        <div style={{ fontSize: 'var(--text-lg)', fontWeight: 550 }}>
          <RichText text={question.prompt} as="div" />
        </div>

        {question.codeSnippet && (
          <CodeBlock
            language={question.codeSnippet.language}
            title="Extrait fourni"
            code={question.codeSnippet.code}
          />
        )}

        <div className="quiz-options" role="group" aria-label="Propositions de réponse">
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
                onClick={() => onSelectOpt(oIdx)}
              >
                <span className="quiz-option-key" aria-hidden="true">
                  {keyLabels[oIdx] ?? oIdx + 1}
                </span>
                <span>
                  <RichText text={opt} />
                </span>
                <span aria-hidden="true">
                  {answered && oIdx === question.correctIndex && (
                    <CheckCircle2 size={18} style={{ color: 'var(--status-success)' }} />
                  )}
                  {answered && oIdx === selectedOpt && oIdx !== question.correctIndex && (
                    <XCircle size={18} style={{ color: 'var(--status-danger)' }} />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className="callout"
            style={{ marginBlock: 0 }}
            data-variant={isCorrect ? 'remember' : 'exam'}
            role="status"
          >
            <div className="callout-header">
              {isCorrect ? (
                <CheckCircle2 size={18} style={{ color: 'var(--status-success)' }} aria-hidden="true" />
              ) : (
                <XCircle size={18} style={{ color: 'var(--status-danger)' }} aria-hidden="true" />
              )}
              <span className="callout-title">
                {isCorrect ? 'Bonne réponse !' : 'Réponse incorrecte — Explication du cours'}
              </span>
            </div>
            <div className="callout-body">
              <RichText text={question.explanation} as="p" />
            </div>
          </div>
        )}

        <div
          className="row-wrap"
          style={{
            justifyContent: 'space-between',
            paddingBlockStart: 'var(--space-3)',
            borderBlockStart: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={currentIdx === 0}
            onClick={onPrev}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Précédente</span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={currentIdx >= totalCount - 1}
            onClick={onNext}
          >
            <span>Suivante</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="container">
      <header className="view-header">
        <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div className="stack-sm" style={{ maxInlineSize: '46rem' }}>
            <div className="row-wrap">
              <HelpCircle size={20} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <span className="pill-badge">{ALL_QUIZZES.length} questions réparties sur 7 chapitres</span>
            </div>
            <h1>Quiz interactif & Examen Blanc (/20)</h1>
            <p className="text-secondary">
              Vérifiez vos réflexes en mode Entraînement avec correction détaillée en KaTeX,
              évaluez-vous en conditions d’examen chronométré ou liquidez vos erreurs ciblées.
            </p>
          </div>
        </div>
      </header>

      {/* Sélecteur des 3 modes */}
      <div className="mode-tabs" role="tablist" aria-label="Modes du module Quiz">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'training'}
          className="mode-tab"
          onClick={() => setMode('training')}
        >
          <HelpCircle size={15} aria-hidden="true" />
          <span>Entraînement</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'exam'}
          className="mode-tab"
          onClick={() => setMode('exam')}
        >
          <Award size={15} aria-hidden="true" />
          <span>Examen Blanc (/20)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'mistakes'}
          className="mode-tab"
          onClick={() => setMode('mistakes')}
        >
          <AlertTriangle size={15} aria-hidden="true" />
          <span>Révision des erreurs</span>
          <span
            className="pill-badge tabular-nums"
            data-tone={totalWrongCount > 0 ? 'danger' : 'success'}
          >
            {totalWrongCount}
          </span>
        </button>
      </div>

      {/* MODE 1 : ENTRAÎNEMENT */}
      {mode === 'training' && (
        <section aria-label="Mode Entraînement">
          <div className="filters-bar">
            <div className="field-group">
              <label htmlFor="quiz-filter-chapter" className="field-label">
                Chapitre
              </label>
              <select
                id="quiz-filter-chapter"
                className="field-select"
                value={chapterFilter}
                onChange={(e) => {
                  setChapterFilter(e.target.value as 'all' | ChapterId);
                  setTrainingIndex(0);
                  setTrainingSelectedOption(null);
                }}
              >
                <option value="all">Tous les chapitres</option>
                {CHAPTER_STATIC_LIST.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {getChapterLabel(ch.id, CHAPTERS)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="quiz-filter-diff" className="field-label">
                Difficulté
              </label>
              <select
                id="quiz-filter-diff"
                className="field-select"
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value as 'all' | DifficultyLevel);
                  setTrainingIndex(0);
                  setTrainingSelectedOption(null);
                }}
              >
                <option value="all">Toutes</option>
                <option value="facile">Facile</option>
                <option value="moyen">Moyen</option>
                <option value="difficile">Difficile</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="quiz-filter-type" className="field-label">
                Type
              </label>
              <select
                id="quiz-filter-type"
                className="field-select"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as QuestionTypeFilter);
                  setTrainingIndex(0);
                  setTrainingSelectedOption(null);
                }}
              >
                <option value="all">Tous les types</option>
                <option value="mcq">QCM (4 choix)</option>
                <option value="true-false">Vrai / Faux</option>
                <option value="calculation">Calcul</option>
              </select>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginInlineStart: 'auto' }}
              onClick={() => {
                setTrainingShuffleSeed((s) => s + 1);
                setTrainingIndex(0);
                setTrainingSelectedOption(null);
                announce('Questions mélangées.');
              }}
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>Mélanger</span>
            </button>
          </div>

          {trainingPool.length === 0 ? (
            <div className="empty-state">
              <HelpCircle size={28} className="text-muted" aria-hidden="true" />
              <h2 style={{ fontSize: 'var(--text-xl)' }}>
                {ALL_QUIZZES.length === 0
                  ? 'Questions de quiz en cours d’assemblage'
                  : 'Aucune question pour cette combinaison de filtres'}
              </h2>
              <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
                {ALL_QUIZZES.length === 0
                  ? 'Les 140 questions (20 par chapitre) seront disponibles dès le chargement des données.'
                  : 'Élargissez un filtre pour reprendre l’entraînement.'}
              </p>
            </div>
          ) : (
            <div className="stack-md">
              <div style={{ maxInlineSize: '54rem' }}>
                <ProgressBar
                  value={trainingIndex + 1}
                  max={trainingPool.length}
                  label="Progression dans la série"
                />
              </div>
              {renderInteractiveQuestion(
                trainingPool[trainingIndex],
                trainingIndex,
                trainingPool.length,
                trainingSelectedOption,
                (optIdx) => {
                  const q = trainingPool[trainingIndex];
                  setTrainingSelectedOption(optIdx);
                  const ok = optIdx === q.correctIndex;
                  recordQuizAnswer(q.id, ok);
                  announce(ok ? 'Bonne réponse !' : 'Réponse incorrecte.');
                },
                () => {
                  setTrainingIndex((i) => Math.max(0, i - 1));
                  setTrainingSelectedOption(null);
                },
                () => {
                  setTrainingIndex((i) => Math.min(trainingPool.length - 1, i + 1));
                  setTrainingSelectedOption(null);
                },
              )}
            </div>
          )}
        </section>
      )}

      {/* MODE 2 : EXAMEN BLANC (/20) */}
      {mode === 'exam' && (
        <section aria-label="Mode Examen Blanc chronométré">
          {examPhase === 'setup' && (
            <div className="stack-lg">
              <div className="card stack-md" style={{ maxInlineSize: '46rem' }}>
                <h2 style={{ fontSize: 'var(--text-2xl)' }}>Préparer votre Examen Blanc (/20)</h2>
                <p className="text-secondary">
                  L’épreuve simule un contrôle complet du module SIM : <strong>20 questions</strong>{' '}
                  tirées de façon équilibrée (stratifiées sur les 7 chapitres),{' '}
                  <strong>25 minutes chronométrées</strong>, navigation libre entre les questions et
                  bilan détaillé par chapitre à la soumission.
                </p>

                <div className="field-group" style={{ maxInlineSize: '22rem' }}>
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
                    onClick={startMockExam}
                  >
                    <Play size={16} aria-hidden="true" />
                    <span>Démarrer l’examen blanc (25 min)</span>
                  </button>
                  {ALL_QUIZZES.length === 0 && (
                    <span className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                      En attente des données de quiz.
                    </span>
                  )}
                </div>
              </div>

              {progress.mockExamHistory.length > 0 && (
                <div className="stack-sm">
                  <h3 style={{ fontSize: 'var(--text-xl)' }}>Vos examens blancs précédents</h3>
                  <ResponsiveTable
                    caption="Historique des examens blancs enregistrés localement"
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

          {examPhase === 'running' && examQuestions.length > 0 && (
            <div className="stack-md">
              {/* Bandeau chronomètre + bouton soumettre */}
              <div
                className="card row-wrap"
                style={{ justifyContent: 'space-between', padding: 'var(--space-4)' }}
              >
                <div className="row-wrap" style={{ gap: 'var(--space-4)' }}>
                  <div
                    className="exam-timer"
                    data-urgent={examSecondsLeft <= 180 ? 'true' : undefined}
                    role="timer"
                    aria-label={`Temps restant : ${formatTimerMMSS(examSecondsLeft)}`}
                  >
                    <Clock size={17} aria-hidden="true" />
                    <span>{formatTimerMMSS(examSecondsLeft)}</span>
                  </div>

                  <span className="text-secondary tabular-nums" style={{ fontSize: 'var(--text-sm)' }}>
                    Répondues : <strong>{Object.keys(examAnswers).length}</strong> /{' '}
                    {examQuestions.length}
                  </span>
                </div>

                <button type="button" className="btn btn-primary" onClick={submitMockExam}>
                  Terminer et corriger l’examen
                </button>
              </div>

              {/* Grille de navigation rapide 1..20 */}
              <div className="card" style={{ padding: 'var(--space-4)' }}>
                <div className="field-label" style={{ marginBlockEnd: 'var(--space-2)' }}>
                  Navigation rapide entre les questions
                </div>
                <div className="exam-grid-nav" role="navigation" aria-label="Numéros des questions">
                  {examQuestions.map((q, idx) => {
                    const isAnswered = examAnswers[q.id] !== undefined;
                    const isCurrent = idx === examCurrentIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        className="exam-q-pill"
                        data-answered={isAnswered ? 'true' : undefined}
                        data-current={isCurrent ? 'true' : undefined}
                        aria-current={isCurrent ? 'step' : undefined}
                        aria-label={`Question ${idx + 1}${isAnswered ? ' (répondue)' : ' (sans réponse)'}`}
                        onClick={() => setExamCurrentIdx(idx)}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question active de l'examen */}
              {(() => {
                const q = examQuestions[examCurrentIdx];
                const chosen = examAnswers[q.id];
                const keyLabels = q.type === 'true-false' ? ['V', 'F'] : OPTION_LETTERS;

                return (
                  <article className="quiz-card stack-md">
                    <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                      <div className="row-wrap">
                        <span className="pill-badge mono tabular-nums">
                          Question {examCurrentIdx + 1} / {examQuestions.length}
                        </span>
                        <ChapterBadge chapterId={q.chapterId} />
                        <span className="pill-badge">{QUESTION_TYPE_LABELS[q.type]}</span>
                      </div>
                      <span className="pill-badge" data-tone={DIFFICULTY_TONES[q.difficulty]}>
                        {DIFFICULTY_LABELS[q.difficulty]}
                      </span>
                    </div>

                    <div style={{ fontSize: 'var(--text-lg)', fontWeight: 550 }}>
                      <RichText text={q.prompt} as="div" />
                    </div>

                    {q.codeSnippet && (
                      <CodeBlock
                        language={q.codeSnippet.language}
                        title="Extrait fourni"
                        code={q.codeSnippet.code}
                      />
                    )}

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

                    <div
                      className="row-wrap"
                      style={{
                        justifyContent: 'space-between',
                        paddingBlockStart: 'var(--space-3)',
                        borderBlockStart: '1px solid var(--border-subtle)',
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={examCurrentIdx === 0}
                        onClick={() => setExamCurrentIdx((i) => Math.max(0, i - 1))}
                      >
                        <ArrowLeft size={14} aria-hidden="true" />
                        <span>Précédente</span>
                      </button>

                      {examCurrentIdx < examQuestions.length - 1 ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            setExamCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))
                          }
                        >
                          <span>Suivante</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={submitMockExam}
                        >
                          Terminer et corriger
                        </button>
                      )}
                    </div>
                  </article>
                );
              })()}
            </div>
          )}

          {examPhase === 'finished' && latestExamReport && (
            <div className="stack-lg">
              <div className="card stack-md">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="stack-sm" style={{ gap: '0.2rem' }}>
                    <span className="pill-badge" data-tone={latestExamReport.scoreOver20 >= 10 ? 'success' : 'danger'}>
                      Bilan de votre examen blanc
                    </span>
                    <h2 className="tabular-nums" style={{ fontSize: 'var(--text-3xl)' }}>
                      Note : {latestExamReport.scoreOver20} / 20
                    </h2>
                    <p className="text-secondary">
                      {latestExamReport.correctCount} bonne{latestExamReport.correctCount > 1 ? 's' : ''} réponse
                      {latestExamReport.correctCount > 1 ? 's' : ''} sur{' '}
                      {latestExamReport.totalQuestions} · Temps utilisé :{' '}
                      <span className="mono tabular-nums">
                        {formatTimerMMSS(latestExamReport.durationSeconds)}
                      </span>
                    </p>
                  </div>

                  <div className="row-wrap">
                    <button type="button" className="btn btn-primary" onClick={startMockExam}>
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

              {/* Tableau bilan par chapitre */}
              <ResponsiveTable
                caption="Bilan détaillé par chapitre"
                headers={['Chapitre', 'Bonnes réponses', 'Réussite', 'Diagnostic']}
                rows={CHAPTER_STATIC_LIST.filter((ch) => latestExamReport.perChapter[ch.id]).map(
                  (ch) => {
                    const stat = latestExamReport.perChapter[ch.id]!;
                    const pct = Math.round((stat.correct / stat.total) * 100);
                    const verdict =
                      pct >= 80 ? 'Point fort' : pct >= 50 ? 'Moyen — à consolider' : 'Prioritaire à revoir';
                    return [
                      getChapterLabel(ch.id, CHAPTERS),
                      `${stat.correct} / ${stat.total}`,
                      `${pct} %`,
                      verdict,
                    ];
                  },
                )}
              />

              {/* Correction complète question par question */}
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
        <section aria-label="Mode Révision des erreurs">
          <div className="filters-bar">
            <div className="field-group">
              <label htmlFor="mistakes-chapter-filter" className="field-label">
                Filtrer par chapitre
              </label>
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
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginInlineStart: 'auto' }}
              onClick={refreshMistakeSession}
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Actualiser les erreurs ({currentMistakeQuestions.length})</span>
            </button>
          </div>

          {mistakePool.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2
                size={34}
                style={{ color: 'var(--status-success)' }}
                aria-hidden="true"
              />
              <h2 style={{ fontSize: 'var(--text-xl)' }}>Zéro erreur en attente !</h2>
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
            <div className="stack-md">
              {renderInteractiveQuestion(
                mistakePool[Math.min(mistakeIndex, mistakePool.length - 1)],
                Math.min(mistakeIndex, mistakePool.length - 1),
                mistakePool.length,
                mistakeSelectedOption,
                (optIdx) => {
                  const q = mistakePool[Math.min(mistakeIndex, mistakePool.length - 1)];
                  setMistakeSelectedOption(optIdx);
                  const ok = optIdx === q.correctIndex;
                  recordQuizAnswer(q.id, ok);
                  announce(
                    ok
                      ? 'Bravo, erreur corrigée !'
                      : 'Encore incorrecte — relisez l’explication ci-dessous.',
                  );
                },
                () => {
                  setMistakeIndex((i) => Math.max(0, i - 1));
                  setMistakeSelectedOption(null);
                },
                () => {
                  setMistakeIndex((i) => Math.min(mistakePool.length - 1, i + 1));
                  setMistakeSelectedOption(null);
                },
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
