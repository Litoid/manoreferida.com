import React, { useState } from 'react';
import { Clock, Lock, Pencil, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PAY_BASIS_LABELS } from '../lib/constants';
import { canEditWorkerListing } from '../lib/monetization';
import { useMarketplace } from '../store/useMarketplaceStore';

export const ManagePage: React.FC = () => {
  const {
    deals,
    services,
    planTier,
    toggleServiceAvailability,
    updateServiceContent,
    openUpgradeModal,
  } = useMarketplace();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState('');

  const myManagedServices = services.slice(0, 3); // Includes 1 fresh (<24h) + 2 older (>24h)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em]">
            Mis Tratos y Publicaciones
          </h1>
          <p className="text-[14.5px] mr-text-secondary">
            Administra tus postulaciones, consultas y la regla de edición de 24h en servicios.
          </p>
        </div>
        <Link to="/publicar" className="mr-btn-primary rounded-full px-5 py-2 text-[13px] font-semibold">
          + Nueva publicación
        </Link>
      </div>

      {/* Active Deals Pipeline */}
      <section className="space-y-3">
        <h2 className="text-[17px] font-semibold">Seguimiento activo ({deals.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {deals.map((deal) => (
            <Link
              key={deal.id}
              to={deal.targetPath}
              className="mr-card rounded-2xl p-4 hover:border-[#343846] transition-colors space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="rounded-full mr-badge-verified px-2.5 py-0.5 font-medium">
                  {deal.status === 'interviews' ? 'Coordinando visita' : 'Postulado'}
                </span>
                <span className="mr-text-muted">{deal.updatedAtText}</span>
              </div>
              <h3 className="text-[15px] font-semibold">{deal.title}</h3>
              <div className="flex items-center justify-between text-[13px] mr-text-secondary">
                <span>{deal.counterpartyName}</span>
                <span className="font-semibold text-white">{deal.rateText}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Worker Listings Manager: Demonstrates 24h Freeze + Always-Free Availability Toggle */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold">Mis servicios (Prueba de bloqueo 24h)</h2>
          <span className="text-[12px] mr-text-muted">
            Plan actual: <strong className="text-white">{planTier === 'worker_pro' ? 'Maestro Pro' : planTier === 'family_pass' ? 'Pase Familiar' : 'Gratis'}</strong>
          </span>
        </div>

        <div className="space-y-3">
          {myManagedServices.map((service) => {
            const editState = canEditWorkerListing(
              service.createdAtIso,
              new Date().toISOString(),
              planTier
            );
            const isEditing = editingId === service.id;

            return (
              <div key={service.id} className="mr-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[16px] font-semibold">{service.title}</h3>
                      {editState.reason === 'worker_pro' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#242038] px-2.5 py-0.5 text-[11px] font-medium text-[#C4B5FD]">
                          <Sparkles className="h-3 w-3" /> Edición ilimitada Pro
                        </span>
                      ) : editState.isFrozen ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2D2118] px-2.5 py-0.5 text-[11px] font-medium text-[#FDBA74]">
                          <Lock className="h-3 w-3" /> Congelado tras 24h
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2.5 py-0.5 text-[11px] font-medium">
                          <Clock className="h-3 w-3" /> Editable por {editState.hoursRemaining}h {editState.minutesRemaining}m
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[13px] mr-text-secondary">
                      Tarifa: <strong className="text-white">${service.priceFromUsd} {PAY_BASIS_LABELS[service.payBasis]}</strong> · {service.city}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Always-Free Availability Toggle */}
                    <button
                      type="button"
                      onClick={() => toggleServiceAvailability(service.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium border ${
                        service.availableToday
                          ? 'mr-badge-verified border-[#34D399]/40'
                          : 'mr-card-nested mr-text-secondary border-[var(--mr-border-strong)]'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          service.availableToday ? 'bg-[#34D399]' : 'bg-[#7A7D86]'
                        }`}
                      />
                      {service.availableToday ? 'Disponible hoy' : 'Ocupado'}
                    </button>

                    {/* Gated Edit Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!editState.canEdit) {
                          openUpgradeModal(
                            'worker_pro',
                            'Edita tarifa y fotos después de 24h',
                            'Tu anuncio sigue vivo y visible (siempre puedes cambiar Disponible/Ocupado gratis). Para editar el precio, texto o subir más fotos Antes/Después, activa Maestro Pro.'
                          );
                          return;
                        }
                        setEditingId(isEditing ? null : service.id);
                        setDraftPrice(String(service.priceFromUsd));
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold ${
                        editState.canEdit ? 'mr-btn-primary' : 'mr-btn-ghost text-[#C4B5FD]'
                      }`}
                    >
                      {editState.canEdit ? <Pencil className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      {editState.canEdit ? 'Editar tarifa' : 'Desbloquear edición'}
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="pt-3 border-t mr-border flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={draftPrice}
                      onChange={(e) => setDraftPrice(e.target.value)}
                      className="w-32 rounded-xl mr-card-nested px-3 py-1.5 text-[13px] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        updateServiceContent(service.id, {
                          priceFromUsd: Math.max(1, Number(draftPrice) || service.priceFromUsd),
                        });
                        setEditingId(null);
                      }}
                      className="mr-btn-primary rounded-full px-4 py-1.5 text-[12.5px] font-semibold"
                    >
                      Guardar cambio
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
