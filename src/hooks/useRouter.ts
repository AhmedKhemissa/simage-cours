import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CHAPTERS, getChapterBySlug } from '../data/chapters';
import { CHAPTER_STATIC_LIST } from '../utils/courseHelpers';

export type AppRoute =
  | { view: 'home' }
  | { view: 'chapter'; slug: string }
  | { view: 'quiz' }
  | { view: 'exercises' }
  | { view: 'formulaire' };

export interface RouterContextValue {
  route: AppRoute;
  pathname: string;
  search: string;
  searchParams: URLSearchParams;
  hash: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
  toHref: (appPath: string) => string;
}

function getNormalizedBase(): string {
  const raw = import.meta.env.BASE_URL || '/';
  if (raw === '/' || raw === './') return '';
  return raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

function stripBase(pathname: string): string {
  const base = getNormalizedBase();
  if (base && pathname.startsWith(base)) {
    const rest = pathname.slice(base.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}

export function withBase(appPath: string): string {
  const base = getNormalizedBase();
  if (appPath.startsWith('#')) return appPath;
  const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
  return `${base}${normalized}`;
}

export function parseAppRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') {
    return { view: 'home' };
  }
  if (clean.startsWith('/cours/')) {
    const slug = decodeURIComponent(clean.slice('/cours/'.length).split('/')[0] || '');
    if (slug) return { view: 'chapter', slug };
  }
  if (clean === '/cours') {
    const firstSlug = CHAPTERS[0]?.slug ?? CHAPTER_STATIC_LIST[0].slug;
    return { view: 'chapter', slug: firstSlug };
  }
  if (clean === '/quiz') return { view: 'quiz' };
  if (clean === '/exercices') return { view: 'exercises' };
  if (clean === '/formulaire') return { view: 'formulaire' };
  return { view: 'home' };
}

function computeDocumentTitle(route: AppRoute): string {
  const suffix = 'SIM — USTHB M2 IV';
  switch (route.view) {
    case 'home':
      return `Synthèse d'Images (${suffix})`;
    case 'chapter': {
      const ch = getChapterBySlug(route.slug);
      if (ch) return `Chapitre ${ch.number} : ${ch.title} | ${suffix}`;
      const stat = CHAPTER_STATIC_LIST.find((c) => c.slug === route.slug);
      if (stat) return `Chapitre ${stat.number} : ${stat.shortTitle} | ${suffix}`;
      return `Cours | ${suffix}`;
    }
    case 'quiz':
      return `Quiz & Examen Blanc | ${suffix}`;
    case 'exercises':
      return `Exercices & Questions de cours | ${suffix}`;
    case 'formulaire':
      return `Formulaire de révision | ${suffix}`;
  }
}

interface LocationSnapshot {
  pathname: string;
  search: string;
  hash: string;
}

function readLocation(): LocationSnapshot {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' };
  }
  return {
    pathname: stripBase(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  };
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [loc, setLoc] = useState<LocationSnapshot>(readLocation);

  useEffect(() => {
    const onPopState = () => {
      setLoc(readLocation());
    };
    const onHashChange = () => {
      setLoc(readLocation());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const route = useMemo(() => parseAppRoute(loc.pathname), [loc.pathname]);
  const searchParams = useMemo(() => new URLSearchParams(loc.search), [loc.search]);

  useEffect(() => {
    document.title = computeDocumentTitle(route);
  }, [route]);

  const scrollToTarget = useCallback((hashValue: string) => {
    const cleanId = hashValue.replace(/^#/, '');
    if (!cleanId) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    // Laisse React rendre la nouvelle vue avant de défiler vers l'ancre #id
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(cleanId));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }, []);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;

      // Ancre pure sur la page courante
      if (to.startsWith('#')) {
        const nextUrl = `${window.location.pathname}${window.location.search}${to}`;
        if (options?.replace) {
          window.history.replaceState(null, '', nextUrl);
        } else {
          window.history.pushState(null, '', nextUrl);
        }
        setLoc(readLocation());
        scrollToTarget(to);
        return;
      }

      const resolved = new URL(withBase(to), window.location.origin);
      const nextAppPath = stripBase(resolved.pathname);
      const samePath = nextAppPath === loc.pathname;
      const fullUrl = `${resolved.pathname}${resolved.search}${resolved.hash}`;

      if (options?.replace) {
        window.history.replaceState(null, '', fullUrl);
      } else {
        window.history.pushState(null, '', fullUrl);
      }

      setLoc({
        pathname: nextAppPath,
        search: resolved.search,
        hash: resolved.hash,
      });

      if (resolved.hash) {
        scrollToTarget(resolved.hash);
      } else if (!samePath) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [loc.pathname, scrollToTarget],
  );

  const toHref = useCallback((appPath: string) => withBase(appPath), []);

  const value = useMemo<RouterContextValue>(
    () => ({
      route,
      pathname: loc.pathname,
      search: loc.search,
      searchParams,
      hash: loc.hash,
      navigate,
      toHref,
    }),
    [route, loc.pathname, loc.search, searchParams, loc.hash, navigate, toHref],
  );

  return React.createElement(RouterContext.Provider, { value }, children);
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter doit être utilisé à l’intérieur de <RouterProvider>.');
  }
  return ctx;
}
