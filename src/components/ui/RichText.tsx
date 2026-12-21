import React, { useMemo } from 'react';
import { renderLatex } from '../../utils/mathRender';

type RichToken =
  | { kind: 'text'; content: string }
  | { kind: 'inline-math'; content: string }
  | { kind: 'display-math'; content: string }
  | { kind: 'code'; content: string }
  | { kind: 'strong'; children: RichToken[] }
  | { kind: 'em'; children: RichToken[] };

function findClosingDelimiter(
  src: string,
  start: number,
  delim: string,
  allowNewline: boolean,
): number {
  let i = start;
  while (i < src.length) {
    if (src[i] === '\\' && delim === '$') {
      i += 2;
      continue;
    }
    if (!allowNewline && src[i] === '\n' && src[i + 1] === '\n') {
      return -1;
    }
    if (src.startsWith(delim, i)) {
      return i;
    }
    i += 1;
  }
  return -1;
}

function tokenizeRichText(input: string, depth = 0): RichToken[] {
  const tokens: RichToken[] = [];
  let buffer = '';
  let i = 0;

  const flushBuffer = () => {
    if (buffer) {
      tokens.push({ kind: 'text', content: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    const ch = input[i];

    // Dollar échappé \$ -> $ littéral
    if (ch === '\\' && input[i + 1] === '$') {
      buffer += '$';
      i += 2;
      continue;
    }

    // Math display $$ ... $$ (autorise multi-lignes)
    if (ch === '$' && input[i + 1] === '$') {
      const closeIdx = findClosingDelimiter(input, i + 2, '$$', true);
      if (closeIdx !== -1 && closeIdx > i + 2) {
        flushBuffer();
        tokens.push({
          kind: 'display-math',
          content: input.slice(i + 2, closeIdx),
        });
        i = closeIdx + 2;
        continue;
      }
      buffer += '$$';
      i += 2;
      continue;
    }

    // Math inline $ ... $ (ne casse jamais sur un $ isolé)
    if (ch === '$') {
      const nextChar = input[i + 1];
      if (nextChar !== undefined && nextChar !== '\n') {
        const closeIdx = findClosingDelimiter(input, i + 1, '$', false);
        if (closeIdx !== -1 && closeIdx > i + 1) {
          const inner = input.slice(i + 1, closeIdx);
          // Évite de capturer des expressions monétaires espacées du type "$ 10 et $ 20"
          const startsAndEndsSpace = /^\s/.test(inner) && /\s$/.test(inner);
          if (!startsAndEndsSpace && inner.trim().length > 0) {
            flushBuffer();
            tokens.push({ kind: 'inline-math', content: inner });
            i = closeIdx + 1;
            continue;
          }
        }
      }
      buffer += '$';
      i += 1;
      continue;
    }

    // Code inline `...`
    if (ch === '`') {
      const closeIdx = findClosingDelimiter(input, i + 1, '`', false);
      if (closeIdx !== -1 && closeIdx > i + 1) {
        flushBuffer();
        tokens.push({ kind: 'code', content: input.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
        continue;
      }
      buffer += '`';
      i += 1;
      continue;
    }

    // Gras **...**
    if (depth < 3 && ch === '*' && input[i + 1] === '*') {
      const closeIdx = findClosingDelimiter(input, i + 2, '**', false);
      if (closeIdx !== -1 && closeIdx > i + 2 && input[i + 2] !== ' ') {
        flushBuffer();
        tokens.push({
          kind: 'strong',
          children: tokenizeRichText(input.slice(i + 2, closeIdx), depth + 1),
        });
        i = closeIdx + 2;
        continue;
      }
      buffer += '**';
      i += 2;
      continue;
    }

    // Italique *...*
    if (depth < 3 && ch === '*' && input[i + 1] !== '*') {
      const closeIdx = findClosingDelimiter(input, i + 1, '*', false);
      if (
        closeIdx !== -1 &&
        closeIdx > i + 1 &&
        input[i + 1] !== ' ' &&
        input[closeIdx - 1] !== ' '
      ) {
        flushBuffer();
        tokens.push({
          kind: 'em',
          children: tokenizeRichText(input.slice(i + 1, closeIdx), depth + 1),
        });
        i = closeIdx + 1;
        continue;
      }
      buffer += '*';
      i += 1;
      continue;
    }

    buffer += ch;
    i += 1;
  }

  flushBuffer();
  return tokens;
}

function renderTokens(tokens: RichToken[], keyPrefix: string): React.ReactNode {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.kind) {
      case 'text':
        return <React.Fragment key={key}>{token.content}</React.Fragment>;
      case 'code':
        return <code key={key}>{token.content}</code>;
      case 'strong':
        return <strong key={key}>{renderTokens(token.children, key)}</strong>;
      case 'em':
        return <em key={key}>{renderTokens(token.children, key)}</em>;
      case 'inline-math': {
        const rendered = renderLatex(token.content, false);
        if (!rendered.ok) {
          return (
            <code key={key} className="math-fallback">
              {token.content}
            </code>
          );
        }
        return (
          <span
            key={key}
            className="math-inline"
            dangerouslySetInnerHTML={{ __html: rendered.html }}
          />
        );
      }
      case 'display-math': {
        const rendered = renderLatex(token.content, true);
        if (!rendered.ok) {
          return (
            <code key={key} className="math-fallback">
              {token.content}
            </code>
          );
        }
        return (
          <span
            key={key}
            className="math-display"
            role="region"
            aria-label="Formule mathématique"
            tabIndex={0}
            dangerouslySetInnerHTML={{ __html: rendered.html }}
          />
        );
      }
    }
  });
}

export interface RichTextProps {
  text: string;
  as?: 'span' | 'p' | 'div';
  className?: string;
}

export function RichText({ text, as = 'span', className }: RichTextProps) {
  const tokens = useMemo(() => tokenizeRichText(text), [text]);
  const content = renderTokens(tokens, 'rt');

  if (as === 'p') {
    return <p className={className}>{content}</p>;
  }
  if (as === 'div') {
    return <div className={className}>{content}</div>;
  }
  return <span className={className}>{content}</span>;
}
