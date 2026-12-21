import React, { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

export interface DisclosureAccordionProps {
  summary: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  tone?: 'default' | 'hint' | 'solution';
  className?: string;
  /** Identifiant de groupe pour les boutons Tout ouvrir / Tout fermer (ex: "exercise-disclosures"). */
  groupKey?: string;
}

/**
 * Accordéon natif <details>/<summary> conforme Modern Web Guidance :
 * - Aucun élément heading (h1-h6) dans <summary>.
 * - Non exclusif par défaut (permet d'ouvrir Indice et Corrigé simultanément).
 */
export function DisclosureAccordion({
  summary,
  children,
  defaultOpen = false,
  tone = 'default',
  className,
  groupKey,
}: DisclosureAccordionProps) {
  return (
    <details
      className={className ? `disclosure ${className}` : 'disclosure'}
      open={defaultOpen || undefined}
      data-tone={tone}
      data-disclosure-group={groupKey}
    >
      <summary>{summary}</summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
}

export interface ExpandCollapseAllButtonProps {
  containerRef: RefObject<HTMLElement | null>;
  groupKey?: string;
  expandLabel?: string;
  collapseLabel?: string;
}

/**
 * Bouton Tout ouvrir / Tout fermer synchronisé via aria-expanded et les événements `toggle` en phase capture.
 */
export function ExpandCollapseAllButton({
  containerRef,
  groupKey,
  expandLabel = 'Tout ouvrir',
  collapseLabel = 'Tout fermer',
}: ExpandCollapseAllButtonProps) {
  const [allExpanded, setAllExpanded] = useState(false);

  const selector = groupKey
    ? `details[data-disclosure-group="${groupKey}"]`
    : 'details.disclosure';

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const syncState = () => {
      const items = Array.from(container.querySelectorAll<HTMLDetailsElement>(selector));
      if (items.length === 0) {
        setAllExpanded(false);
        return;
      }
      setAllExpanded(items.every((el) => el.open));
    };

    syncState();
    container.addEventListener('toggle', syncState, { capture: true });
    return () => {
      container.removeEventListener('toggle', syncState, { capture: true });
    };
  }, [containerRef, selector]);

  const handleToggleAll = () => {
    const container = containerRef.current;
    if (!container) return;
    const items = Array.from(container.querySelectorAll<HTMLDetailsElement>(selector));
    const nextOpen = !allExpanded;
    for (const details of items) {
      details.open = nextOpen;
    }
    setAllExpanded(nextOpen);
  };

  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm"
      aria-expanded={allExpanded}
      onClick={handleToggleAll}
    >
      {allExpanded ? (
        <ChevronsDownUp size={15} aria-hidden="true" />
      ) : (
        <ChevronsUpDown size={15} aria-hidden="true" />
      )}
      <span>{allExpanded ? collapseLabel : expandLabel}</span>
    </button>
  );
}
