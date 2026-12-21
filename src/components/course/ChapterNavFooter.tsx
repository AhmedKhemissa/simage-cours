import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Circle,
  HelpCircle,
  PenTool,
} from 'lucide-react';
import type { Chapter } from '../../types/course';
import { CHAPTERS } from '../../data/chapters';
import { getAdjacentChapters } from '../../utils/courseHelpers';
import { useRouter } from '../../hooks/useRouter';
import { useProgress } from '../../hooks/useProgress';
import { useAnnouncer } from '../../hooks/useAnnouncer';

export interface ChapterNavFooterProps {
  chapter: Chapter;
}

export function ChapterNavFooter({ chapter }: ChapterNavFooterProps) {
  const { navigate, toHref } = useRouter();
  const { progress, toggleChapterCompleted } = useProgress();
  const { announce } = useAnnouncer();

  const isCompleted = progress.chaptersRead[chapter.id]?.completed ?? false;
  const { prev, next } = getAdjacentChapters(CHAPTERS, chapter.id);

  const handleToggleComplete = () => {
    toggleChapterCompleted(chapter.id);
    announce(
      isCompleted
        ? `Chapitre ${chapter.number} marqué comme non terminé.`
        : `Chapitre ${chapter.number} marqué comme lu.`,
    );
  };

  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(path);
  };

  return (
    <div className="chapter-nav-footer chapter-wide-block">
      <div className="chapter-action-banner">
        <div className="stack-sm" style={{ gap: '0.25rem' }}>
          <strong>Valider votre lecture & passer à la pratique</strong>
          <span className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Testez immédiatement vos acquis sur les QCM et exercices du chapitre {chapter.number}.
          </span>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className={isCompleted ? 'btn btn-secondary' : 'btn btn-primary'}
            aria-pressed={isCompleted}
            onClick={handleToggleComplete}
          >
            {isCompleted ? (
              <CheckCircle2 size={16} aria-hidden="true" style={{ color: 'var(--status-success)' }} />
            ) : (
              <Circle size={16} aria-hidden="true" />
            )}
            <span>{isCompleted ? 'Chapitre marqué lu' : 'Marquer comme lu'}</span>
          </button>

          <a
            href={toHref(`/quiz?chapitre=${chapter.id}`)}
            className="btn btn-secondary"
            onClick={(e) => handleNav(e, `/quiz?chapitre=${chapter.id}`)}
          >
            <HelpCircle size={15} aria-hidden="true" />
            <span>20 QCM Ch.{chapter.number}</span>
          </a>

          <a
            href={toHref(`/exercices?chapitre=${chapter.id}`)}
            className="btn btn-secondary"
            onClick={(e) => handleNav(e, `/exercices?chapitre=${chapter.id}`)}
          >
            <PenTool size={15} aria-hidden="true" />
            <span>9 Exercices</span>
          </a>

          <a
            href={toHref(`/formulaire?chapitre=${chapter.id}`)}
            className="btn btn-ghost"
            onClick={(e) => handleNav(e, `/formulaire?chapitre=${chapter.id}`)}
          >
            <Calculator size={15} aria-hidden="true" />
            <span>Formules</span>
          </a>
        </div>
      </div>

      <nav className="chapter-prev-next" aria-label="Chapitre précédent et suivant">
        {prev ? (
          <a
            href={toHref(`/cours/${prev.slug}`)}
            className="chapter-nav-card"
            onClick={(e) => handleNav(e, `/cours/${prev.slug}`)}
          >
            <span className="row-wrap text-muted" style={{ fontSize: 'var(--text-xs)' }}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Chapitre précédent</span>
            </span>
            <strong>
              Ch.{prev.number} — {prev.title}
            </strong>
          </a>
        ) : (
          <div />
        )}

        {next ? (
          <a
            href={toHref(`/cours/${next.slug}`)}
            className="chapter-nav-card"
            data-align="end"
            onClick={(e) => handleNav(e, `/cours/${next.slug}`)}
          >
            <span className="row-wrap text-muted" style={{ fontSize: 'var(--text-xs)' }}>
              <span>Chapitre suivant</span>
              <ArrowRight size={14} aria-hidden="true" />
            </span>
            <strong>
              Ch.{next.number} — {next.title}
            </strong>
          </a>
        ) : (
          <a
            href={toHref('/quiz?mode=examen')}
            className="chapter-nav-card"
            data-align="end"
            onClick={(e) => handleNav(e, '/quiz?mode=examen')}
          >
            <span className="row-wrap text-muted" style={{ fontSize: 'var(--text-xs)' }}>
              <span>Fin du programme</span>
              <ArrowRight size={14} aria-hidden="true" />
            </span>
            <strong>Lancer un Examen Blanc (/20)</strong>
          </a>
        )}
      </nav>
    </div>
  );
}
