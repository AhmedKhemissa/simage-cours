import React, { useEffect, useRef } from 'react';
import {
  BookOpen,
  Calculator,
  HelpCircle,
  Home,
  Menu,
  PenTool,
  Search,
  X,
} from 'lucide-react';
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
    { label: 'Accueil', path: '/', active: route.view === 'home', Icon: Home },
    {
      label: 'Cours',
      path: `/cours/${firstChapterSlug}`,
      active: route.view === 'chapter',
      Icon: BookOpen,
    },
    { label: 'Quiz', path: '/quiz', active: route.view === 'quiz', Icon: HelpCircle },
    {
      label: 'Exercices',
      path: '/exercices',
      active: route.view === 'exercises',
      Icon: PenTool,
    },
    {
      label: 'Formulaire',
      path: '/formulaire',
      active: route.view === 'formulaire',
      Icon: Calculator,
    },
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
        <a
          href={toHref('/')}
          className="brand-link"
          onClick={(e) => handleLinkClick(e, '/')}
        >
          <span className="brand-mark" aria-hidden="true">
            SIM
          </span>
          <span className="brand-text">
            <span className="brand-title">Synthèse d’Images</span>
            <span className="brand-sub">USTHB · M2 IV · Dr A. Dahmane</span>
          </span>
        </a>

        <nav className="primary-nav" aria-label="Principale">
          {navItems.map(({ label, path, active, Icon }) => (
            <a
              key={path}
              href={toHref(path)}
              className="nav-link"
              aria-current={active ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, path)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="search-trigger"
            onClick={onOpenSearch}
            aria-label="Ouvrir la recherche globale (Ctrl+K)"
          >
            <Search size={15} aria-hidden="true" />
            <span className="search-trigger-label">Rechercher</span>
            <kbd>Ctrl K</kbd>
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
          {navItems.map(({ label, path, active, Icon }) => (
            <a
              key={path}
              href={toHref(path)}
              className="nav-link"
              aria-current={active ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, path)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
