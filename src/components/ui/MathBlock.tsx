import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { FormulaVariable } from '../../types/course';
import { renderLatex } from '../../utils/mathRender';
import { copyTextToClipboard } from '../../utils/courseHelpers';
import { useAnnouncer } from '../../hooks/useAnnouncer';
import { RichText } from './RichText';

export interface MathBlockProps {
  id?: string;
  title?: string;
  /** Expression LaTeX pure (sans délimiteurs $$). */
  latex: string;
  variables?: FormulaVariable[];
  note?: string;
  showCopy?: boolean;
  /** Mode compact sans enveloppe carte (pour intégration dans un Callout ou Exercice). */
  compact?: boolean;
}

export function MathBlock({
  id,
  title,
  latex,
  variables,
  note,
  showCopy = true,
  compact = false,
}: MathBlockProps) {
  const [copied, setCopied] = useState(false);
  const { announce } = useAnnouncer();

  const rendered = useMemo(() => renderLatex(latex, true), [latex]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(latex);
    if (ok) {
      setCopied(true);
      announce('Formule LaTeX copiée dans le presse-papiers.');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const formulaNode = rendered.ok ? (
    <div
      className="math-display"
      role="region"
      tabIndex={0}
      aria-label={title ? `Formule : ${title}` : 'Formule mathématique'}
      dangerouslySetInnerHTML={{ __html: rendered.html }}
    />
  ) : (
    <pre className="math-fallback">{latex}</pre>
  );

  if (compact) {
    return (
      <div id={id} className="stack-sm">
        {formulaNode}
        {note && (
          <p className="math-block-note">
            <RichText text={note} />
          </p>
        )}
      </div>
    );
  }

  return (
    <div id={id} className="math-block-card chapter-wide-block">
      {(title || showCopy) && (
        <div className="math-block-header">
          {title ? <div className="math-block-title">{title}</div> : <span />}
          {showCopy && (
            <button
              type="button"
              className="btn btn-ghost btn-sm no-print"
              onClick={handleCopy}
              aria-label={`Copier le code LaTeX${title ? ` de ${title}` : ''}`}
            >
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{copied ? 'Copié' : 'Copier LaTeX'}</span>
            </button>
          )}
        </div>
      )}

      {formulaNode}

      {variables && variables.length > 0 && (
        <dl className="math-vars-list" aria-label="Légende des variables">
          {variables.map((v, idx) => {
            const symHtml = renderLatex(v.symbol, false);
            return (
              <div key={`${v.symbol}-${idx}`} className="math-var-item">
                <dt className="math-var-sym">
                  {symHtml.ok ? (
                    <span dangerouslySetInnerHTML={{ __html: symHtml.html }} />
                  ) : (
                    <code>{v.symbol}</code>
                  )}
                </dt>
                <dd className="math-var-meaning">
                  <RichText text={v.meaning} />
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      {note && (
        <p className="math-block-note">
          <RichText text={note} />
        </p>
      )}
    </div>
  );
}
