import React, { useEffect, useState } from 'react';

interface ShapeMorphLoaderProps {
  active: boolean;
  delayMs?: number;
  slowThresholdMs?: number;
  label?: string;
}

/**
 * M3 Expressive Loading Feedback:
 * - < 200ms: hidden (no flicker)
 * - 200ms - 5s: shape-morphing loading indicator (single indicator per loading group)
 * - > 5s: indeterminate progress bar
 */
export const ShapeMorphLoader: React.FC<ShapeMorphLoaderProps> = ({
  active,
  delayMs = 200,
  slowThresholdMs = 5000,
  label = 'Sincronizando datos...',
}) => {
  const [visible, setVisible] = useState(false);
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      setIsSlow(false);
      return;
    }

    const showTimer = window.setTimeout(() => setVisible(true), delayMs);
    const slowTimer = window.setTimeout(() => setIsSlow(true), slowThresholdMs);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(slowTimer);
    };
  }, [active, delayMs, slowThresholdMs]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mr-page-enter mr-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        {!isSlow ? (
          <div className="relative h-8 w-8 shrink-0 flex items-center justify-center rounded-full bg-[#11291F] border border-[#34D399]/30">
            <span
              aria-hidden="true"
              className="mr-shape-morph block h-4 w-4 bg-gradient-to-br from-[#34D399] to-[#60A5FA]"
            />
          </div>
        ) : (
          <div className="w-24 h-2 shrink-0 rounded-full bg-[var(--mr-surface-elevated)] overflow-hidden">
            <div className="mr-wavy-progress h-full w-1/2 rounded-full bg-gradient-to-r from-[#34D399] to-[#60A5FA]" />
          </div>
        )}
        <div className="min-w-0">
          <div className="text-[13px] font-medium truncate">{label}</div>
          <div className="text-[11.5px] mr-text-muted">
            {isSlow ? 'Conexión lenta · manteniendo resultados locales' : 'Actualizando desde Cloudflare D1'}
          </div>
        </div>
      </div>
    </div>
  );
};
