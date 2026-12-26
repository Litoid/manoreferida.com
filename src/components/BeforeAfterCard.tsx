import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import type { BeforeAfterPair } from '../types/marketplace';

interface BeforeAfterCardProps {
  pair: BeforeAfterPair;
}

export const BeforeAfterCard: React.FC<BeforeAfterCardProps> = ({ pair }) => {
  const [mode, setMode] = useState<'after' | 'before'>('after');

  const activeGradient = mode === 'after' ? pair.afterGradient : pair.beforeGradient;
  const activeLabel = mode === 'after' ? pair.afterLabel : pair.beforeLabel;
  const activeTags = mode === 'after' ? pair.afterTags : pair.beforeTags;

  return (
    <div className="mr-card-nested rounded-2xl overflow-hidden flex flex-col">
      <div
        className="relative h-40 p-3.5 flex flex-col justify-between transition-all duration-300"
        style={{ background: activeGradient }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-black/50 p-0.5 backdrop-blur-sm border border-white/10">
            <button
              type="button"
              onClick={() => setMode('before')}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                mode === 'before' ? 'bg-white text-black' : 'text-white/80 hover:text-white'
              }`}
            >
              Antes
            </button>
            <button
              type="button"
              onClick={() => setMode('after')}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                mode === 'after' ? 'bg-white text-black' : 'text-white/80 hover:text-white'
              }`}
            >
              Después
            </button>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] text-white/90">
            <Clock className="h-3 w-3" /> {pair.durationText}
          </span>
        </div>

        <div>
          <p className="text-[12.5px] font-medium text-white drop-shadow-sm">{activeLabel}</p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {activeTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-black/40 px-2 py-0.5 text-[10.5px] text-white/90"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="p-3.5">
        <h4 className="text-[14px] font-semibold tracking-[-0.01em]">{pair.title}</h4>
        <p className="mt-1 text-[12.5px] mr-text-secondary leading-snug">{pair.description}</p>
      </div>
    </div>
  );
};
