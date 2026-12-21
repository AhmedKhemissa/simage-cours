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
import { CHAPTERS } from '../data/chapters';
import { ALL_EXERCISES } from '../data/exercises';
import {
  CHAPTER_STATIC_LIST,
  DIFFICULTY_LABELS,
  DIFFICULTY_TONES,
  EXERCISE_CATEGORIES,
  getChapterLabel,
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

  // Sauvegarde automatique avec debounce (400 ms)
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
          <div className="row-wrap">
            <span className="pill-badge mono" style={{ fontWeight: 700 }}>
              Ex. {exercise.number}
            </span>
            <ChapterBadge chapterId={exercise.chapterId} />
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
          <h2 style={{ fontSize: 'var(--text-xl)' }}>{exercise.title}</h2>
        </div>

        <div className="mastery-group" role="group" aria-label={`Auto-évaluation exercice ${exercise.number}`}>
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

      {/* Énoncé */}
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

      {/* Brouillon étudiant persistant */}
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
                  ? 'Enregistrement...'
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
          placeholder="Notez ici vos étapes de calcul, matrices intermédiaires ou réponses avant d'ouvrir le corrigé..."
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setIsDirty(true);
          }}
        />
      </div>

      {/* Accordéons natifs non exclusifs : Indice + Corrigé détaillé */}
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
              <span>Corrigé détaillé ({exercise.solution.length} étape{exercise.solution.length > 1 ? 's' : ''})</span>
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

  const filtered = useMemo(() => {
    return ALL_EXERCISES.filter((ex) => {
      if (chapterFilter !== 'all' && ex.chapterId !== chapterFilter) return false;
      if (categoryFilter !== 'all' && ex.category !== categoryFilter) return false;
      const st: ExerciseMasteryStatus = progress.exerciseStatus[ex.id] ?? 'todo';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [chapterFilter, categoryFilter, statusFilter, progress.exerciseStatus]);

  const masteredCount = useMemo(
    () =>
      ALL_EXERCISES.filter((ex) => progress.exerciseStatus[ex.id] === 'mastered').length,
    [progress.exerciseStatus],
  );

  return (
    <div className="container">
      <header className="view-header">
        <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div className="stack-sm" style={{ maxInlineSize: '46rem' }}>
            <div className="row-wrap">
              <PenTool size={20} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <span className="pill-badge">
                {ALL_EXERCISES.length} exercices & questions de cours corrigés
              </span>
            </div>
            <h1>Exercices & Questions de cours</h1>
            <p className="text-secondary">
              Entraînez-vous sur les démonstrations matricielles, traces d’algorithmes (Z-buffer,
              BSP, Quadtree, Phong, Ray Tracing) et shaders GLSL. Utilisez le brouillon intégré
              avant de dévoiler l’indice ou le corrigé détaillé.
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
        </div>
      </header>

      {/* Filtres & Contrôles Tout ouvrir / Tout fermer */}
      <section className="filters-bar" aria-label="Filtres des exercices">
        <div className="field-group">
          <label htmlFor="ex-filter-chapter" className="field-label">
            Chapitre
          </label>
          <select
            id="ex-filter-chapter"
            className="field-select"
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value as 'all' | ChapterId)}
          >
            <option value="all">Tous les chapitres (7)</option>
            {CHAPTER_STATIC_LIST.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {getChapterLabel(ch.id, CHAPTERS)}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="ex-filter-category" className="field-label">
            Catégorie
          </label>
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
        </div>

        <div className="field-group">
          <label htmlFor="ex-filter-status" className="field-label">
            Mon avancement
          </label>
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
        </div>

        <div className="row-wrap" style={{ marginInlineStart: 'auto' }}>
          <ExpandCollapseAllButton
            containerRef={listRef}
            groupKey="ex-hint"
            expandLabel="Ouvrir tous les indices"
            collapseLabel="Fermer tous les indices"
          />
          <ExpandCollapseAllButton
            containerRef={listRef}
            groupKey="ex-solution"
            expandLabel="Ouvrir tous les corrigés"
            collapseLabel="Fermer tous les corrigés"
          />
        </div>
      </section>

      <div
        className="text-secondary tabular-nums"
        style={{ fontSize: 'var(--text-xs)', marginBlockEnd: 'var(--space-4)' }}
      >
        {filtered.length} exercice{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <PenTool size={28} className="text-muted" aria-hidden="true" />
          <h2 style={{ fontSize: 'var(--text-xl)' }}>
            {ALL_EXERCISES.length === 0
              ? 'Exercices en attente des données de chapitres'
              : 'Aucun exercice ne correspond aux filtres sélectionnés'}
          </h2>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            {ALL_EXERCISES.length === 0
              ? 'Les 63 exercices corrigés des 7 chapitres seront affichés ici dès leur assemblage.'
              : 'Réinitialisez un filtre pour afficher davantage d’exercices.'}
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
        <div ref={listRef} className="exercise-list">
          {filtered.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              status={progress.exerciseStatus[ex.id] ?? 'todo'}
              savedDraft={progress.exerciseDrafts[ex.id] ?? ''}
              onStatusChange={(nextStatus) => {
                setExerciseStatus(ex.id, nextStatus);
                announce(`Exercice ${ex.number} marqué comme « ${MASTERY_LABELS[nextStatus]} ».`);
              }}
              onDraftCommit={(nextDraft) => setExerciseDraft(ex.id, nextDraft)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
