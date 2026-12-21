import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Check, Copy, Info, Printer, Search, Star } from 'lucide-react';
import type { ChapterId, FormulaItem } from '../types/course';
import { CHAPTERS } from '../data/chapters';
import { ALL_FORMULAS } from '../data/formulas';
import {
  CHAPTER_STATIC_LIST,
  CHAPTER_STATIC_MAP,
  copyTextToClipboard,
  getChapterLabel,
} from '../utils/courseHelpers';
import { normalizeSearchText } from '../utils/searchIndex';
import { renderLatex } from '../utils/mathRender';
import { useRouter } from '../hooks/useRouter';
import { useProgress } from '../hooks/useProgress';
import { useAnnouncer } from '../hooks/useAnnouncer';
import { RichText } from '../components/ui/RichText';

export function FormulaSheetView() {
  const { searchParams } = useRouter();
  const { progress, toggleBookmarkFormula } = useProgress();
  const { announce } = useAnnouncer();

  const initialChapter = (searchParams.get('chapitre') as ChapterId | null) ?? 'all';
  const [chapterFilter, setChapterFilter] = useState<'all' | ChapterId>(
    CHAPTER_STATIC_LIST.some((c) => c.id === initialChapter) ? initialChapter : 'all',
  );
  const [onlyEssential, setOnlyEssential] = useState(false);
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const paramCh = searchParams.get('chapitre') as ChapterId | null;
    if (paramCh && CHAPTER_STATIC_LIST.some((c) => c.id === paramCh)) {
      setChapterFilter(paramCh);
    }
  }, [searchParams]);

  const bookmarkSet = useMemo(
    () => new Set(progress.bookmarkedFormulas),
    [progress.bookmarkedFormulas],
  );

  const filtered = useMemo(() => {
    const normQuery = normalizeSearchText(query);
    return ALL_FORMULAS.filter((item) => {
      if (chapterFilter !== 'all' && item.chapterId !== chapterFilter) return false;
      if (onlyEssential && !item.isExamEssential) return false;
      if (onlyBookmarks && !bookmarkSet.has(item.id)) return false;
      if (normQuery) {
        const hay = normalizeSearchText(
          `${item.title} ${item.category} ${item.whenToUse} ${item.latex}`,
        );
        if (!hay.includes(normQuery)) return false;
      }
      return true;
    });
  }, [chapterFilter, onlyEssential, onlyBookmarks, bookmarkSet, query]);

  // Groupé proprement par chapitre (layout Stitch épuré en grille 2 colonnes)
  const groupedByChapter = useMemo(() => {
    const groups: Array<{ chapterId: ChapterId; items: FormulaItem[] }> = [];
    for (const ch of CHAPTER_STATIC_LIST) {
      const chFormulas = filtered.filter((f) => f.chapterId === ch.id);
      if (chFormulas.length > 0) {
        groups.push({ chapterId: ch.id, items: chFormulas });
      }
    }
    return groups;
  }, [filtered]);

  const handleCopyLatex = async (item: FormulaItem) => {
    const ok = await copyTextToClipboard(item.latex);
    if (ok) {
      setCopiedId(item.id);
      announce(`Formule « ${item.title} » copiée en LaTeX.`);
      window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
    }
  };

  const handleToggleBookmark = (item: FormulaItem) => {
    const willBookmark = !bookmarkSet.has(item.id);
    toggleBookmarkFormula(item.id);
    announce(
      willBookmark
        ? `Formule « ${item.title} » ajoutée à vos favoris.`
        : `Formule « ${item.title} » retirée de vos favoris.`,
    );
  };

  return (
    <div className="container page-workspace">
      {/* En-tête dédié à l'impression PDF */}
      <div className="print-only-header">
        <h1 style={{ fontSize: '18pt' }}>Formulaire de révision — Synthèse d’Images (SIM)</h1>
        <p style={{ fontSize: '10pt', marginBlockStart: '0.25rem' }}>
          USTHB · Master 2 Informatique Visuelle (M2 IV) · Enseignant : Dr A. Dahmane
        </p>
      </div>

      {/* En-tête épuré Stitch */}
      <header className="view-header no-print">
        <div className="row-wrap" style={{ gap: 'var(--space-3)' }}>
          <h1 style={{ fontSize: 'var(--text-2xl)' }}>Formulaire de révision</h1>
          <span className="pill-badge tabular-nums">
            {ALL_FORMULAS.length} formules & matrices
          </span>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" />
          <span>Imprimer / Exporter PDF</span>
        </button>
      </header>

      {/* Barre de filtres sticky moderne (Pilules chapitres + Recherche + Toggles) */}
      <section className="filters-bar-sticky no-print" aria-label="Filtres du formulaire">
        <div className="chapter-pills-row" role="group" aria-label="Filtrer par chapitre">
          <button
            type="button"
            className="chapter-pill"
            aria-pressed={chapterFilter === 'all'}
            onClick={() => setChapterFilter('all')}
          >
            Tous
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
          <label className="search-field-wrap" htmlFor="formula-search">
            <Search size={17} aria-hidden="true" />
            <span className="visually-hidden">Rechercher une formule, matrice ou loi</span>
            <input
              id="formula-search"
              type="search"
              className="search-field-input"
              placeholder="Rechercher une formule, matrice, loi…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
            <button
              type="button"
              className="toggle-chip"
              data-accent="terracotta"
              aria-pressed={onlyEssential}
              onClick={() => setOnlyEssential((v) => !v)}
            >
              <BadgeCheck
                size={15}
                style={{ color: 'var(--accent-terracotta)' }}
                aria-hidden="true"
              />
              <span>Essentiels examen</span>
            </button>

            <button
              type="button"
              className="toggle-chip tabular-nums"
              data-accent="warning"
              aria-pressed={onlyBookmarks}
              onClick={() => setOnlyBookmarks((v) => !v)}
            >
              <Star
                size={15}
                style={{ color: 'var(--status-warning)' }}
                fill={onlyBookmarks || progress.bookmarkedFormulas.length > 0 ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>Favoris · {progress.bookmarkedFormulas.length}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Grille des formules groupées par chapitre */}
      {groupedByChapter.length === 0 ? (
        <div className="empty-state">
          <Search size={28} className="text-muted" aria-hidden="true" />
          <h2 style={{ fontSize: 'var(--text-lg)' }}>
            Aucune formule ne correspond à vos filtres
          </h2>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Désactivez un filtre ou élargissez votre mot-clé pour afficher les équations.
          </p>
          {(chapterFilter !== 'all' || onlyEssential || onlyBookmarks || query) && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setChapterFilter('all');
                setOnlyEssential(false);
                setOnlyBookmarks(false);
                setQuery('');
              }}
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="stack-lg">
          {groupedByChapter.map(({ chapterId, items }) => {
            const meta = CHAPTER_STATIC_MAP[chapterId];
            const chTitle =
              CHAPTERS.find((c) => c.id === chapterId)?.title ??
              getChapterLabel(chapterId, CHAPTERS);

            return (
              <section
                key={chapterId}
                className="formula-chapter-section"
                aria-label={`Chapitre ${meta.number} — ${chTitle}`}
              >
                <div className="formula-chapter-header">
                  <h2 style={{ fontSize: 'var(--text-xl)' }}>
                    Chapitre {meta.number} · {chTitle}
                  </h2>
                  <span
                    className="text-secondary tabular-nums"
                    style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}
                  >
                    {items.length} formule{items.length > 1 ? 's' : ''} affichée
                    {items.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="formula-grid">
                  {items.map((item) => {
                    const isBookmarked = bookmarkSet.has(item.id);
                    const rendered = renderLatex(item.latex, true);

                    return (
                      <article key={item.id} id={item.id} className="formula-card">
                        <div className="formula-card-main">
                          <header className="formula-card-top">
                            <div className="stack-sm" style={{ gap: '0.25rem' }}>
                              <div className="row-wrap" style={{ gap: 'var(--space-2)' }}>
                                <h3 className="formula-card-title">{item.title}</h3>
                                {item.isExamEssential && (
                                  <span className="pill-badge" data-tone="terracotta">
                                    Essentiel examen
                                  </span>
                                )}
                              </div>
                              <span className="formula-card-meta">
                                Ch. {meta.number}
                                {item.slideRef ? ` · ${item.slideRef}` : ''} · {item.category}
                              </span>
                            </div>

                            <div className="row-wrap no-print" style={{ gap: '0.35rem', flexShrink: 0 }}>
                              <button
                                type="button"
                                className="btn btn-icon-sm"
                                onClick={() => handleCopyLatex(item)}
                                aria-label={`Copier le LaTeX de ${item.title}`}
                                title="Copier LaTeX"
                              >
                                {copiedId === item.id ? (
                                  <Check
                                    size={15}
                                    aria-hidden="true"
                                    style={{ color: 'var(--status-success)' }}
                                  />
                                ) : (
                                  <Copy size={15} aria-hidden="true" />
                                )}
                              </button>

                              <button
                                type="button"
                                className="bookmark-btn"
                                aria-pressed={isBookmarked}
                                aria-label={
                                  isBookmarked
                                    ? `Retirer ${item.title} des favoris`
                                    : `Épingler ${item.title} aux favoris`
                                }
                                onClick={() => handleToggleBookmark(item)}
                              >
                                <Star
                                  size={15}
                                  aria-hidden="true"
                                  fill={isBookmarked ? 'currentColor' : 'none'}
                                />
                              </button>
                            </div>
                          </header>

                          {/* Math Showcase */}
                          {rendered.ok ? (
                            <div
                              className="math-display"
                              role="region"
                              tabIndex={0}
                              aria-label={`Équation : ${item.title}`}
                              dangerouslySetInnerHTML={{ __html: rendered.html }}
                            />
                          ) : (
                            <pre className="math-fallback">{item.latex}</pre>
                          )}

                          {/* Légende compacte 2 colonnes */}
                          {item.variables && item.variables.length > 0 && (
                            <dl className="math-vars-list" style={{ marginBlockStart: 0 }}>
                              {item.variables.map((v, idx) => {
                                const sym = renderLatex(v.symbol, false);
                                return (
                                  <div key={idx} className="math-var-item">
                                    <dt className="math-var-sym">
                                      {sym.ok ? (
                                        <span dangerouslySetInnerHTML={{ __html: sym.html }} />
                                      ) : (
                                        <code>{v.symbol}</code>
                                      )}
                                    </dt>
                                    <dd className="math-var-meaning">
                                      <RichText text={v.meaning} />
                                    </dd>
                                  </div>
                                );
                              })}
                            </dl>
                          )}
                        </div>

                        <footer className="formula-card-footer">
                          <Info
                            size={15}
                            style={{
                              color: 'var(--accent-primary)',
                              flexShrink: 0,
                              marginBlockStart: '0.1rem',
                            }}
                            aria-hidden="true"
                          />
                          <span>
                            <strong>Usage examen :</strong> <RichText text={item.whenToUse} />
                          </span>
                        </footer>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
