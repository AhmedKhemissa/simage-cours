import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  FileText,
  FlaskConical,
  HelpCircle,
  PenTool,
  Search,
  X,
} from 'lucide-react';
import type { SearchResultItem } from '../../types/course';
import { CHAPTERS } from '../../data/chapters';
import { ALL_QUIZZES } from '../../data/quizzes';
import { ALL_EXERCISES } from '../../data/exercises';
import { ALL_FORMULAS } from '../../data/formulas';
import { buildSearchIndex, searchItems } from '../../utils/searchIndex';
import { useRouter } from '../../hooks/useRouter';
import { ChapterBadge } from '../ui/ChapterBadge';

export interface GlobalSearchDialogProps {
  openSignal: number;
}

const KIND_ORDER: SearchResultItem['kind'][] = [
  'chapter',
  'lab',
  'section',
  'formula',
  'exercise',
  'quiz',
];

const KIND_META: Record<
  SearchResultItem['kind'],
  { label: string; Icon: typeof Search }
> = {
  chapter: { label: 'Chapitres', Icon: BookOpen },
  lab: { label: 'Laboratoires interactifs', Icon: FlaskConical },
  section: { label: 'Sections du cours', Icon: FileText },
  formula: { label: 'Formules & Matrices', Icon: Calculator },
  exercise: { label: 'Exercices corrigés', Icon: PenTool },
  quiz: { label: 'Questions de quiz', Icon: HelpCircle },
};

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

export function GlobalSearchDialog({ openSignal }: GlobalSearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const { navigate } = useRouter();

  const index = useMemo(
    () => buildSearchIndex(CHAPTERS, ALL_QUIZZES, ALL_EXERCISES, ALL_FORMULAS),
    [],
  );

  const results = useMemo(() => searchItems(index, query, 36), [index, query]);

  const grouped = useMemo(() => {
    const groups: Array<{ kind: SearchResultItem['kind']; items: SearchResultItem[] }> = [];
    for (const kind of KIND_ORDER) {
      const items = results.filter((r) => r.kind === kind);
      if (items.length > 0) {
        groups.push({ kind, items });
      }
    }
    return groups;
  }, [results]);

  const flatResults = useMemo(
    () => grouped.flatMap((g) => g.items),
    [grouped],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, flatResults.length]);

  const openDialog = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setQuery('');
    setActiveIndex(0);
    dialog.showModal();
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const closeDialog = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  };

  // Ouverture depuis le bouton du header
  useEffect(() => {
    if (openSignal > 0) {
      openDialog();
    }
  }, [openSignal]);

  // Raccourcis clavier globaux Ctrl+K / Cmd+K / '/'
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const isSlash =
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableElement(event.target);

      if (isCmdK || isSlash) {
        event.preventDefault();
        const dialog = dialogRef.current;
        if (dialog?.open) {
          closeDialog();
        } else {
          openDialog();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fallback light-dismiss pour les navigateurs sans `closedby="any"` (ex. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleSelect = (item: SearchResultItem) => {
    closeDialog();
    navigate(item.href);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatResults.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatResults.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = flatResults[activeIndex];
      if (target) handleSelect(target);
    }
  };

  let runningIndex = -1;

  return (
    <dialog
      ref={dialogRef}
      id="global-search-dialog"
      className="search-dialog"
      aria-labelledby="search-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <h1 id="search-dialog-title" className="visually-hidden">
        Recherche globale dans le cours Synthèse d’Images
      </h1>

      <div className="search-dialog-header">
        <Search size={18} className="text-muted" aria-hidden="true" />
        <label htmlFor="global-search-input" className="visually-hidden">
          Rechercher un chapitre, une formule, un algorithme, un quiz ou un exercice
        </label>
        <input
          ref={inputRef}
          id="global-search-input"
          type="search"
          className="search-dialog-input"
          placeholder="Rechercher : Z-buffer, Phong, Mandelbrot, VAO, projection..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleInputKeyDown}
          autoComplete="off"
          autoFocus
        />
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={closeDialog}
          aria-label="Fermer la recherche"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="search-dialog-body">
        {flatResults.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 1rem', border: 'none' }}>
            <p className="text-secondary">
              {index.length === 0
                ? 'Les données du cours seront bientôt indexées ici.'
                : `Aucun résultat pour « ${query} ». Essayez un mot-clé sans accent (ex. eclairement, quadtree, frustum).`}
            </p>
          </div>
        ) : (
          grouped.map(({ kind, items }) => {
            const { label, Icon } = KIND_META[kind];
            return (
              <div key={kind} className="search-group">
                <div className="search-group-title row-wrap">
                  <Icon size={13} aria-hidden="true" />
                  <span>{label}</span>
                </div>
                <ul className="search-result-list">
                  {items.map((item) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const isActive = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="search-result-btn"
                          data-active={isActive ? 'true' : undefined}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelect(item)}
                        >
                          <div className="search-result-top">
                            <ChapterBadge chapterId={item.chapterId} compact />
                            <span className="search-result-title">{item.title}</span>
                          </div>
                          {item.snippet && (
                            <span className="search-result-snippet">{item.snippet}</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </div>

      <div className="search-dialog-footer">
        <div className="row-wrap">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> naviguer
          </span>
          <span>
            <kbd>Entrée</kbd> ouvrir
          </span>
          <span>
            <kbd>Échap</kbd> fermer
          </span>
        </div>
        <span className="tabular-nums">
          {flatResults.length} résultat{flatResults.length > 1 ? 's' : ''}
        </span>
      </div>
    </dialog>
  );
}
