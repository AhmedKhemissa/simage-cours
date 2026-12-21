import React from 'react';
import { FlaskConical, RotateCcw } from 'lucide-react';

export interface LabTabItem {
  id: string;
  label: string;
}

export interface LabMetricItem {
  label: string;
  value: string | number;
  tone?: 'default' | 'accent' | 'success' | 'warning' | 'danger';
}

export interface LabShellProps {
  title: string;
  subtitle?: string;
  slideRefs?: string;
  objectives?: string[];
  tabs?: LabTabItem[];
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  onReset?: () => void;
  resetLabel?: string;
  /** Zone visuelle Canvas 2D / SVG (colonne gauche sur desktop). */
  visual?: React.ReactNode;
  /** Panneau de contrôles étiquetés (colonne droite sur desktop). */
  controls?: React.ReactNode;
  /** Lectures numériques en tabular-nums affichées sous la zone visuelle. */
  metrics?: LabMetricItem[];
  /** Contenu libre si le laboratoire gère sa propre disposition interne. */
  children?: React.ReactNode;
  /** Note pédagogique ou aide clavier en pied de laboratoire. */
  footerNote?: React.ReactNode;
}

const METRIC_TONE_COLOR: Record<NonNullable<LabMetricItem['tone']>, string | undefined> = {
  default: undefined,
  accent: 'var(--accent-primary)',
  success: 'var(--status-success)',
  warning: 'var(--status-warning)',
  danger: 'var(--status-danger)',
};

/**
 * Cadre unifié des 7 laboratoires interactifs (hauteur réservée anti-CLS, contrôles clavier,
 * suivi automatique clair/sombre et zone de mesures tabular-nums).
 */
export function LabShell({
  title,
  subtitle,
  slideRefs,
  objectives,
  tabs,
  activeTabId,
  onTabChange,
  onReset,
  resetLabel = 'Réinitialiser',
  visual,
  controls,
  metrics,
  children,
  footerNote,
}: LabShellProps) {
  return (
    <div className="lab-shell chapter-wide-block">
      <div className="lab-shell-header">
        <div className="stack-sm" style={{ gap: '0.2rem' }}>
          <div className="lab-eyebrow">
            <FlaskConical size={15} aria-hidden="true" />
            <span>Laboratoire interactif</span>
            {slideRefs && (
              <>
                <span aria-hidden="true">·</span>
                <span className="mono">{slideRefs}</span>
              </>
            )}
          </div>
          <h3 style={{ fontSize: 'var(--text-xl)' }}>{title}</h3>
          {subtitle && (
            <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              {subtitle}
            </p>
          )}
        </div>

        {onReset && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onReset}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{resetLabel}</span>
          </button>
        )}
      </div>

      {objectives && objectives.length > 0 && (
        <div className="lab-objectives" aria-label="Objectifs de manipulation">
          {objectives.map((obj, idx) => (
            <span key={idx} className="pill-badge">
              {obj}
            </span>
          ))}
        </div>
      )}

      {tabs && tabs.length > 0 && onTabChange && (
        <div className="lab-tabs" role="tablist" aria-label={`Onglets du laboratoire ${title}`}>
          {tabs.map((tab) => {
            const selected = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className="lab-tab-btn"
                onClick={() => onTabChange(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="lab-shell-body">
        {visual || controls ? (
          <div className="lab-workspace">
            <div className="lab-visual-pane">
              {visual}
              {metrics && metrics.length > 0 && (
                <div className="lab-metrics-strip" aria-label="Mesures en temps réel">
                  {metrics.map((metric, idx) => (
                    <div key={idx} className="lab-metric-card">
                      <div className="lab-metric-label">{metric.label}</div>
                      <div
                        className="lab-metric-value"
                        style={
                          metric.tone && METRIC_TONE_COLOR[metric.tone]
                            ? { color: METRIC_TONE_COLOR[metric.tone] }
                            : undefined
                        }
                      >
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {controls && <div className="lab-controls-pane">{controls}</div>}
          </div>
        ) : (
          children
        )}

        {footerNote && (
          <div
            className="text-muted"
            style={{
              marginBlockStart: 'var(--space-4)',
              paddingBlockStart: 'var(--space-3)',
              borderBlockStart: '1px solid var(--border-subtle)',
              fontSize: 'var(--text-xs)',
            }}
          >
            {footerNote}
          </div>
        )}
      </div>
    </div>
  );
}
