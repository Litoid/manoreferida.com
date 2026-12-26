import React from 'react';
import { Check, MessageCircle, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useMarketplace } from '../store/useMarketplaceStore';

export const UpgradeModal: React.FC = () => {
  const { upgradeModal, closeUpgradeModal, planTier, setPlanTier } = useMarketplace();

  if (!upgradeModal.open) return null;

  const activate = (tier: 'family_pass' | 'worker_pro') => {
    setPlanTier(tier);
    closeUpgradeModal();
  };

  return (
    <div
      className="mr-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeUpgradeModal();
      }}
    >
      <div className="mr-modal-sheet mr-card w-full max-w-2xl rounded-[32px] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#242038] px-3 py-1 text-[11.5px] font-medium text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" /> Sin comisiones por trabajo
            </span>
            <h2 className="mt-2.5 text-[22px] font-semibold tracking-[-0.025em]">
              {upgradeModal.reasonTitle ?? 'Elige tu plan ManoReferida'}
            </h2>
            <p className="mt-1 text-[14px] mr-text-secondary">
              {upgradeModal.reasonBody ??
                'El trato y el pago del trabajo siguen siendo 100% directos entre familias y trabajadores.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeUpgradeModal}
            aria-label="Cerrar"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full mr-btn-ghost"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div
            className={`rounded-2xl p-4 border ${
              upgradeModal.focusPlan === 'family_pass'
                ? 'border-[#34D399]/60 bg-[#111D19]'
                : 'mr-card-nested'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">Pase Familiar</span>
              <span className="text-[15px] font-semibold">$7<span className="text-[12px] font-normal mr-text-muted">/mes</span></span>
            </div>
            <p className="mt-1 text-[12.5px] mr-text-secondary">
              Para hogares que buscan confianza rápida y sin límites.
            </p>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              <li className="flex items-center gap-2"><MessageCircle className="h-3.5 w-3.5 text-[#34D399]" /> WhatsApp directo con maestros y niñeras</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#34D399]" /> Vistas ilimitadas (sin tope 10/día · 25/sem)</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#34D399]" /> Navegación 100% sin anuncios locales</li>
            </ul>
            <button
              type="button"
              onClick={() => activate('family_pass')}
              className="mt-4 w-full min-h-[44px] mr-btn-primary rounded-full py-2.5 text-[13px] font-semibold"
            >
              {planTier === 'family_pass' ? 'Activo actualmente' : 'Activar en modo prueba'}
            </button>
          </div>

          <div
            className={`rounded-2xl p-4 border ${
              upgradeModal.focusPlan === 'worker_pro'
                ? 'border-[#A78BFA]/60 bg-[#191626]'
                : 'mr-card-nested'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">Maestro Pro</span>
              <span className="text-[15px] font-semibold">$9<span className="text-[12px] font-normal mr-text-muted">/mes</span></span>
            </div>
            <p className="mt-1 text-[12.5px] mr-text-secondary">
              Para trabajadores que quieren más obras en su barrio.
            </p>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#C4B5FD]" /> Edita tarifa y texto después de 24h</li>
              <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#C4B5FD]" /> 10+ pares de fotos Antes / Después</li>
              <li className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-[#C4B5FD]" /> Aparece destacado según lo que buscan</li>
            </ul>
            <button
              type="button"
              onClick={() => activate('worker_pro')}
              className="mt-4 w-full min-h-[44px] mr-btn-ghost rounded-full py-2.5 text-[13px] font-semibold"
            >
              {planTier === 'worker_pro' ? 'Activo actualmente' : 'Probar Maestro Pro'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
