import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { CodeLanguage } from '../../types/course';
import { tokenizeCodeLine } from '../../utils/glslHighlight';
import { copyTextToClipboard } from '../../utils/courseHelpers';
import { useAnnouncer } from '../../hooks/useAnnouncer';
import { RichText } from './RichText';

export interface CodeBlockProps {
  language: CodeLanguage;
  title?: string;
  code: string;
  caption?: string;
  highlightLines?: number[];
}

const LANG_LABELS: Record<CodeLanguage, string> = {
  glsl: 'GLSL',
  pseudocode: 'Pseudo-code',
  cpp: 'C++ / OpenGL',
  math: 'Algorithmique',
};

export function CodeBlock({
  language,
  title,
  code,
  caption,
  highlightLines,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const { announce } = useAnnouncer();

  const lines = useMemo(() => code.replace(/\r\n/g, '\n').split('\n'), [code]);
  const highlightSet = useMemo(() => new Set(highlightLines ?? []), [highlightLines]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
      announce('Code copié dans le presse-papiers.');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <figure className="code-figure chapter-wide-block">
      <figcaption className="code-header">
        <div className="code-header-left">
          <span className="code-lang-badge">{LANG_LABELS[language]}</span>
          {title && <span className="code-title">{title}</span>}
        </div>
        <button
          type="button"
          className="code-copy-btn no-print"
          onClick={handleCopy}
          aria-label={`Copier le code ${title ?? LANG_LABELS[language]}`}
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          <span>{copied ? 'Copié' : 'Copier'}</span>
        </button>
      </figcaption>

      <pre
        className="code-pre"
        role="region"
        tabIndex={0}
        aria-label={title ? `Code ${LANG_LABELS[language]} : ${title}` : `Extrait de code ${LANG_LABELS[language]}`}
      >
        <code>
          {lines.map((line, index) => {
            const lineNumber = index + 1;
            const tokens = tokenizeCodeLine(line, language);
            const isHighlighted = highlightSet.has(lineNumber);
            return (
              <span
                key={lineNumber}
                className="code-line"
                data-highlighted={isHighlighted ? 'true' : undefined}
              >
                <span className="code-line-num" aria-hidden="true">
                  {lineNumber}
                </span>
                <span className="code-line-text">
                  {tokens.map((tok, tIdx) =>
                    tok.type === 'plain' ? (
                      tok.text
                    ) : (
                      <span key={tIdx} className={`tok-${tok.type}`}>
                        {tok.text}
                      </span>
                    ),
                  )}
                  {'\n'}
                </span>
              </span>
            );
          })}
        </code>
      </pre>

      {caption && (
        <div className="code-caption">
          <RichText text={caption} />
        </div>
      )}
    </figure>
  );
}
