import { useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { useAnnouncer } from '../../hooks/useAnnouncer';

export function AppFooter() {
  const { resetAllProgress } = useProgress();
  const { announce } = useAnnouncer();
  const confirmDialogRef = useRef<HTMLDialogElement | null>(null);

  const handleConfirmReset = () => {
    resetAllProgress();
    confirmDialogRef.current?.close();
    announce('Votre progression locale a été réinitialisée.');
  };

  return (
    <footer className="app-footer">
      <div className="container app-footer-grid">
        <div className="footer-meta">
          <p style={{ fontWeight: 650 }}>
            Synthèse d’Images (SIM) — Master 2 Informatique Visuelle (M2 IV)
          </p>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Faculté d’Informatique · USTHB · Support de cours de Dr A. Dahmane. Plateforme de
            révision interactive, laboratoires visuels 2D/3D et préparation aux examens —
            fonctionnement 100 % hors-ligne.
          </p>
          <div className="footer-shortcuts">
            <span>
              Recherche : <kbd>Ctrl</kbd>+<kbd>K</kbd> ou <kbd>/</kbd>
            </span>
            <span>
              Fermer un panneau : <kbd>Échap</kbd>
            </span>
          </div>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={() => confirmDialogRef.current?.showModal()}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Réinitialiser ma progression</span>
          </button>
        </div>
      </div>

      {/* Confirmation modale native (<dialog>) avec autofocus sur l'action sûre (Annuler) */}
      <dialog
        ref={confirmDialogRef}
        className="search-dialog"
        style={{ maxInlineSize: '28rem', marginBlockStart: 'auto' }}
        aria-labelledby="reset-dialog-title"
        {...({ closedby: 'closerequest' } as Record<string, string>)}
      >
        <div className="stack-md" style={{ padding: 'var(--space-5)' }}>
          <h1 id="reset-dialog-title" style={{ fontSize: 'var(--text-xl)' }}>
            Réinitialiser votre progression ?
          </h1>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Cette action efface localement vos chapitres lus, vos statistiques de quiz, votre
            historique d’examens blancs, vos brouillons d’exercices et vos formules favorites.
          </p>
          <div className="row-wrap" style={{ justifyContent: 'flex-end', marginBlockStart: 'var(--space-2)' }}>
            <button
              type="button"
              className="btn btn-secondary"
              autoFocus
              onClick={() => confirmDialogRef.current?.close()}
            >
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ backgroundColor: 'var(--status-danger)', borderColor: 'var(--status-danger)', color: '#ffffff' }}
              onClick={handleConfirmReset}
            >
              Confirmer la réinitialisation
            </button>
          </div>
        </div>
      </dialog>
    </footer>
  );
}
