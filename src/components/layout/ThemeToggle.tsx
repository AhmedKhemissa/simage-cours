import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useAnnouncer } from '../../hooks/useAnnouncer';

/**
 * Bascule 2 états (Système / Override) conforme Modern Web Guidance (`dark-mode-toggle`).
 * Les deux états sont présents dans le DOM et masqués par CSS afin de rester cohérents même sans JS.
 */
export function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  const { announce } = useAnnouncer();

  const handleToggle = () => {
    const nextTheme = resolved === 'dark' ? 'clair' : 'sombre';
    toggle();
    announce(`Thème ${nextTheme} activé.`);
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={handleToggle}
      title="Basculer entre le thème clair et le thème sombre"
    >
      <span className="theme-opt-to-dark">
        <Moon size={16} aria-hidden="true" />
        <span className="visually-hidden">Passer au thème sombre</span>
      </span>
      <span className="theme-opt-to-light">
        <Sun size={16} aria-hidden="true" />
        <span className="visually-hidden">Passer au thème clair</span>
      </span>
    </button>
  );
}
