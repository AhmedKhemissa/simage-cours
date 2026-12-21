import React from 'react';
import type { ChapterId } from '../../types/course';
import { CHAPTER_STATIC_MAP } from '../../utils/courseHelpers';

export interface ChapterBadgeProps {
  chapterId: ChapterId;
  shortTitle?: string;
  compact?: boolean;
}

export function ChapterBadge({ chapterId, shortTitle, compact = false }: ChapterBadgeProps) {
  const meta = CHAPTER_STATIC_MAP[chapterId];
  const number = meta?.number ?? 1;
  const title = shortTitle ?? meta?.shortTitle ?? chapterId;
  const accent = meta?.accentVar ?? 'var(--accent-primary)';

  return (
    <span
      className="chapter-badge"
      style={{ '--badge-color': accent } as React.CSSProperties}
    >
      <span className="chapter-badge-dot" aria-hidden="true" />
      <span>{compact ? `Ch.${number}` : `Ch.${number} · ${title}`}</span>
    </span>
  );
}
