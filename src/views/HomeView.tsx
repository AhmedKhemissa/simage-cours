import React, { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  PenTool,
  Play,
  Timer,
} from 'lucide-react';
import type { ChapterId } from '../types/course';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUIZZES } from '../data/quizzes';
import { ALL_EXERCISES } from '../data/exercises';
import { ALL_FORMULAS } from '../data/formulas';
import {
  CHAPTER_STATIC_LIST,
  CHAPTER_STATIC_MAP,
  formatShortDate,
} from '../utils/courseHelpers';
import { useRouter } from '../hooks/useRouter';
import { useProgress } from '../hooks/useProgress';
import { ChapterBadge } from '../components/ui/ChapterBadge';

export function HomeView() {
  const { navigate, toHref } = useRouter();
  const { progress } = useProgress();

  const chapterItems = useMemo(() => {
    if (CHAPTERS.length > 0) {
      return CHAPTERS.map((ch) => ({
        id: ch.id,
        number: ch.number,
        slug: ch.slug,
        title: ch.title,
        shortTitle: ch.shortTitle,
        subtitle: ch.subtitle,
        slideCount: ch.slideCount,
        sectionCount: ch.sections.length + 2,
      }));
    }

    return CHAPTER_STATIC_LIST.map((ch) => ({
      id: ch.id,
      number: ch.number,
      slug: ch.slug,
      title: ch.shortTitle,
      shortTitle: ch.shortTitle,
      subtitle: 'Chapitre du module Synthèse d’Images.',
      slideCount: 0,
      sectionCount: 1,
    }));
  }, []);

  const stats = useMemo(() => {
    const completedChapters = CHAPTER_STATIC_LIST.filter(
      (ch) => progress.chaptersRead[ch.id]?.completed,
    ).length;

    const totalQuizzes = ALL_QUIZZES.length || 140;
    const answeredQuizzes = Object.values(progress.quizStats).length;
    const masteredQuizzes = Object.values(progress.quizStats).filter((s) => s.lastCorrect).length;
    const mistakeCount = Object.values(progress.quizStats).filter((s) => !s.lastCorrect).length;

    const totalExercises = ALL_EXERCISES.length || 63;
    const masteredExercises = Object.values(progress.exerciseStatus).filter(
      (s) => s === 'mastered',
    ).length;

    const latestExam = progress.mockExamHistory[0] ?? null;

    let resumeSlug = chapterItems[0]?.slug ?? 'introduction';
    let resumeChapterId: ChapterId = chapterItems[0]?.id ?? 'ch1';
    let latestVisitTime = 0;
    for (const ch of chapterItems) {
      const visitedAt = progress.chaptersRead[ch.id]?.lastVisitedAt;
      if (visitedAt) {
        const ts = Date.parse(visitedAt);
        if (!Number.isNaN(ts) && ts > latestVisitTime) {
          latestVisitTime = ts;
          resumeSlug = ch.slug;
          resumeChapterId = ch.id;
        }
      }
    }

    const avgQuizOver20 =
      answeredQuizzes > 0
        ? ((masteredQuizzes / answeredQuizzes) * 20).toFixed(1).replace('.', ',')
        : null;

    const overallChapterPct = Math.round((completedChapters / 7) * 100);

    return {
      completedChapters,
      overallChapterPct,
      totalQuizzes,
      masteredQuizzes,
      mistakeCount,
      avgQuizOver20,
      totalExercises,
      masteredExercises,
      latestExam,
      resumeSlug,
      resumeChapterId,
    };
  }, [progress, chapterItems]);

  const weakChapters = useMemo(() => {
    const results: Array<{
      chapterId: ChapterId;
      wrongQuizzes: number;
      reviewExercises: number;
    }> = [];

    for (const ch of CHAPTER_STATIC_LIST) {
      const wrongQuizzes = ALL_QUIZZES.filter(
        (q) => q.chapterId === ch.id && progress.quizStats[q.id]?.lastCorrect === false,
      ).length;
      const reviewExercises = ALL_EXERCISES.filter(
        (ex) => ex.chapterId === ch.id && progress.exerciseStatus[ex.id] === 'review',
      ).length;

      if (wrongQuizzes > 0 || reviewExercises > 0) {
        results.push({ chapterId: ch.id, wrongQuizzes, reviewExercises });
      }
    }

    results.sort(
      (a, b) => b.wrongQuizzes + b.reviewExercises - (a.wrongQuizzes + a.reviewExercises),
    );
    return results;
  }, [progress]);

  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(path);
  };

  return (
    <div className="container home-workspace">
      {/* Hero encadré Stitch + KPI 2×2 */}
      <section className="hero-card">
        <div className="stack-md">
          <p className="hero-eyebrow-text">USTHB · M2 Informatique Visuelle · Dr A. Dahmane</p>
          <h1>Synthèse d’Images — M2 Informatique Visuelle</h1>
          <p className="hero-lead">
            Plateforme de révision interactive dédiée au rendu 3D : transformations matricielles,
            pipeline GPU, modélisation 3D, visibilité, illumination de Phong, lancer de rayons et
            fractales.
          </p>
          <div className="row-wrap" style={{ gap: 'var(--space-3)', paddingBlockStart: 'var(--space-1)' }}>
            <a
              href={toHref(`/cours/${stats.resumeSlug}`)}
              className="btn btn-primary"
              onClick={(e) => handleNav(e, `/cours/${stats.resumeSlug}`)}
            >
              <Play size={16} aria-hidden="true" />
              <span>Reprendre le cours</span>
            </a>

            <a
              href={toHref('/quiz?mode=examen')}
              className="btn btn-secondary"
              onClick={(e) => handleNav(e, '/quiz?mode=examen')}
            >
              <Timer size={16} style={{ color: 'var(--accent-terracotta)' }} aria-hidden="true" />
              <span>Lancer un examen blanc</span>
            </a>
          </div>
        </div>

        {/* Bande de métriques 2×2 */}
        <aside className="kpi-grid" aria-label="Indicateurs du module">
          <div className="kpi-tile">
            <span className="kpi-value">7 chapitres</span>
            <span className="kpi-label">
              {stats.completedChapters} complété{stats.completedChapters > 1 ? 's' : ''} ·{' '}
              {stats.overallChapterPct} %
            </span>
          </div>

          <div className="kpi-tile">
            <span className="kpi-value">7 labos interactifs</span>
            <span className="kpi-label">Canvas 2D/3D & matrices 4×4</span>
          </div>

          <div className="kpi-tile">
            <span className="kpi-value" data-accent="primary">
              {stats.totalQuizzes} quiz
            </span>
            <span className="kpi-label">
              {stats.latestExam
                ? `Dernier examen : ${stats.latestExam.scoreOver20} / 20`
                : stats.avgQuizOver20
                  ? `Moyenne : ${stats.avgQuizOver20} / 20`
                  : `${stats.masteredQuizzes} maîtrisés`}
            </span>
          </div>

          <div className="kpi-tile">
            <span className="kpi-value">{stats.totalExercises} exercices</span>
            <span className="kpi-label">
              {stats.masteredExercises} maîtrisé{stats.masteredExercises > 1 ? 's' : ''} avec corrigé
            </span>
          </div>
        </aside>
      </section>

      {/* Grille des 7 chapitres (3 colonnes + Ch.7 pleine largeur — Stitch) */}
      <section className="stack-md" aria-label="Programme du module">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Programme du module (7 chapitres)</h2>
          <a
            href={toHref('/formulaire')}
            className="module-link module-link-primary row-wrap"
            style={{ gap: '0.35rem' }}
            onClick={(e) => handleNav(e, '/formulaire')}
          >
            <span>Ouvrir le formulaire ({ALL_FORMULAS.length || 62} formules)</span>
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="modules-grid">
          {chapterItems.map((ch) => {
            const chRead = progress.chaptersRead[ch.id];
            const visited = chRead?.sectionsVisited.length ?? 0;
            const pct = chRead?.completed
              ? 100
              : Math.min(99, Math.round((visited / Math.max(1, ch.sectionCount)) * 100));
            const isCurrent = !chRead?.completed && ch.id === stats.resumeChapterId && visited > 0;
            const isWide = ch.number === 7;

            if (isWide) {
              return (
                <article
                  key={ch.id}
                  className="module-card module-card-wide"
                  data-active={isCurrent ? 'true' : undefined}
                >
                  <div className="module-card-wide-inner">
                    <div className="stack-sm" style={{ gap: '0.3rem', maxInlineSize: '42rem' }}>
                      <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
                        <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)' }}>
                          <a
                            href={toHref(`/cours/${ch.slug}`)}
                            style={{ color: 'inherit', textDecoration: 'none' }}
                            onClick={(e) => handleNav(e, `/cours/${ch.slug}`)}
                          >
                            {ch.number}. {ch.title}
                          </a>
                        </h3>
                        <span
                          className="tabular-nums"
                          style={{
                            fontSize: 'var(--text-xs)',
                            fontWeight: 600,
                            color: chRead?.completed ? 'var(--status-success)' : 'var(--text-secondary)',
                          }}
                        >
                          {pct} %
                        </span>
                        {chRead?.completed && (
                          <CheckCircle2
                            size={16}
                            style={{ color: 'var(--status-success)' }}
                            aria-label="Terminé"
                          />
                        )}
                      </div>
                      <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
                        {ch.subtitle}
                      </p>
                    </div>

                    <div className="row-wrap" style={{ gap: 'var(--space-4)', flexShrink: 0 }}>
                      <div style={{ inlineSize: '10rem' }}>
                        <progress
                          className="progress-bar"
                          value={pct}
                          max={100}
                          style={{
                            '--progress-color': chRead?.completed
                              ? 'var(--status-success)'
                              : 'var(--accent-primary)',
                          } as React.CSSProperties}
                          aria-label={`Progression du chapitre ${ch.number} : ${pct}%`}
                        />
                      </div>
                      <a
                        href={toHref(`/cours/${ch.slug}`)}
                        className="module-link module-link-primary"
                        onClick={(e) => handleNav(e, `/cours/${ch.slug}`)}
                      >
                        Cours
                      </a>
                      <a
                        href={toHref(`/cours/${ch.slug}#laboratoire`)}
                        className="module-link"
                        onClick={(e) => handleNav(e, `/cours/${ch.slug}#laboratoire`)}
                      >
                        Labo
                      </a>
                      <a
                        href={toHref(`/quiz?chapitre=${ch.id}`)}
                        className="module-link"
                        onClick={(e) => handleNav(e, `/quiz?chapitre=${ch.id}`)}
                      >
                        Quiz
                      </a>
                    </div>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={ch.id}
                className="module-card"
                data-active={isCurrent ? 'true' : undefined}
              >
                <div className="stack-sm">
                  <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        color: chRead?.completed
                          ? 'var(--status-success)'
                          : pct > 0
                            ? 'var(--accent-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      {pct} %
                    </span>
                    {chRead?.completed ? (
                      <CheckCircle2
                        size={17}
                        style={{ color: 'var(--status-success)' }}
                        aria-label="Terminé"
                      />
                    ) : isCurrent ? (
                      <span className="pill-badge" data-tone="info">
                        En cours
                      </span>
                    ) : (
                      <span className="text-muted mono" style={{ fontSize: 'var(--text-xs)' }}>
                        {ch.slideCount > 0 ? `${ch.slideCount} diapos` : ''}
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)' }}>
                    <a
                      href={toHref(`/cours/${ch.slug}`)}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                      onClick={(e) => handleNav(e, `/cours/${ch.slug}`)}
                    >
                      {ch.number}. {ch.title}
                    </a>
                  </h3>

                  <p className="text-secondary" style={{ fontSize: 'var(--text-sm)', lineHeight: 1.5 }}>
                    {ch.subtitle}
                  </p>

                  <progress
                    className="progress-bar"
                    value={pct}
                    max={100}
                    style={{
                      marginBlockStart: 'var(--space-1)',
                      '--progress-color': chRead?.completed
                        ? 'var(--status-success)'
                        : 'var(--accent-primary)',
                    } as React.CSSProperties}
                    aria-label={`Progression du chapitre ${ch.number} : ${pct}%`}
                  />
                </div>

                <footer className="module-card-links">
                  <a
                    href={toHref(`/cours/${ch.slug}`)}
                    className="module-link module-link-primary"
                    onClick={(e) => handleNav(e, `/cours/${ch.slug}`)}
                  >
                    Cours
                  </a>
                  <a
                    href={toHref(`/cours/${ch.slug}#laboratoire`)}
                    className="module-link"
                    onClick={(e) => handleNav(e, `/cours/${ch.slug}#laboratoire`)}
                  >
                    Labo
                  </a>
                  <a
                    href={toHref(`/quiz?chapitre=${ch.id}`)}
                    className="module-link"
                    onClick={(e) => handleNav(e, `/quiz?chapitre=${ch.id}`)}
                  >
                    Quiz
                  </a>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Points à retravailler & Historique Examens Blancs */}
      <section className="two-col-panels" aria-label="Suivi personnalisé">
        <div className="card stack-md">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div className="row-wrap">
              <AlertCircle
                size={18}
                style={{ color: 'var(--accent-terracotta)' }}
                aria-hidden="true"
              />
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
                Points à retravailler
              </h2>
            </div>
            {stats.mistakeCount > 0 && (
              <a
                href={toHref('/quiz?mode=erreurs')}
                className="btn btn-secondary btn-sm"
                onClick={(e) => handleNav(e, '/quiz?mode=erreurs')}
              >
                Réviser {stats.mistakeCount} erreur{stats.mistakeCount > 1 ? 's' : ''}
              </a>
            )}
          </div>

          {weakChapters.length === 0 ? (
            <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Aucun point faible détecté pour le moment. Répondez aux quiz ou marquez vos exercices
              « À revoir » pour faire apparaître ici un plan de révision ciblé.
            </p>
          ) : (
            <div className="stack-sm">
              {weakChapters.map((item) => {
                const meta = CHAPTER_STATIC_MAP[item.chapterId];
                return (
                  <div
                    key={item.chapterId}
                    className="row-wrap"
                    style={{
                      justifyContent: 'space-between',
                      padding: 'var(--space-3)',
                      backgroundColor: 'var(--surface-subtle)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="row-wrap">
                      <ChapterBadge chapterId={item.chapterId} shortTitle={meta.shortTitle} />
                      {item.wrongQuizzes > 0 && (
                        <span className="pill-badge" data-tone="danger">
                          {item.wrongQuizzes} QCM raté{item.wrongQuizzes > 1 ? 's' : ''}
                        </span>
                      )}
                      {item.reviewExercises > 0 && (
                        <span className="pill-badge" data-tone="terracotta">
                          {item.reviewExercises} exo{item.reviewExercises > 1 ? 's' : ''} à revoir
                        </span>
                      )}
                    </div>
                    <div className="row-wrap">
                      {item.wrongQuizzes > 0 && (
                        <a
                          href={toHref(`/quiz?mode=erreurs&chapitre=${item.chapterId}`)}
                          className="btn btn-ghost btn-sm"
                          onClick={(e) =>
                            handleNav(e, `/quiz?mode=erreurs&chapitre=${item.chapterId}`)
                          }
                        >
                          Corriger QCM
                        </a>
                      )}
                      {item.reviewExercises > 0 && (
                        <a
                          href={toHref(`/exercices?chapitre=${item.chapterId}`)}
                          className="btn btn-ghost btn-sm"
                          onClick={(e) => handleNav(e, `/exercices?chapitre=${item.chapterId}`)}
                        >
                          <PenTool size={13} aria-hidden="true" />
                          <span>Exercices</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card stack-md">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div className="row-wrap">
              <Clock size={18} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
                Historique Examens Blancs
              </h2>
            </div>
            <a
              href={toHref('/quiz?mode=examen')}
              className="btn btn-secondary btn-sm"
              onClick={(e) => handleNav(e, '/quiz?mode=examen')}
            >
              Nouvel examen
            </a>
          </div>

          {progress.mockExamHistory.length === 0 ? (
            <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Aucun examen blanc enregistré. Lancez une simulation de 20 questions en 25 minutes
              pour évaluer votre préparation sur l’ensemble des 7 chapitres.
            </p>
          ) : (
            <div className="stack-sm">
              {progress.mockExamHistory.slice(0, 4).map((exam) => (
                <div
                  key={exam.id}
                  className="row-wrap"
                  style={{
                    justifyContent: 'space-between',
                    padding: 'var(--space-3)',
                    backgroundColor: 'var(--surface-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="stack-sm" style={{ gap: '0.1rem' }}>
                    <strong className="tabular-nums" style={{ fontSize: 'var(--text-sm)' }}>
                      Note : {exam.scoreOver20} / 20 ({exam.correctCount}/{exam.totalQuestions})
                    </strong>
                    <span className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {formatShortDate(exam.dateIso)} · {Math.max(1, Math.round(exam.durationSeconds / 60))} min
                    </span>
                  </div>
                  <span
                    className="pill-badge"
                    data-tone={
                      exam.scoreOver20 >= 14
                        ? 'success'
                        : exam.scoreOver20 >= 10
                          ? 'terracotta'
                          : 'danger'
                    }
                  >
                    {exam.scoreOver20 >= 14
                      ? 'Solide'
                      : exam.scoreOver20 >= 10
                        ? 'Acquis'
                        : 'À consolider'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
