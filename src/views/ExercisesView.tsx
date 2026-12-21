import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Lightbulb,
  PenTool,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  ChapterId,
  CourseExercise,
  ExerciseCategory,
  ExerciseMasteryStatus,
} from '../types/course';
import { ALL_EXERCISES } from '../data/exercises';
import {
  CHAPTER_STATIC_LIST,
  DIFFICULTY_LABELS,
  DIFFICULTY_TONES,
  EXERCISE_CATEGORIES,
  MASTERY_LABELS,
} from '../utils/courseHelpers';
import { useRouter } from '../hooks/useRouter';
import { useProgress } from '../hooks/useProgress';
import { useAnnouncer } from '../hooks/useAnnouncer';
import { ChapterBadge } from '../components/ui/ChapterBadge';
import { RichText } from '../components/ui/RichText';
import { MathBlock } from '../components/ui/MathBlock';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ResponsiveTable } from '../components/ui/ResponsiveTable';
import { Callout } from '../components/ui/Callout';
import {
  DisclosureAccordion,
  ExpandCollapseAllButton,
} from '../components/ui/DisclosureAccordion';
import { ProgressBar } from '../components/ui/ProgressBar';

const PAGE_STEP = 12;

interface ExerciseCardProps {
  exercise: CourseExercise;
  status: ExerciseMasteryStatus;
  savedDraft: string;
  onStatusChange: (status: ExerciseMasteryStatus) => void;
  onDraftCommit: (draft: string) => void;
}

function ExerciseCard({
  exercise,
  status,
  savedDraft,
  onStatusChange,
  onDraftCommit,
}: ExerciseCardProps) {
  const [draft, setDraft] = useState(savedDraft);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    setDraft(savedDraft);
    setIsDirty(false);
  }, [savedDraft, exercise.id]);

  useEffect(() => {
    if (!isDirty) return;
    const timer = window.setTimeout(() => {
      onDraftCommit(draft);
      setIsDirty(false);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [draft, isDirty, onDraftCommit]);

  const draftId = `draft-${exercise.id}`;

  return (
    <article id={exercise.id} className="exercise-card">
      <header className="exercise-card-header">
        <div className="stack-sm" style={{ gap: '0.35rem', flex: '1 1 20rem' }}>
          <div className="row-wrap" style={{ gap: 'var(--space-1)' }}>
            <span className="pill-badge mono" style={{ fontWeight: 600 }}>
              Ex. {exercise.number}
            </span>
            <ChapterBadge chapterId={exercise.chapterId} compact />
            <span className="pill-badge">{exercise.category}</span>
            <span className="pill-badge" data-tone={DIFFICULTY_TONES[exercise.difficulty]}>
              {DIFFICULTY_LABELS[exercise.difficulty]}
            </span>
            <span className="pill-badge">
              <Clock size={12} aria-hidden="true" />
              <span>~{exercise.estimatedMinutes} min</span>
            </span>
            {exercise.slideRef && <span className="section-slide-ref">{exercise.slideRef}</span>}
          </div>
          <h2 style={{ fontSize: 'var(--text-lg)' }}>{exercise.title}</h2>
        </div>

        <div
          className="mastery-group"
          role="group"
          aria-label={`Auto-évaluation exercice ${exercise.number}`}
        >
          {(['todo', 'review', 'mastered'] as ExerciseMasteryStatus[]).map((st) => {
            const active = status === st;
            const Icon =
              st === 'mastered' ? CheckCircle2 : st === 'review' ? RefreshCw : Circle;
            return (
              <button
                key={st}
                type="button"
                className="mastery-btn"
                data-status={st}
                aria-pressed={active}
                onClick={() => onStatusChange(st)}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{MASTERY_LABELS[st]}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="stack-md">
        <RichText text={exercise.prompt} as="p" />

        {exercise.givenLatex && <MathBlock latex={exercise.givenLatex} compact />}

        {exercise.codeSnippet && (
          <CodeBlock
            language={exercise.codeSnippet.language}
            title="Code fourni"
            code={exercise.codeSnippet.code}
          />
        )}

        {exercise.dataTable && (
          <ResponsiveTable
            caption={exercise.dataTable.caption}
            headers={exercise.dataTable.headers}
            rows={exercise.dataTable.rows}
          />
        )}

        {exercise.subQuestions && exercise.subQuestions.length > 0 && (
          <ol className="prose-list" style={{ listStyleType: 'lower-alpha' }}>
            {exercise.subQuestions.map((sq, idx) => (
              <li key={idx}>
                <RichText text={sq} />
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="draft-box">
        <div className="draft-header">
          <label htmlFor={draftId} className="field-label">
            Mon brouillon de recherche
          </label>
          <div className="row-wrap">
            <span className="text-muted row-wrap" style={{ fontSize: 'var(--text-xs)', gap: '0.3rem' }}>
              <Save size={12} aria-hidden="true" />
              <span>
                {isDirty
                  ? 'Enregistrement…'
                  : draft.trim()
                    ? 'Brouillon enregistré localement'
                    : 'Sauvegarde auto locale'}
              </span>
            </span>
            {draft.trim().length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setDraft('');
                  setIsDirty(false);
                  onDraftCommit('');
                }}
                aria-label={`Effacer le brouillon de l'exercice ${exercise.number}`}
              >
                <Trash2 size={13} aria-hidden="true" />
                <span>Effacer</span>
              </button>
            )}
          </div>
        </div>
        <textarea
          id={draftId}
          className="field-textarea"
          placeholder="Notez ici vos étapes de calcul, matrices intermédiaires ou réponses avant d'ouvrir le corrigé…"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setIsDirty(true);
          }}
        />
      </div>

      <div>
        <DisclosureAccordion
          tone="hint"
          groupKey="ex-hint"
          summary={
            <span className="row-wrap">
              <Lightbulb size={15} aria-hidden="true" />
              <span>Indice méthodologique</span>
            </span>
          }
        >
          <RichText text={exercise.hint} as="p" />
        </DisclosureAccordion>

        <DisclosureAccordion
          tone="solution"
          groupKey="ex-solution"
          summary={
            <span className="row-wrap">
              <Sparkles size={15} aria-hidden="true" />
              <span>
                Corrigé détaillé ({exercise.solution.length} étape
                {exercise.solution.length > 1 ? 's' : ''})
              </span>
            </span>
          }
        >
          <div className="solution-steps">
            {exercise.solution.map((step, sIdx) => (
              <div key={sIdx} className="solution-step stack-sm">
                {step.heading && <div className="solution-step-heading">{step.heading}</div>}
                <RichText text={step.text} as="p" />
                {step.latex && <MathBlock latex={step.latex} compact />}
                {step.code && (
                  <CodeBlock
                    language={step.code.language}
                    title={`Étape ${sIdx + 1}`}
                    code={step.code.content}
                  />
                )}
              </div>
            ))}

            {exercise.keyTakeaway && (
              <Callout
                variant="exam"
                title="Point clé & piège classique"
                body={[exercise.keyTakeaway]}
              />
            )}
          </div>
        </DisclosureAccordion>
      </div>
    </article>
  );
}

export function ExercisesView() {
  const { searchParams } = useRouter();
  const { progress, setExerciseStatus, setExerciseDraft } = useProgress();
  const { announce } = useAnnouncer();
  const listRef = useRef<HTMLDivElement | null>(null);

  const initialCh = (searchParams.get('chapitre') as ChapterId | null) ?? 'all';
  const initialCat = (searchParams.get('categorie') as ExerciseCategory | null) ?? 'all';

  const [chapterFilter, setChapterFilter] = useState<'all' | ChapterId>(
    CHAPTER_STATIC_LIST.some((c) => c.id === initialCh) ? initialCh : 'all',
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExerciseCategory>(
    EXERCISE_CATEGORIES.includes(initialCat as ExerciseCategory)
      ? (initialCat as ExerciseCategory)
      : 'all',
  );
  const [statusFilter, setStatusFilter] = useState<'all' | ExerciseMasteryStatus>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  useEffect(() => {
    const paramCh = searchParams.get('chapitre') as ChapterId | null;
    if (paramCh && CHAPTER_STATIC_LIST.some((c) => c.id === paramCh)) {
      setChapterFilter(paramCh);
    }
    const paramCat = searchParams.get('categorie') as ExerciseCategory | null;
    if (paramCat && EXERCISE_CATEGORIES.includes(paramCat)) {
      setCategoryFilter(paramCat);
    }
  }, [searchParams]);

  // Réinitialise la pagination au changement de filtre (sauf si ancre #ex-chX-YY présente)
  useEffect(() => {
    if (window.location.hash.startsWith('#ex-')) {
      setVisibleCount(ALL_EXERCISES.length);
    } else {
      setVisibleCount(PAGE_STEP);
    }
  }, [chapterFilter, categoryFilter, statusFilter]);

  const filtered = useMemo(() => {
    return ALL_EXERCISES.filter((ex) => {
      if (chapterFilter !== 'all' && ex.chapterId !== chapterFilter) return false;
      if (categoryFilter !== 'all' && ex.category !== categoryFilter) return false;
      const st: ExerciseMasteryStatus = progress.exerciseStatus[ex.id] ?? 'todo';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [chapterFilter, categoryFilter, statusFilter, progress.exerciseStatus]);

  const displayed = useMemo(
    () => (chapterFilter === 'all' ? filtered.slice(0, visibleCount) : filtered),
    [chapterFilter, filtered, visibleCount],
  );

  const masteredCount = useMemo(
    () =>
      ALL_EXERCISES.filter((ex) => progress.exerciseStatus[ex.id] === 'mastered').length,
    [progress.exerciseStatus],
  );

  return (
    <div className="container page-workspace">
      <header className="view-header">
        <div className="stack-sm" style={{ gap: '0.25rem', maxInlineSize: '44rem' }}>
          <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
            <h1 style={{ fontSize: 'var(--text-2xl)' }}>Exercices & Questions de cours</h1>
            <span className="pill-badge tabular-nums">
              {ALL_EXERCISES.length} exercices corrigés
            </span>
          </div>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Démonstrations matricielles, traces d’algorithmes (Z-buffer, BSP, Quadtree, Phong, Ray
            Tracing) et shaders GLSL avec brouillon local, indice et corrigé pas à pas.
          </p>
        </div>

        <div style={{ minInlineSize: '15rem' }}>
          <ProgressBar
            value={masteredCount}
            max={ALL_EXERCISES.length || 63}
            label="Exercices maîtrisés"
            accentColor="var(--status-success)"
          />
        </div>
      </header>

      {/* Barre de filtres moderne avec pilules de chapitres (cohérente Stitch) */}
      <section className="filters-bar-sticky" style={{ position: 'static' }} aria-label="Filtres des exercices">
        <div className="chapter-pills-row" role="group" aria-label="Filtrer par chapitre">
          <button
            type="button"
            className="chapter-pill"
            aria-pressed={chapterFilter === 'all'}
            onClick={() => setChapterFilter('all')}
          >
            Tous ({ALL_EXERCISES.length})
          </button>
          {CHAPTER_STATIC_LIST.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className="chapter-pill"
              aria-pressed={chapterFilter === ch.id}
              onClick={() => setChapterFilter(ch.id)}
            >
              Ch. {ch.number}
            </button>
          ))}
        </div>

        <div className="row-wrap" style={{ justifyContent: 'space-between', gap: 'var(--space-3)' }}>
          <div className="filter-inline-group">
            <label className="field-inline" htmlFor="ex-filter-category">
              <span className="field-label">Catégorie</span>
              <select
                id="ex-filter-category"
                className="field-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | ExerciseCategory)}
              >
                <option value="all">Toutes les catégories</option>
                {EXERCISE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-inline" htmlFor="ex-filter-status">
              <span className="field-label">Avancement</span>
              <select
                id="ex-filter-status"
                className="field-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | ExerciseMasteryStatus)}
              >
                <option value="all">Tous les statuts</option>
                <option value="todo">À faire</option>
                <option value="review">À revoir</option>
                <option value="mastered">Maîtrisé</option>
              </select>
            </label>
          </div>

          <div className="row-wrap">
            <ExpandCollapseAllButton
              containerRef={listRef}
              groupKey="ex-hint"
              expandLabel="Ouvrir les indices"
              collapseLabel="Fermer les indices"
            />
            <ExpandCollapseAllButton
              containerRef={listRef}
              groupKey="ex-solution"
              expandLabel="Ouvrir les corrigés"
              collapseLabel="Fermer les corrigés"
            />
          </div>
        </div>
      </section>

      <div className="text-secondary tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
        Affichage de {displayed.length} sur {filtered.length} exercice{filtered.length > 1 ? 's' : ''}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <PenTool size={28} className="text-muted" aria-hidden="true" />
          <h2 style={{ fontSize: 'var(--text-lg)' }}>
            Aucun exercice ne correspond aux filtres sélectionnés
          </h2>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Réinitialisez un filtre pour afficher davantage d’exercices.
          </p>
          {(chapterFilter !== 'all' || categoryFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setChapterFilter('all');
                setCategoryFilter('all');
                setStatusFilter('all');
              }}
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <>
          <div ref={listRef} className="exercise-list">
            {displayed.map((ex) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                status={progress.exerciseStatus[ex.id] ?? 'todo'}
                savedDraft={progress.exerciseDrafts[ex.id] ?? ''}
                onStatusChange={(nextStatus) => {
                  setExerciseStatus(ex.id, nextStatus);
                  announce(
                    `Exercice ${ex.number} marqué comme « ${MASTERY_LABELS[nextStatus]} ».`,
                  );
                }}
                onDraftCommit={(nextDraft) => setExerciseDraft(ex.id, nextDraft)}
              />
            ))}
          </div>

          {displayed.length < filtered.length && (
            <div className="row-wrap" style={{ justifyContent: 'center', paddingBlock: 'var(--space-4)' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setVisibleCount((c) => c + PAGE_STEP)}
              >
                Afficher {Math.min(PAGE_STEP, filtered.length - displayed.length)} exercices de plus
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setVisibleCount(filtered.length)}
              >
                Tout afficher ({filtered.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
