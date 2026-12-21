import type { ContentBlock } from '../../types/course';
import { RichText } from '../ui/RichText';
import { MathBlock } from '../ui/MathBlock';
import { ResponsiveTable } from '../ui/ResponsiveTable';
import { CodeBlock } from '../ui/CodeBlock';
import { Callout } from '../ui/Callout';
import { DiagramRegistry } from '../diagrams/DiagramRegistry';

export interface ContentBlockRendererProps {
  block: ContentBlock;
}

export function ContentBlockRenderer({ block }: ContentBlockRendererProps) {
  switch (block.type) {
    case 'paragraph':
      return <RichText text={block.text} as="p" className="prose-paragraph chapter-prose-limit" />;

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <div className="prose-list-block chapter-prose-limit">
          {block.title && (
            <p className="prose-list-title">
              <RichText text={block.title} />
            </p>
          )}
          <ListTag className="prose-list">
            {block.items.map((item, idx) => (
              <li key={idx}>
                <RichText text={item} />
              </li>
            ))}
          </ListTag>
        </div>
      );
    }

    case 'formula':
      return (
        <MathBlock
          id={block.id}
          title={block.title}
          latex={block.latex}
          variables={block.variables}
          note={block.note}
        />
      );

    case 'table':
      return (
        <ResponsiveTable
          id={block.id}
          caption={block.caption}
          headers={block.headers}
          rows={block.rows}
          stickyFirstCol={block.stickyFirstCol}
        />
      );

    case 'code':
      return (
        <CodeBlock
          language={block.language}
          title={block.title}
          code={block.code}
          caption={block.caption}
          highlightLines={block.highlightLines}
        />
      );

    case 'callout':
      return (
        <Callout
          variant={block.variant}
          title={block.title}
          body={block.body}
          latex={block.latex}
        />
      );

    case 'diagram':
      return (
        <DiagramRegistry
          diagramId={block.diagramId}
          title={block.title}
          caption={block.caption}
          slideRef={block.slideRef}
        />
      );

    case 'steps':
      return (
        <div className="steps-block chapter-wide-block">
          {block.title && (
            <h3 style={{ fontSize: 'var(--text-lg)', marginBlockEnd: 'var(--space-3)' }}>
              <RichText text={block.title} />
            </h3>
          )}
          <ol className="steps-list">
            {block.steps.map((step, idx) => (
              <li key={idx} className="step-item">
                <span className="step-badge" aria-hidden="true">
                  {idx + 1}
                </span>
                <div className="stack-sm">
                  <div className="step-label">
                    <RichText text={step.label} />
                  </div>
                  <RichText text={step.detail} as="p" />
                  {step.latex && <MathBlock latex={step.latex} compact showCopy={false} />}
                </div>
              </li>
            ))}
          </ol>
        </div>
      );

    default: {
      const exhaustiveCheck: never = block;
      return exhaustiveCheck;
    }
  }
}
