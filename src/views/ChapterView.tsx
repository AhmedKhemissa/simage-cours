import { useEffect, useRef } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  FlaskConical,
  ListChecks,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { CHAPTERS, getChapterBySlug } from '../data/chapters';
import { useRouter } from '../hooks/useRouter';
import { useProgress } from '../hooks/useProgress';
import { ChapterBadge } from '../components/ui/ChapterBadge';
import { RichText } from '../components/ui/RichText';
import { ChapterSidebar } from '../components/course/ChapterSidebar';
import { InlineTableOfContents, TableOfContents } from '../components/course/TableOfContents';
import { ContentBlockRenderer } from '../components/course/ContentBlockRenderer';
import { ChapterNavFooter } from '../components/course/ChapterNavFooter';
import { LabRegistry } from '../components/labs/LabRegistry';

export interface ChapterViewProps {
  slug: string;
}

export function ChapterView({ slug }: ChapterViewProps) {
  const { navigate } = useRouter();
  const { progress, markSectionVisited } = useProgress();
  const mobileDrawerRef = useRef<HTMLDialogElement | null>(null);

  const chapter = getChapterBySlug(slug) ?? CHAPTERS[0];

  // Fallback light-dismiss sur le tiroir chapitres mobile
  useEffect(() => {
    const dialog = mobileDrawerRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOutside = false;
    const onDown = (e: PointerEvent) => {
      downOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (downOutside && isOutside(e) && dialog.open) dialog.close();
      downOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  // Enregistre l'horodatage de visite du chapitre
  useEffect(() => {
    if (chapter && chapter.sections[0]) {
      markSectionVisited(chapter.id, chapter.sections[0].id);
    }
  }, [chapter?.id]);

  if (!chapter) {
    return (
      <div className="container" style={{ paddingBlock: 'var(--space-10)' }}>
        <div className="empty-state">
          <BookOpen size={32} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <h1>Chapitre introuvable ou en cours d’assemblage</h1>
          <p className="text-secondary" style={{ maxInlineSize: '36rem' }}>
            Le chapitre demandé (<code>{slug}</code>) n’est pas encore chargé dans l’index des
            données du cours.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
            Retour à l’accueil
          </button>
        </div>
      </div>
    );
  }

  const isCompleted = progress.chaptersRead[chapter.id]?.completed ?? false;

  return (
    <div className="container">
      <div className="chapter-layout">
        {/* Colonne gauche : Navigation entre les 7 chapitres */}
        <aside className="chapter-sidebar-col" aria-label="Navigation des chapitres">
          <ChapterSidebar currentChapterId={chapter.id} />
        </aside>

        {/* Colonne centrale : Contenu pédagogique + Labo + Synthèse */}
        <article className="chapter-article-col">
          {/* Barre mobile (< 820px) pour ouvrir le tiroir chapitres */}
          <div className="chapter-mobile-controls">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => mobileDrawerRef.current?.showModal()}
            >
              <PanelLeftOpen size={15} aria-hidden="true" />
              <span>Chapitres (Ch.{chapter.number}/7)</span>
            </button>
            <a href="#laboratoire" className="btn btn-secondary btn-sm">
              <FlaskConical size={15} aria-hidden="true" />
              <span>Aller au laboratoire</span>
            </a>
          </div>

          {/* Sommaire compact en <details> sur tablettes & mobiles (< 1180px) */}
          <InlineTableOfContents chapter={chapter} />

          {/* En-tête éditorial du chapitre */}
          <header className="chapter-hero">
            <div className="chapter-meta-row">
              <ChapterBadge chapterId={chapter.id} shortTitle={chapter.shortTitle} />
              <span className="pill-badge">
                <FileText size={13} aria-hidden="true" />
                <span>
                  {chapter.sourcePdf} · {chapter.slideCount} diapos
                </span>
              </span>
              <span className="pill-badge">
                <Clock size={13} aria-hidden="true" />
                <span>~{chapter.estimatedMinutes} min</span>
              </span>
              {isCompleted && (
                <span className="pill-badge" data-tone="success">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  <span>Chapitre lu</span>
                </span>
              )}
            </div>

            <h1>
              Chapitre {chapter.number} : {chapter.title}
            </h1>
            <p className="chapter-subtitle">{chapter.subtitle}</p>

            {chapter.objectives.length > 0 && (
              <div className="objectives-box chapter-prose-limit">
                <h2>Objectifs d’apprentissage</h2>
                <ul className="objectives-list">
                  {chapter.objectives.map((objective, idx) => (
                    <li key={idx}>
                      <RichText text={objective} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </header>

          {/* Sections du cours */}
          {chapter.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              tabIndex={-1}
              className="chapter-section"
              aria-labelledby={`${section.id}-heading`}
            >
              <div className="section-header chapter-wide-block">
                <h2 id={`${section.id}-heading`}>{section.title}</h2>
                {section.slideRange && (
                  <span className="section-slide-ref">{section.slideRange}</span>
                )}
              </div>

              {section.summary && (
                <RichText
                  text={section.summary}
                  as="p"
                  className="section-summary chapter-prose-limit"
                />
              )}

              {section.blocks.map((block, bIdx) => (
                <ContentBlockRenderer key={`${section.id}-b-${bIdx}`} block={block} />
              ))}
            </section>
          ))}

          {/* Section dédiée : Laboratoire interactif du chapitre */}
          <section
            id="laboratoire"
            tabIndex={-1}
            className="chapter-section"
            aria-labelledby="laboratoire-heading"
          >
            <div className="section-header chapter-wide-block">
              <div className="row-wrap">
                <FlaskConical
                  size={22}
                  style={{ color: 'var(--accent-secondary)' }}
                  aria-hidden="true"
                />
                <h2 id="laboratoire-heading">Laboratoire interactif : {chapter.lab.title}</h2>
              </div>
              {chapter.lab.slideRefs && (
                <span className="section-slide-ref">{chapter.lab.slideRefs}</span>
              )}
            </div>

            <p className="section-summary chapter-prose-limit">{chapter.lab.subtitle}</p>

            <LabRegistry labId={chapter.lab.labId} />
          </section>

          {/* Section dédiée : Synthèse examen */}
          <section
            id="synthese-examen"
            tabIndex={-1}
            className="chapter-section"
            aria-labelledby="synthese-examen-heading"
          >
            <div className="callout chapter-wide-block" data-variant="exam">
              <div className="callout-header">
                <ListChecks size={19} className="callout-icon" aria-hidden="true" />
                <span className="callout-eyebrow">Check-list de révision</span>
                <h2
                  id="synthese-examen-heading"
                  className="callout-title"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  Synthèse incontournable pour l’examen — Chapitre {chapter.number}
                </h2>
              </div>
              <ul className="prose-list" style={{ marginBlockStart: 'var(--space-2)' }}>
                {chapter.examChecklist.map((point, idx) => (
                  <li key={idx}>
                    <RichText text={point} />
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <ChapterNavFooter chapter={chapter} />
        </article>

        {/* Colonne droite : Sommaire sticky Scrollspy */}
        <div className="chapter-toc-col">
          <TableOfContents chapter={chapter} />
        </div>
      </div>

      {/* Tiroir natif <dialog> des chapitres sur mobile */}
      <dialog
        ref={mobileDrawerRef}
        className="drawer-dialog"
        aria-labelledby="chapter-drawer-title"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="drawer-header">
          <h1 id="chapter-drawer-title" className="drawer-title">
            Chapitres du cours
          </h1>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => mobileDrawerRef.current?.close()}
            aria-label="Fermer la liste des chapitres"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="drawer-body">
          <ChapterSidebar
            currentChapterId={chapter.id}
            onNavigateDone={() => mobileDrawerRef.current?.close()}
          />
        </div>
      </dialog>
    </div>
  );
}
