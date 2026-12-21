import React, { useEffect, useRef } from 'react';
import { Box, Menu, Search, X } from 'lucide-react';
import { CHAPTERS } from '../../data/chapters';
import { CHAPTER_STATIC_LIST } from '../../utils/courseHelpers';
import { useRouter } from '../../hooks/useRouter';
import { ThemeToggle } from './ThemeToggle';

export interface AppHeaderProps {
  onOpenSearch: () => void;
}

export function AppHeader({ onOpenSearch }: AppHeaderProps) {
  const { route, navigate, toHref } = useRouter();
  const drawerRef = useRef<HTMLDialogElement | null>(null);

  const firstChapterSlug = CHAPTERS[0]?.slug ?? CHAPTER_STATIC_LIST[0].slug;

  const navItems = [
    { label: 'Accueil', path: '/', active: route.view === 'home' },
    {
      label: 'Cours',
      path: `/cours/${firstChapterSlug}`,
      active: route.view === 'chapter',
    },
    { label: 'Quiz', path: '/quiz', active: route.view === 'quiz' },
    { label: 'Exercices', path: '/exercices', active: route.view === 'exercises' },
    { label: 'Formulaire', path: '/formulaire', active: route.view === 'formulaire' },
  ];

  // Fallback light-dismiss sur le tiroir mobile pour navigateurs sans `closedby="any"`
  useEffect(() => {
    const dialog = drawerRef.current;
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

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    if (drawerRef.current?.open) {
      drawerRef.current.close();
    }
    navigate(path);
  };

  return (
    <header className="app-header">
      <div className="container app-header-inner">
        <div className="header-left">
          <a
            href={toHref('/')}
            className="brand-link"
            onClick={(e) => handleLinkClick(e, '/')}
            aria-label="SIM — Synthèse d’Images, retour à l’accueil"
          >
            <span className="brand-mark" aria-hidden="true">
              <Box size={18} strokeWidth={2.2} />
            </span>
            <span className="brand-title">SIM</span>
          </a>

          <nav className="primary-nav" aria-label="Principale">
            {navItems.map(({ label, path, active }) => (
              <a
                key={path}
                href={toHref(path)}
                className="nav-link"
                aria-current={active ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, path)}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="search-trigger"
            onClick={onOpenSearch}
            aria-label="Ouvrir la recherche globale (Ctrl+K)"
          >
            <span className="search-trigger-left">
              <Search size={15} aria-hidden="true" />
              <span className="search-trigger-label">Rechercher…</span>
            </span>
            <kbd>⌘K</kbd>
          </button>

          <ThemeToggle />

          <button
            type="button"
            className="btn btn-secondary btn-icon mobile-menu-btn"
            onClick={() => drawerRef.current?.showModal()}
            aria-label="Ouvrir le menu de navigation"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Tiroir mobile natif <dialog> */}
      <dialog
        ref={drawerRef}
        className="drawer-dialog"
        aria-labelledby="mobile-nav-title"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="drawer-header">
          <h1 id="mobile-nav-title" className="drawer-title">
            Navigation SIM
          </h1>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => drawerRef.current?.close()}
            aria-label="Fermer le menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav className="drawer-body" aria-label="Navigation mobile">
          {navItems.map(({ label, path, active }) => (
            <a
              key={path}
              href={toHref(path)}
              className="nav-link"
              aria-current={active ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, path)}
            >
              {label}
            </a>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
