import { AlertTriangle, BookmarkCheck, Compass, Info } from 'lucide-react';
import type { CalloutVariant } from '../../types/course';
import { RichText } from './RichText';
import { MathBlock } from './MathBlock';

export interface CalloutProps {
  variant: CalloutVariant;
  title: string;
  body: string[];
  latex?: string;
}

const VARIANT_META: Record<
  CalloutVariant,
  { label: string; Icon: typeof Info }
> = {
  remember: { label: 'À retenir', Icon: BookmarkCheck },
  exam: { label: 'Attention examen', Icon: AlertTriangle },
  example: { label: 'Exemple guidé', Icon: Compass },
  note: { label: 'Note du support', Icon: Info },
};

export function Callout({ variant, title, body, latex }: CalloutProps) {
  const { label, Icon } = VARIANT_META[variant];

  return (
    <aside className="callout chapter-prose-limit" data-variant={variant} aria-label={`${label} : ${title}`}>
      <div className="callout-header">
        <Icon size={18} className="callout-icon" aria-hidden="true" />
        <span className="callout-eyebrow">{label}</span>
        <span aria-hidden="true" className="text-muted">·</span>
        <span className="callout-title">{title}</span>
      </div>
      <div className="callout-body">
        {body.map((paragraph, idx) => (
          <RichText key={idx} text={paragraph} as="p" />
        ))}
        {latex && <MathBlock latex={latex} compact showCopy={false} />}
      </div>
    </aside>
  );
}
