import React, { useId, useMemo } from 'react';
import { cleanRichPreview } from '../../utils/searchIndex';
import { RichText } from './RichText';

export interface ResponsiveTableProps {
  id?: string;
  caption: string;
  headers: string[];
  rows: string[][];
  stickyFirstCol?: boolean;
}

function escapeCssContentString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Tableau comparatif accessible et responsive (conforme Modern Web Guidance) :
 * - Enveloppe scrollable au clavier (tabIndex=0, role="region", aria-labelledby)
 * - En-têtes sticky (colonnes + 1re colonne si stickyFirstCol)
 * - Passage en cartes empilées sous @container (width < 560px) avec --label-1..N
 */
export function ResponsiveTable({
  id,
  caption,
  headers,
  rows,
  stickyFirstCol = true,
}: ResponsiveTableProps) {
  const generatedId = useId();
  const captionId = id ? `${id}-caption` : `${generatedId}-caption`;

  const labelStyle = useMemo(() => {
    const vars: Record<string, string> = {};
    headers.forEach((h, idx) => {
      const clean = cleanRichPreview(h, 60);
      vars[`--label-${idx + 1}`] = `"${escapeCssContentString(clean)}"`;
    });
    return vars as React.CSSProperties;
  }, [headers]);

  return (
    <div
      id={id}
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="table-wrapper chapter-wide-block"
    >
      <table className="data-table" style={labelStyle}>
        <caption id={captionId}>
          <RichText text={caption} />
        </caption>
        <thead>
          <tr>
            {headers.map((header, hIdx) => (
              <th key={hIdx} scope="col">
                <RichText text={header} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.map((cell, cIdx) =>
                stickyFirstCol && cIdx === 0 ? (
                  <th key={cIdx} scope="row">
                    <RichText text={cell} />
                  </th>
                ) : (
                  <td key={cIdx}>
                    <RichText text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
