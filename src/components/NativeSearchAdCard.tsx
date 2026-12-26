import React from 'react';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../store/useMarketplaceStore';
import type { NativeSearchAd } from '../types/marketplace';

interface NativeSearchAdCardProps {
  ad: NativeSearchAd;
}

export const NativeSearchAdCard: React.FC<NativeSearchAdCardProps> = ({ ad }) => {
  const { openUpgradeModal } = useMarketplace();

  return (
    <div className="rounded-2xl border border-[#31385A] bg-gradient-to-r from-[#161926] via-[#14161E] to-[#13191D] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className="h-11 w-11 shrink-0 rounded-full flex items-center justify-center text-[13px] font-semibold text-white ring-2 ring-[#3B426B]"
            style={{ backgroundColor: ad.worker.avatarAccent }}
          >
            {ad.worker.initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#B7C0EA]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#242947] px-2 py-0.5 font-medium">
                <Sparkles className="h-3 w-3" /> Destacado según tu búsqueda
              </span>
              <span className="inline-flex items-center gap-1 text-[#34D399]">
                <ShieldCheck className="h-3 w-3" /> Identidad verificada
              </span>
            </div>
            <h3 className="mt-1.5 text-[15px] sm:text-[16px] font-semibold tracking-[-0.015em] text-white">
              {ad.headline}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#A8AEC0]">{ad.subcopy}</p>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
          <Link
            to={`/u/${ad.worker.username}`}
            className="mr-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold"
          >
            {ad.ctaText}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() =>
              openUpgradeModal(
                'family_pass',
                'Navega sin anuncios locales',
                'Con Pase Familiar eliminas los espacios destacados, desbloqueas WhatsApp directo y obtienes vistas ilimitadas de perfiles y videos.'
              )
            }
            className="text-[11px] text-[#8E95A8] hover:text-white underline underline-offset-2"
          >
            Quitar anuncios
          </button>
        </div>
      </div>
    </div>
  );
};
