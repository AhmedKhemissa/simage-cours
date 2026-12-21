import { useEffect, useMemo, useState } from 'react';
import { Calculator, Check, Copy, Printer, Search, Sparkles, Star } from 'lucide-react';
import type { ChapterId, FormulaItem } from '../types/course';
import { CHAPTERS } from '../data/chapters';
import { ALL_FORMULAS } from '../data/formulas';
import {
  CHAPTER_STATIC_LIST,
  copyTextToClipboard,
  getChapterLabel,
} from '../utils/courseHelpers';
import { normalizeSearchText } from '../utils/searchIndex';
import { renderLatex } from '../utils/mathRender';
import { useRouter } from '../hooks/useRouter';
import { useProgress } from '../hooks/useProgress';
import { useAnnouncer } from '../hooks/useAnnouncer';
import { ChapterBadge } from '../components/ui/ChapterBadge';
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

  const groupedByChapter = useMemo(() => {
    const groups: Array<{ chapterId: ChapterId; categories: Array<{ name: string; items: FormulaItem[] }> }> = [];

    for (const ch of CHAPTER_STATIC_LIST) {
      const chFormulas = filtered.filter((f) => f.chapterId === ch.id);
      if (chFormulas.length === 0) continue;

      const catMap = new Map<string, FormulaItem[]>();
      for (const f of chFormulas) {
        const list = catMap.get(f.category) ?? [];
        list.push(f);
        catMap.set(f.category, list);
      }

      groups.push({
        chapterId: ch.id,
        categories: Array.from(catMap.entries()).map(([name, items]) => ({ name, items })),
      });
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
    <div className="container">
      {/* En-tête dédié à l'impression PDF */}
      <div className="print-only-header">
        <h1 style={{ fontSize: '18pt' }}>
          Formulaire de révision — Synthèse d’Images (SIM)
        </h1>
        <p style={{ fontSize: '10pt', marginBlockStart: '0.25rem' }}>
          USTHB · Master 2 Informatique Visuelle (M2 IV) · Enseignant : Dr A. Dahmane
        </p>
      </div>

      <header className="view-header no-print">
        <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div className="stack-sm" style={{ maxInlineSize: '46rem' }}>
            <div className="row-wrap">
              <Calculator size={20} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <span className="pill-badge">
                {ALL_FORMULAS.length} formules & matrices consolidées
              </span>
            </div>
            <h1>Formulaire de révision</h1>
            <p className="text-secondary">
              Toutes les matrices homogènes 4 × 4, équations de projection, lois de Phong,
              Snell-Descartes, Z-buffer incrémental et dimensions fractales des 7 chapitres.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.print()}
          >
            <Printer size={16} aria-hidden="true" />
            <span>Imprimer / Exporter PDF</span>
          </button>
        </div>
      </header>

      {/* Barre de filtres */}
      <section className="filters-bar no-print" aria-label="Filtres du formulaire">
        <div className="field-group">
          <label htmlFor="formula-chapter-filter" className="field-label">
            Chapitre
          </label>
          <select
            id="formula-chapter-filter"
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

        <div className="field-group" style={{ flex: '1 1 15rem' }}>
          <label htmlFor="formula-search" className="field-label">
            Filtrer par mot-clé
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="formula-search"
              type="search"
              className="field-input"
              style={{ inlineSize: '100%' }}
              placeholder="Ex. Phong, perspective, rotation, Koch, Snell..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className="toggle-chip"
            aria-pressed={onlyEssential}
            onClick={() => setOnlyEssential((v) => !v)}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Essentiels examen</span>
          </button>

          <button
            type="button"
            className="toggle-chip"
            aria-pressed={onlyBookmarks}
            onClick={() => setOnlyBookmarks((v) => !v)}
          >
            <Star size={14} aria-hidden="true" />
            <span>Favoris ({progress.bookmarkedFormulas.length})</span>
          </button>
        </div>
      </section>

      {/* Contenu du formulaire */}
      {groupedByChapter.length === 0 ? (
        <div className="empty-state">
          <Search size={28} className="text-muted" aria-hidden="true" />
          <h2 style={{ fontSize: 'var(--text-xl)' }}>
            {ALL_FORMULAS.length === 0
              ? 'Formulaire en attente des données de chapitres'
              : 'Aucune formule ne correspond à vos filtres'}
          </h2>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            {ALL_FORMULAS.length === 0
              ? 'Les équations des 7 chapitres seront affichées ici dès l’assemblage des données.'
              : 'Essayez de désactiver un filtre ou d’élargir votre recherche.'}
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
          {groupedByChapter.map(({ chapterId, categories }) => (
            <section key={chapterId} className="stack-md" aria-label={getChapterLabel(chapterId, CHAPTERS)}>
              <div
                className="row-wrap"
                style={{
                  paddingBlockEnd: 'var(--space-2)',
                  borderBlockEnd: '2px solid var(--border-subtle)',
                }}
              >
                <ChapterBadge chapterId={chapterId} />
                <h2 style={{ fontSize: 'var(--text-xl)' }}>
                  {CHAPTERS.find((c) => c.id === chapterId)?.title ??
                    getChapterLabel(chapterId, CHAPTERS)}
                </h2>
              </div>

              {categories.map(({ name, items }) => (
                <div key={name} className="stack-sm">
                  <h3
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {name}
                  </h3>

                  <div className="formula-grid">
                    {items.map((item) => {
                      const isBookmarked = bookmarkSet.has(item.id);
                      const rendered = renderLatex(item.latex, true);

                      return (
                        <article
                          key={item.id}
                          id={item.id}
                          className="formula-card"
                          data-essential={item.isExamEssential ? 'true' : undefined}
                        >
                          <div className="formula-card-top">
                            <div className="stack-sm" style={{ gap: '0.25rem' }}>
                              <strong style={{ fontSize: 'var(--text-base)' }}>{item.title}</strong>
                              <div className="row-wrap">
                                {item.isExamEssential && (
                                  <span className="pill-badge" data-tone="warning">
                                    <Sparkles size={11} aria-hidden="true" />
                                    <span>Essentiel examen</span>
                                  </span>
                                )}
                                {item.slideRef && (
                                  <span className="section-slide-ref">{item.slideRef}</span>
                                )}
                              </div>
                            </div>

                            <div className="row-wrap no-print" style={{ flexShrink: 0 }}>
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                onClick={() => handleCopyLatex(item)}
                                aria-label={`Copier le LaTeX de ${item.title}`}
                                title="Copier le code LaTeX"
                              >
                                {copiedId === item.id ? (
                                  <Check size={15} aria-hidden="true" style={{ color: 'var(--status-success)' }} />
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
                                  size={16}
                                  aria-hidden="true"
                                  fill={isBookmarked ? 'currentColor' : 'none'}
                                />
                              </button>
                            </div>
                          </div>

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

                          <p className="text-secondary" style={{ fontSize: 'var(--text-xs)' }}>
                            <strong>Usage examen :</strong> <RichText text={item.whenToUse} />
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
