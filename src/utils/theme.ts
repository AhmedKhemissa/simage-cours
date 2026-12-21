// Gestion du thème 2 états (System / Override) conforme Modern Web Guidance (dark-mode-toggle).

export type ResolvedTheme = 'light' | 'dark';
export type StoredTheme = 'light' | 'dark' | null;

const STORAGE_KEY = 'sim-color-scheme';
const THEME_CHANGE_EVENT = 'sim-theme-change';

function getMetaElement(): HTMLMetaElement | null {
  if (typeof document === 'undefined') return null;
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

export function getSystemScheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredScheme(): StoredTheme {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
    return null;
  } catch {
    return null;
  }
}

export function getResolvedScheme(): ResolvedTheme {
  return getStoredScheme() ?? getSystemScheme();
}

export function applyMetaColorScheme(stored: StoredTheme): void {
  const meta = getMetaElement();
  if (!meta) return;
  meta.setAttribute('content', stored ?? 'light dark');
}

export function notifyThemeListeners(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT));
}

/**
 * Bascule 2 états conforme MWG :
 * - Cible = opposé du thème actuellement rendu.
 * - Si cible != système : stocke littéralement cible et met <meta content={cible}>.
 * - Si cible == système : supprime la clé localStorage et remet <meta content="light dark">.
 */
export function toggleColorScheme(): { stored: StoredTheme; resolved: ResolvedTheme } {
  const currentRendered = getResolvedScheme();
  const target: ResolvedTheme = currentRendered === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();

  let nextStored: StoredTheme = null;
  if (target !== system) {
    nextStored = target;
    try {
      window.localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Applique tout de même le thème via <meta> même si localStorage est bloqué.
    }
  } else {
    nextStored = null;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignorer si stockage indisponible.
    }
  }

  applyMetaColorScheme(nextStored);
  notifyThemeListeners();
  return { stored: nextStored, resolved: target };
}

/**
 * S'abonne aux changements de thème (clic interne, autre onglet via 'storage',
 * changement système OS via matchMedia — sans JAMAIS effacer un override existant).
 */
export function subscribeThemeChanges(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      applyMetaColorScheme(getStoredScheme());
      callback();
    }
  };

  const mediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  const handleMediaChange = () => {
    // Ne jamais effacer un override stocké ! On notifie juste les consommateurs (ex. Canvas).
    callback();
  };

  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener('storage', handleStorage);
  mediaQuery?.addEventListener('change', handleMediaChange);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
    mediaQuery?.removeEventListener('change', handleMediaChange);
  };
}

/**
 * Lit un token CSS actif sur :root (utile pour les Canvas 2D des laboratoires).
 */
export function readCssToken(tokenName: string, fallback = '#0c5687'): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') return fallback;
  const val = window.getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
  return val || fallback;
}
