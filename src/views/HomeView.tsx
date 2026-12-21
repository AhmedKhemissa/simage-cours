import React, { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Layers,
  PenTool,
} from 'lucide-react';
import type { ChapterId } from '../types/course';
import { CHAPTERS } from '../data/chapters';
import { ALL_QUIZZES } from '../data/quizzes';
import { ALL_EXERCISES } from '../data/exercises';
import {
  CHAPTER_STATIC_LIST,
  CHAPTER_STATIC_MAP,
  formatShortDate,
  getChapterAccentVar,
} from '../utils/courseHelpers';
import { useRouter } from '../hooks/useRouter';
import { useProgress } from '../hooks/useProgress';
import { ChapterBadge } from '../components/ui/ChapterBadge';
import { ProgressBar } from '../components/ui/ProgressBar';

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
        estimatedMinutes: ch.estimatedMinutes,
        keywords: ch.keywords,
        labTitle: ch.lab.title,
        sectionCount: ch.sections.length + 2,
      }));
    }

    return CHAPTER_STATIC_LIST.map((ch) => ({
      id: ch.id,
      number: ch.number,
      slug: ch.slug,
      title: `Chapitre ${ch.number} — ${ch.shortTitle}`,
      shortTitle: ch.shortTitle,
      subtitle: 'Contenu du chapitre en cours d’assemblage.',
      slideCount: 0,
      estimatedMinutes: 25,
      keywords: [] as string[],
      labTitle: `Laboratoire Ch.${ch.number}`,
      sectionCount: 1,
    }));
  }, []);

  const stats = useMemo(() => {
    const completedChapters = CHAPTER_STATIC_LIST.filter(
      (ch) => progress.chaptersRead[ch.id]?.completed,
    ).length;

    const totalQuizzes = ALL_QUIZZES.length || 140;
    const masteredQuizzes = Object.values(progress.quizStats).filter((s) => s.lastCorrect).length;
    const mistakeCount = Object.values(progress.quizStats).filter((s) => !s.lastCorrect).length;

    const totalExercises = ALL_EXERCISES.length || 63;
    const masteredExercises = Object.values(progress.exerciseStatus).filter(
      (s) => s === 'mastered',
    ).length;
    const reviewExercises = Object.values(progress.exerciseStatus).filter(
      (s) => s === 'review',
    ).length;

    const latestExam = progress.mockExamHistory[0] ?? null;

    // Dernier chapitre visité pour "Reprendre le cours"
    let resumeSlug = chapterItems[0]?.slug ?? 'introduction';
    let latestVisitTime = 0;
    for (const ch of chapterItems) {
      const visitedAt = progress.chaptersRead[ch.id]?.lastVisitedAt;
      if (visitedAt) {
        const ts = Date.parse(visitedAt);
        if (!Number.isNaN(ts) && ts > latestVisitTime) {
          latestVisitTime = ts;
          resumeSlug = ch.slug;
        }
      }
    }

    return {
      completedChapters,
      totalQuizzes,
      masteredQuizzes,
      mistakeCount,
      totalExercises,
      masteredExercises,
      reviewExercises,
      latestExam,
      resumeSlug,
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
    <div>
      {/* Hero éditorial + Tableau de bord de progression */}
      <section className="home-hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <GraduationCap size={15} aria-hidden="true" />
              <span>USTHB · Master 2 Informatique Visuelle · Dr A. Dahmane</span>
            </div>

            <h1>Synthèse d’Images — Cours interactif & Laboratoires 2D/3D</h1>

            <p className="hero-lead">
              Maîtrisez l’ensemble du pipeline infographique — des matrices homogènes et du GPU
              OpenGL/GLSL jusqu’au Z-buffer, au modèle de Phong, au lancer de rayons et aux
              fractales de Mandelbrot — avec des simulateurs interactifs, des QCM chronométrés et
              des exercices corrigés étape par étape.
            </p>

            <div className="row-wrap" style={{ gap: 'var(--space-3)' }}>
              <a
                href={toHref(`/cours/${stats.resumeSlug}`)}
                className="btn btn-primary"
                onClick={(e) => handleNav(e, `/cours/${stats.resumeSlug}`)}
              >
                <BookOpen size={16} aria-hidden="true" />
                <span>Reprendre le cours</span>
              </a>

              <a
                href={toHref('/quiz?mode=examen')}
                className="btn btn-secondary"
                onClick={(e) => handleNav(e, '/quiz?mode=examen')}
              >
                <Award size={16} aria-hidden="true" />
                <span>Lancer un examen blanc (/20)</span>
              </a>

              <a
                href={toHref('/formulaire')}
                className="btn btn-ghost"
                onClick={(e) => handleNav(e, '/formulaire')}
              >
                <Calculator size={16} aria-hidden="true" />
                <span>Formulaire de révision</span>
              </a>
            </div>
          </div>

          <aside className="hero-stats-card" aria-label="Tableau de bord de votre progression">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <strong style={{ fontSize: 'var(--text-base)' }}>Votre progression locale</strong>
              <span className="pill-badge">7 chapitres · 7 labos</span>
            </div>

            <div className="kpi-grid">
              <div className="kpi-tile">
                <div className="kpi-value">
                  {stats.completedChapters}
                  <span className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                    /7
                  </span>
                </div>
                <div className="kpi-label">Chapitres terminés</div>
              </div>

              <div className="kpi-tile">
                <div className="kpi-value">
                  {stats.masteredQuizzes}
                  <span className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                    /{stats.totalQuizzes}
                  </span>
                </div>
                <div className="kpi-label">Questions maîtrisées</div>
              </div>

              <div className="kpi-tile">
                <div className="kpi-value">
                  {stats.masteredExercises}
                  <span className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                    /{stats.totalExercises}
                  </span>
                </div>
                <div className="kpi-label">Exercices maîtrisés</div>
              </div>

              <div className="kpi-tile">
                <div className="kpi-value">
                  {stats.latestExam ? `${stats.latestExam.scoreOver20}` : '—'}
                  <span className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                    /20
                  </span>
                </div>
                <div className="kpi-label">Dernier examen blanc</div>
              </div>
            </div>

            <ProgressBar
              value={stats.completedChapters + stats.masteredQuizzes + stats.masteredExercises}
              max={7 + stats.totalQuizzes + stats.totalExercises}
              label="Avancement global du module"
            />
          </aside>
        </div>
      </section>

      {/* Pipeline des 7 chapitres */}
      <section className="container" style={{ paddingBlockStart: 'var(--space-8)' }}>
        <div
          className="row-wrap"
          style={{ justifyContent: 'space-between', marginBlockEnd: 'var(--space-4)' }}
        >
          <div className="stack-sm" style={{ gap: '0.2rem' }}>
            <h2 style={{ fontSize: 'var(--text-2xl)' }}>Pipeline des 7 chapitres du cours</h2>
            <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Suivez le cheminement logique du cours officiel : de la modélisation 3D à la synthèse
              procédurale.
            </p>
          </div>
          <span className="pill-badge">
            <Layers size={14} aria-hidden="true" />
            <span>{ALL_QUIZZES.length || 140} QCM · {ALL_EXERCISES.length || 63} exercices</span>
          </span>
        </div>

        {/* Ruban visuel du pipeline */}
        <nav className="pipeline-ribbon" aria-label="Pipeline des 7 chapitres">
          {chapterItems.map((ch, idx) => {
            const done = progress.chaptersRead[ch.id]?.completed ?? false;
            return (
              <React.Fragment key={ch.id}>
                <a
                  href={toHref(`/cours/${ch.slug}`)}
                  className="pipeline-node"
                  onClick={(e) => handleNav(e, `/cours/${ch.slug}`)}
                >
                  <span
                    className="chapter-badge-dot"
                    style={{ backgroundColor: getChapterAccentVar(ch.id) }}
                    aria-hidden="true"
                  />
                  <span>
                    {ch.number}. {ch.shortTitle}
                  </span>
                  {done && (
                    <CheckCircle2
                      size={14}
                      aria-label="Terminé"
                      style={{ color: 'var(--status-success)' }}
                    />
                  )}
                </a>
                {idx < chapterItems.length - 1 && (
                  <ArrowRight size={15} className="pipeline-arrow" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Cartes des 7 chapitres */}
        <div className="pipeline-grid">
          {chapterItems.map((ch) => {
            const chRead = progress.chaptersRead[ch.id];
            const visited = chRead?.sectionsVisited.length ?? 0;
            const chQuizzes = ALL_QUIZZES.filter((q) => q.chapterId === ch.id);
            const chAnswered = chQuizzes.filter((q) => progress.quizStats[q.id]);
            const chCorrect = chAnswered.filter((q) => progress.quizStats[q.id]?.lastCorrect);
            const quizPct =
              chAnswered.length > 0
                ? Math.round((chCorrect.length / chAnswered.length) * 100)
                : null;
            const accent = getChapterAccentVar(ch.id);

            return (
              <article
                key={ch.id}
                className="card card-interactive chapter-card"
                style={{ '--card-accent': accent } as React.CSSProperties}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <ChapterBadge chapterId={ch.id} shortTitle={ch.shortTitle} />
                  {chRead?.completed ? (
                    <span className="pill-badge" data-tone="success">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      <span>Lu</span>
                    </span>
                  ) : (
                    <span className="text-muted mono" style={{ fontSize: 'var(--text-xs)' }}>
                      {ch.slideCount > 0 ? `${ch.slideCount} diapos` : `~${ch.estimatedMinutes} min`}
                    </span>
                  )}
                </div>

                <div>
                  <h3 style={{ fontSize: 'var(--text-lg)', marginBlockEnd: '0.3rem' }}>
                    <a
                      href={toHref(`/cours/${ch.slug}`)}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                      onClick={(e) => handleNav(e, `/cours/${ch.slug}`)}
                    >
                      {ch.title}
                    </a>
                  </h3>
                  <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
                    {ch.subtitle}
                  </p>
                </div>

                <div className="row-wrap">
                  <span className="pill-badge" data-tone="info">
                    <FlaskConical size={12} aria-hidden="true" />
                    <span>{ch.labTitle}</span>
                  </span>
                  {quizPct !== null && (
                    <span
                      className="pill-badge tabular-nums"
                      data-tone={quizPct >= 75 ? 'success' : quizPct >= 50 ? 'warning' : 'danger'}
                    >
                      Quiz : {quizPct}%
                    </span>
                  )}
                </div>

                {ch.keywords.length > 0 && (
                  <div className="chapter-card-keywords">
                    {ch.keywords.slice(0, 4).map((kw) => (
                      <span key={kw} className="keyword-tag">
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                <ProgressBar
                  value={chRead?.completed ? ch.sectionCount : Math.min(visited, ch.sectionCount)}
                  max={ch.sectionCount}
                  label="Lecture"
                  accentColor={accent}
                />

                <div className="chapter-card-footer">
                  <a
                    href={toHref(`/cours/${ch.slug}`)}
                    className="btn btn-primary btn-sm"
                    onClick={(e) => handleNav(e, `/cours/${ch.slug}`)}
                  >
                    <BookOpen size={14} aria-hidden="true" />
                    <span>Cours</span>
                  </a>
                  <a
                    href={toHref(`/cours/${ch.slug}#laboratoire`)}
                    className="btn btn-secondary btn-sm"
                    onClick={(e) => handleNav(e, `/cours/${ch.slug}#laboratoire`)}
                  >
                    <FlaskConical size={14} aria-hidden="true" />
                    <span>Labo</span>
                  </a>
                  <a
                    href={toHref(`/quiz?chapitre=${ch.id}`)}
                    className="btn btn-ghost btn-sm"
                    onClick={(e) => handleNav(e, `/quiz?chapitre=${ch.id}`)}
                  >
                    <HelpCircle size={14} aria-hidden="true" />
                    <span>Quiz</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Zone Points à retravailler & Derniers examens blancs */}
      <section className="container" style={{ paddingBlockStart: 'var(--space-10)' }}>
        <div className="hero-grid" style={{ alignItems: 'start' }}>
          <div className="card stack-md">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <div className="row-wrap">
                <AlertCircle size={18} style={{ color: 'var(--status-warning)' }} aria-hidden="true" />
                <h2 style={{ fontSize: 'var(--text-xl)' }}>Points à retravailler</h2>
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
                Aucun point faible détecté pour le moment. Répondez aux quiz ou marquez vos
                exercices « À revoir » pour faire apparaître ici un plan de révision ciblé.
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
                          <span className="pill-badge" data-tone="warning">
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
                <h2 style={{ fontSize: 'var(--text-xl)' }}>Historique Examens Blancs</h2>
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
                      <strong className="tabular-nums">
                        Note : {exam.scoreOver20}/20 ({exam.correctCount}/{exam.totalQuestions})
                      </strong>
                      <span className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                        {formatShortDate(exam.dateIso)} · {Math.round(exam.durationSeconds / 60)} min
                      </span>
                    </div>
                    <span
                      className="pill-badge"
                      data-tone={
                        exam.scoreOver20 >= 14
                          ? 'success'
                          : exam.scoreOver20 >= 10
                            ? 'warning'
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
        </div>
      </section>
    </div>
  );
}
