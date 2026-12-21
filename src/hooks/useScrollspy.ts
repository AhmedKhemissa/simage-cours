import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

interface UseScrollspyOptions {
  sectionIds: string[];
  navRef: RefObject<HTMLElement | null>;
  onActiveChange?: (sectionId: string) => void;
}

/**
 * Scrollspy conforme Modern Web Guidance :
 * - Si CSS.supports('scroll-target-group: auto') : synchronise aria-current="location" sur `scrollend`.
 * - Sinon : fallback IntersectionObserver basculant `.target-current` et `aria-current="location"`.
 */
export function useScrollspy({ sectionIds, navRef, onActiveChange }: UseScrollspyOptions): {
  activeId: string | null;
  supportsNative: boolean;
} {
  const [activeId, setActiveId] = useState<string | null>(sectionIds[0] ?? null);
  const supportsNative =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
      ? CSS.supports('scroll-target-group: auto')
      : false;

  useEffect(() => {
    setActiveId(sectionIds[0] ?? null);
  }, [sectionIds.join('|')]);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl || sectionIds.length === 0) return;

    if (supportsNative) {
      const syncFromNative = () => {
        const links = navEl.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
        let currentLink: HTMLAnchorElement | null = null;
        try {
          currentLink = navEl.querySelector<HTMLAnchorElement>('a:target-current');
        } catch {
          currentLink = null;
        }

        links.forEach((link) => {
          if (link === currentLink) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });

        const href = currentLink?.getAttribute('href');
        if (href && href.startsWith('#')) {
          const nextId = href.slice(1);
          setActiveId(nextId);
          onActiveChange?.(nextId);
        }
      };

      syncFromNative();
      document.addEventListener('scrollend', syncFromNative, { passive: true });
      window.addEventListener('hashchange', syncFromNative);

      return () => {
        document.removeEventListener('scrollend', syncFromNative);
        window.removeEventListener('hashchange', syncFromNative);
      };
    }

    // Fallback IntersectionObserver pour navigateurs sans scroll-target-group
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const applyActive = (id: string) => {
      setActiveId(id);
      onActiveChange?.(id);
      const links = navEl.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
      links.forEach((link) => {
        const isCurrent = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('target-current', isCurrent);
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    applyActive(sectionIds[0]);

    const visibleSet = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute('id');
          if (!id) continue;
          if (entry.isIntersecting) {
            visibleSet.add(id);
          } else {
            visibleSet.delete(id);
          }
        }
        // Choisit la première section visible dans l'ordre du document
        const firstVisible = sectionIds.find((id) => visibleSet.has(id));
        if (firstVisible) {
          applyActive(firstVisible);
        }
      },
      {
        rootMargin: '-18% 0px -70% 0px',
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [navRef, sectionIds.join('|'), supportsNative, onActiveChange]);

  return { activeId, supportsNative };
}
