import React, { useRef, useState } from 'react';
import { Clock, MoveHorizontal } from 'lucide-react';
import type { BeforeAfterPair } from '../types/marketplace';

interface BeforeAfterCardProps {
  pair: BeforeAfterPair;
  compact?: boolean;
}

export const BeforeAfterCard: React.FC<BeforeAfterCardProps> = ({ pair, compact = false }) => {
  // 0% = full Después, 50% = balanced split, 100% = full Antes
  const [position, setPosition] = useState<number>(36);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const clampPct = (val: number) => Math.max(0, Math.min(100, val));

  const updateFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPct(pct));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow quick-tap buttons inside the header to work without starting a drag
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const finishDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);
    // M3 spatial spring snap to edges or clean 50/50 center
    setPosition((prev) => {
      if (prev < 18) return 0;
      if (prev > 82) return 100;
      if (prev >= 44 && prev <= 56) return 50;
      return Math.round(prev);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => clampPct(p - 10));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => clampPct(p + 10));
    }
  };

  const showingBefore = position >= 55;
  const activeLabel = showingBefore ? pair.beforeLabel : pair.afterLabel;
  const activeTags = showingBefore ? pair.beforeTags : pair.afterTags;

  return (
    <div className="mr-card-nested rounded-2xl overflow-hidden flex flex-col">
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={`Comparar Antes y Después: ${pair.title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={handleKeyDown}
        className={`relative ${
          compact ? 'h-36' : 'h-44'
        } select-none touch-none cursor-ew-resize overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#34D399]`}
      >
        {/* Base Layer: Después */}
        <div
          className="absolute inset-0"
          style={{ background: pair.afterGradient }}
        />

        {/* Clipped Overlay Layer: Antes */}
        <div
          className={`absolute inset-0 ${isDragging ? '' : 'mr-slider-snap'}`}
          style={{
            background: pair.beforeGradient,
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
        />

        {/* Vertical Split Divider + Tactile 44px M3 Spring Handle */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/85 shadow-[0_0_12px_rgba(0,0,0,0.45)] ${
            isDragging ? '' : 'mr-slider-snap'
          }`}
          style={{ left: `${position}%` }}
        >
          <div
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white text-[#0d0e11] shadow-xl ring-2 ring-black/20 flex items-center justify-center transition-transform ${
              isDragging ? 'scale-110' : 'scale-100'
            }`}
          >
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Foreground Overlay Controls & Metadata */}
        <div className="relative z-20 h-full p-3 flex flex-col justify-between pointer-events-none">
          <div className="flex items-center justify-between gap-2">
            <div className="pointer-events-auto inline-flex rounded-full bg-black/55 p-0.5 backdrop-blur-sm border border-white/15">
              <button
                type="button"
                onClick={() => setPosition(100)}
                className={`mr-press rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  position >= 70 ? 'bg-white text-black' : 'text-white/85 hover:text-white'
                }`}
              >
                Antes
              </button>
              <button
                type="button"
                onClick={() => setPosition(0)}
                className={`mr-press rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  position <= 30 ? 'bg-white text-black' : 'text-white/85 hover:text-white'
                }`}
              >
                Después
              </button>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur-sm px-2.5 py-1 text-[11px] text-white/90">
              <Clock className="h-3 w-3" /> {pair.durationText}
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-white drop-shadow-sm truncate">
                {activeLabel}
              </p>
              <span className="shrink-0 rounded-full bg-black/45 px-2 py-0.5 text-[10px] text-white/85">
                Desliza
              </span>
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {activeTags.slice(0, compact ? 2 : 4).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-black/45 px-2 py-0.5 text-[10.5px] text-white/90"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={compact ? 'p-3' : 'p-3.5'}>
        <h4 className="text-[13.5px] font-semibold tracking-[-0.01em]">{pair.title}</h4>
        {!compact && (
          <p className="mt-1 text-[12.5px] mr-text-secondary leading-snug">{pair.description}</p>
        )}
      </div>
    </div>
  );
};
