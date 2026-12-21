import React from 'react';
import { CheckCircle2, FlaskConical } from 'lucide-react';
import type { ChapterId } from '../../types/course';
import { CHAPTERS } from '../../data/chapters';
import { CHAPTER_STATIC_LIST } from '../../utils/courseHelpers';
import { useRouter } from '../../hooks/useRouter';
import { useProgress } from '../../hooks/useProgress';

export interface ChapterSidebarProps {
  currentChapterId: ChapterId;
  onNavigateDone?: () => void;
}

export function ChapterSidebar({ currentChapterId, onNavigateDone }: ChapterSidebarProps) {
  const { navigate, toHref } = useRouter();
  const { progress } = useProgress();

  const items =
    CHAPTERS.length > 0
      ? CHAPTERS.map((ch) => ({
          id: ch.id,
          number: ch.number,
          slug: ch.slug,
          shortTitle: ch.shortTitle,
        }))
      : CHAPTER_STATIC_LIST.map((ch) => ({
          id: ch.id,
          number: ch.number,
          slug: ch.slug,
          shortTitle: ch.shortTitle,
        }));

  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(path);
    onNavigateDone?.();
  };

  return (
    <nav aria-label="Chapitres du cours">
      <div className="sidebar-heading">7 Chapitres du module</div>
      <ul className="sidebar-list">
        {items.map((item) => {
          const isCurrent = item.id === currentChapterId;
          const isCompleted = progress.chaptersRead[item.id]?.completed ?? false;
          const path = `/cours/${item.slug}`;

          return (
            <li key={item.id}>
              <a
                href={toHref(path)}
                className="sidebar-link"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={(e) => handleNav(e, path)}
              >
                <span className="sidebar-num">{item.number}</span>
                <span style={{ minInlineSize: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.shortTitle}
                </span>
                {isCompleted && (
                  <CheckCircle2
                    size={15}
                    className="sidebar-check"
                    aria-label="Chapitre terminé"
                  />
                )}
              </a>
              {isCurrent && (
                <div style={{ paddingInlineStart: '2.1rem', marginBlockStart: '0.25rem' }}>
                  <a
                    href="#laboratoire"
                    className="sidebar-link"
                    style={{ fontSize: 'var(--text-xs)', paddingBlock: '0.32rem' }}
                    onClick={() => onNavigateDone?.()}
                  >
                    <FlaskConical size={13} aria-hidden="true" style={{ color: 'var(--accent-secondary)' }} />
                    <span>Accéder au laboratoire</span>
                  </a>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
