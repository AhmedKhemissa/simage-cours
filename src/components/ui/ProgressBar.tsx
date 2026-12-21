import React from 'react';

export interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  showValueText?: boolean;
  accentColor?: string;
}

export function ProgressBar({
  value,
  max,
  label,
  showValueText = true,
  accentColor,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const pct = max > 0 ? Math.round((clamped / safeMax) * 100) : 0;

  return (
    <div className="progress-wrap">
      {(label || showValueText) && (
        <div className="progress-header">
          <span>{label ?? 'Progression'}</span>
          {showValueText && (
            <span className="tabular-nums mono">
              {pct}% ({clamped}/{max})
            </span>
          )}
        </div>
      )}
      <progress
        className="progress-bar"
        value={clamped}
        max={safeMax}
        aria-label={label ? `${label} : ${pct}%` : `Progression : ${pct}%`}
        style={
          accentColor
            ? ({ '--progress-color': accentColor } as React.CSSProperties)
            : undefined
        }
      />
    </div>
  );
}
