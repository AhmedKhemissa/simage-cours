import { useCallback, useEffect, useState } from 'react';
import {
  getResolvedScheme,
  getStoredScheme,
  readCssToken,
  subscribeThemeChanges,
  toggleColorScheme,
  type ResolvedTheme,
  type StoredTheme,
} from '../utils/theme';

export interface ThemeHookValue {
  resolved: ResolvedTheme;
  stored: StoredTheme;
  isDark: boolean;
  toggle: () => void;
  getToken: (tokenName: string, fallback?: string) => string;
}

/**
 * Hook synchronisé avec utils/theme.ts.
 * Permet aux laboratoires Canvas 2D/SVG de relire immédiatement les tokens CSS actifs.
 */
export function useTheme(): ThemeHookValue {
  const [resolved, setResolved] = useState<ResolvedTheme>(() => getResolvedScheme());
  const [stored, setStored] = useState<StoredTheme>(() => getStoredScheme());

  useEffect(() => {
    const sync = () => {
      setResolved(getResolvedScheme());
      setStored(getStoredScheme());
    };
    return subscribeThemeChanges(sync);
  }, []);

  const toggle = useCallback(() => {
    const next = toggleColorScheme();
    setResolved(next.resolved);
    setStored(next.stored);
  }, []);

  const getToken = useCallback(
    (tokenName: string, fallback?: string) => {
      // Dépend implicitement de `resolved` afin que les memo/effects consommateurs se rafraîchissent
      void resolved;
      return readCssToken(tokenName, fallback);
    },
    [resolved],
  );

  return {
    resolved,
    stored,
    isDark: resolved === 'dark',
    toggle,
    getToken,
  };
}
