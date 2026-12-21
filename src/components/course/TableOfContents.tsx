import { useCallback, useMemo, useRef } from 'react';
import { List } from 'lucide-react';
import type { Chapter } from '../../types/course';
import { useScrollspy } from '../../hooks/useScrollspy';
import { useProgress } from '../../hooks/useProgress';
import { ProgressBar } from '../ui/ProgressBar';
import { DisclosureAccordion } from '../ui/DisclosureAccordion';

export interface TocEntry {
  id: string;
  label: string;
}

export function buildChapterTocEntries(chapter: Chapter): TocEntry[] {
  return [
    ...chapter.sections.map((sec) => ({ id: sec.id, label: sec.title })),
    { id: 'laboratoire', label: `Laboratoire : ${chapter.lab.title}` },
    { id: 'synthese-examen', label: 'Synthèse examen' },
  ];
}

export interface TableOfContentsProps {
  chapter: Chapter;
}

export function TableOfContents({ chapter }: TableOfContentsProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const { progress, markSectionVisited } = useProgress();

  const entries = useMemo(() => buildChapterTocEntries(chapter), [chapter]);
  const sectionIds = useMemo(() => entries.map((e) => e.id), [entries]);

  const handleActiveChange = useCallback(
    (sectionId: string) => {
      markSectionVisited(chapter.id, sectionId);
    },
    [chapter.id, markSectionVisited],
  );

  useScrollspy({
    sectionIds,
    navRef,
    onActiveChange: handleActiveChange,
  });

  const visitedCount = progress.chaptersRead[chapter.id]?.sectionsVisited.filter((id) =>
    sectionIds.includes(id),
  ).length ?? 0;

  return (
    <aside className="toc-card" aria-label="Sommaire et progression">
      <div className="sidebar-heading" style={{ paddingInline: 0 }}>
        Sur cette page
      </div>

      <nav ref={navRef} className="toc-nav" aria-label="Sommaire du chapitre">
        <ul className="toc-list">
          {entries.map((entry) => (
            <li key={entry.id}>
              <a href={`#${entry.id}`} className="toc-link">
                <span>{entry.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div style={{ marginBlockStart: 'var(--space-4)', paddingBlockStart: 'var(--space-3)', borderBlockStart: '1px solid var(--border-subtle)' }}>
        <ProgressBar
          value={visitedCount}
          max={entries.length}
          label="Sections parcourues"
        />
      </div>
    </aside>
  );
}

/**
 * Sommaire compact en <details> pour écrans < 1180px (tablettes & mobiles).
 */
export function InlineTableOfContents({ chapter }: TableOfContentsProps) {
  const entries = useMemo(() => buildChapterTocEntries(chapter), [chapter]);

  return (
    <div className="chapter-inline-toc">
      <DisclosureAccordion
        summary={
          <span className="row-wrap">
            <List size={15} aria-hidden="true" />
            <span>Sommaire du chapitre ({entries.length} sections)</span>
          </span>
        }
      >
        <ul className="toc-list" style={{ marginBlockStart: 0 }}>
          {entries.map((entry) => (
            <li key={entry.id}>
              <a href={`#${entry.id}`} className="toc-link">
                <span>{entry.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </DisclosureAccordion>
    </div>
  );
}
