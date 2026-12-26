import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  Lock,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BeforeAfterCard } from '../components/BeforeAfterCard';
import { CATEGORY_PASTEL_STYLES, PAY_BASIS_LABELS } from '../lib/constants';
import { canAccessDirectWhatsApp, canEditWorkerListing } from '../lib/monetization';
import { useMarketplace } from '../store/useMarketplaceStore';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { services, workers, savedIds, toggleSaved, planTier, openUpgradeModal } = useMarketplace();
  const service = services.find((s) => s.slug === slug) ?? services[0];
  const worker = workers.find((w) => w.id === service.workerId) ?? workers[0];
  const isSaved = savedIds.includes(service.id);
  const pastel = CATEGORY_PASTEL_STYLES[service.category];
  const hasWhatsApp = canAccessDirectWhatsApp(planTier);
  const editStatus = canEditWorkerListing(service.createdAtIso, new Date().toISOString(), planTier);

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleWhatsApp = () => {
    if (!hasWhatsApp) {
      openUpgradeModal(
        'family_pass',
        'Desbloquea WhatsApp directo',
        'Activa Pase Familiar ($7/mes) para escribir directo al WhatsApp del trabajador, quitar anuncios y ver perfiles ilimitados.'
      );
      return;
    }
    window.open(
      `https://wa.me/${worker.whatsappNumber}?text=${encodeURIComponent(
        `Hola ${worker.fullName}, vi tu servicio "${service.title}" en ManoReferida.`
      )}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a servicios
        </button>
        <button
          type="button"
          onClick={() => toggleSaved(service.id)}
          className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
        >
          <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
          {isSaved ? 'Guardado' : 'Guardar'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-3">
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-semibold"
              style={{ backgroundColor: pastel.bg, color: pastel.text }}
            >
              {service.category}
            </span>
            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em] leading-tight">
              {service.title}
            </h1>
            <Link to={`/u/${worker.username}`} className="inline-flex items-center gap-2.5 text-[14px] hover:underline">
              <span
                className="h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                style={{ backgroundColor: worker.avatarAccent }}
              >
                {worker.initials}
              </span>
              <strong>{worker.fullName}</strong>
              <span className="inline-flex items-center gap-1 text-[#34D399] text-[12.5px]">
                <ShieldCheck className="h-3.5 w-3.5" /> ID + Selfie verificada
              </span>
            </Link>
            <p className="text-[15px] mr-text-secondary leading-relaxed">{service.overview}</p>
          </div>

          {service.beforeAfterPairs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[17px] font-semibold">Evidencia Antes y Después</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {service.beforeAfterPairs.map((pair) => (
                  <BeforeAfterCard key={pair.id} pair={pair} />
                ))}
              </div>
            </section>
          )}

          <section className="mr-card rounded-2xl p-5 space-y-3">
            <h2 className="text-[16px] font-semibold">¿Qué incluye?</h2>
            <ul className="space-y-2 text-[14px] mr-text-secondary list-disc list-inside">
              {service.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>

          <section className="mr-card rounded-2xl p-5 space-y-3">
            <h2 className="text-[16px] font-semibold">Cómo trabajamos</h2>
            <ol className="space-y-2.5 text-[14px] mr-text-secondary">
              {service.howItWorks.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full mr-card-nested text-[11px] font-semibold text-white">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {service.faqs.length > 0 && (
            <section className="mr-card rounded-2xl p-5 space-y-2">
              <h2 className="text-[16px] font-semibold mb-2">Preguntas frecuentes</h2>
              {service.faqs.map((faq, idx) => (
                <div key={faq.q} className="border-b mr-border last:border-b-0 py-2">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between text-left text-[14px] font-medium"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="mt-2 text-[13.5px] mr-text-secondary">{faq.a}</p>
                  )}
                </div>
              ))}
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <div className="sticky top-24 mr-card rounded-2xl p-5 space-y-4">
            <div>
              <div className="text-[11.5px] uppercase tracking-wider mr-text-muted">Desde</div>
              <div className="mt-1 text-[26px] font-bold tracking-[-0.02em]">
                ${service.priceFromUsd}
                <span className="text-[14px] font-normal mr-text-muted">
                  {' '}
                  {PAY_BASIS_LABELS[service.payBasis]}
                </span>
              </div>
              <div className="mt-1 text-[12.5px] text-[#34D399]">{service.deliveryText}</div>
            </div>

            <div className="space-y-2">
              <Link
                to="/mensajes"
                className="w-full inline-flex items-center justify-center mr-btn-primary rounded-full py-3 text-[13.5px] font-semibold"
              >
                Hablemos por chat
              </Link>
              <button
                type="button"
                onClick={handleWhatsApp}
                className={`w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-semibold ${
                  hasWhatsApp
                    ? 'bg-[#25D366] text-[#052E16]'
                    : 'mr-btn-ghost text-[#34D399]'
                }`}
              >
                <MessageCircle className="h-4 w-4" />
                {hasWhatsApp ? 'WhatsApp directo' : 'Desbloquear WhatsApp'}
              </button>
            </div>

            <div className="pt-3 border-t mr-border text-[11.5px] mr-text-muted flex items-start gap-2">
              <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>
                {editStatus.isFrozen
                  ? 'Tarifa y texto congelados tras 24h (protección anti-cambios).'
                  : `Publicación dentro de ventana editable (${editStatus.hoursRemaining}h restantes).`}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
