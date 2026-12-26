import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Rocket,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { NativeSearchAdCard } from '../components/NativeSearchAdCard';
import { ServiceListingCard, TaskListingCard } from '../components/ListingCard';
import { formatTodaySpanishHeader } from '../lib/constants';
import { matchSearchIntentAds } from '../lib/monetization';
import { useMarketplace } from '../store/useMarketplaceStore';

export const DashboardPage: React.FC = () => {
  const {
    accountMode,
    planTier,
    selectedCity,
    workers,
    tasks,
    services,
    searchHistory,
    setVerifyModalOpen,
  } = useMarketplace();
  const [feedTab, setFeedTab] = useState<'services' | 'tasks'>(
    accountMode === 'hiring' ? 'services' : 'tasks'
  );
  const [showAllSteps, setShowAllSteps] = useState(false);

  const matchedAds = useMemo(
    () =>
      matchSearchIntentAds(
        searchHistory.map((h) => h.query),
        '',
        selectedCity,
        workers,
        planTier,
        1
      ),
    [searchHistory, selectedCity, workers, planTier]
  );

  const checklistItems =
    accountMode === 'hiring'
      ? [
          {
            title: 'Encuentra tu maestro o niñera de confianza',
            desc: 'Explora perfiles con video de 20s, Antes/Después y referencias reales de vecinos.',
            cta: 'Explorar servicios',
            to: '/explorar?tab=services',
          },
          {
            title: 'Publica lo que necesitas resolver en casa',
            desc: 'Pon tu presupuesto en USD y recibe postulaciones directas sin intermediarios.',
            cta: 'Publicar tarea',
            to: '/publicar?mode=task',
          },
        ]
      : [
          {
            title: 'Postula a una tarea cerca de tu zona',
            desc: 'Familias en tu barrio buscan pintores, albañiles, niñeras y limpieza.',
            cta: 'Ver tareas',
            to: '/explorar?tab=tasks',
          },
          {
            title: 'Publica tu oficio en 2 minutos',
            desc: 'Gratis por 24h de edición; luego puedes alternar Disponible/Ocupado siempre.',
            cta: 'Publicar servicio',
            to: '/publicar?mode=service',
          },
        ];

  const visibleSteps = showAllSteps ? checklistItems : checklistItems.slice(0, 1);

  return (
    <div className="space-y-8">
      {/* Top Hero Header Strip */}
      <section className="text-center pt-2 sm:pt-4">
        <div className="flex items-center justify-between mb-6">
          <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#10B981] text-[14px] font-bold text-white flex items-center justify-center ring-2 ring-[#34D399]/60 ring-offset-2 ring-offset-[var(--mr-canvas)]">
            EM
          </div>
          {accountMode === 'working' ? (
            <button
              type="button"
              onClick={() => setVerifyModalOpen(true)}
              className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
              Verificar mi identidad
            </button>
          ) : (
            <Link
              to="/maestros"
              className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#34D399]" />
              Mis Favoritos
            </Link>
          )}
        </div>

        <div className="inline-flex items-center gap-1.5 text-[12.5px] mr-text-secondary">
          <Sun className="h-3.5 w-3.5" />
          <span>{formatTodaySpanishHeader()}</span>
        </div>

        <h1 className="mt-3 text-[34px] sm:text-[46px] font-bold tracking-[-0.035em] leading-[1.08]">
          <span className="block">Buenos días, Eduardo.</span>
          <span className="block mr-text-muted">Todo al día en {selectedCity.split('·')[0].trim()}.</span>
        </h1>
      </section>

      {/* Expandable Action Cards */}
      <section className="mx-auto max-w-3xl space-y-3">
        {visibleSteps.map((step) => (
          <div
            key={step.title}
            className="mr-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <span className="h-10 w-10 shrink-0 rounded-full bg-[#1C233F] text-[#93A8FF] flex items-center justify-center">
                <Rocket className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[15px] font-semibold">{step.title}</h2>
                  <span className="rounded-full mr-card-nested px-2 py-0.5 text-[10.5px] mr-text-secondary">
                    Siguiente paso
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] mr-text-secondary">{step.desc}</p>
              </div>
            </div>
            <Link
              to={step.to}
              className="mr-btn-primary inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold shrink-0"
            >
              {step.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}

        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowAllSteps((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full mr-card-nested px-3.5 py-1 text-[12px] mr-text-secondary hover:text-white"
          >
            {showAllSteps ? 'Mostrar menos' : `Ver los ${checklistItems.length} pasos`}
            {showAllSteps ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </section>

      {/* First-Party Search-Intent Native Ad */}
      {matchedAds.length > 0 && (
        <section className="mx-auto max-w-4xl">
          <NativeSearchAdCard ad={matchedAds[0]} />
        </section>
      )}

      {/* "Para ti" Feed with Segmented Pill Toggle */}
      <section className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Para ti</h2>

          <div
            role="tablist"
            className="inline-flex items-center rounded-full mr-card p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={feedTab === 'tasks'}
              onClick={() => setFeedTab('tasks')}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                feedTab === 'tasks' ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
              }`}
            >
              Tareas <span className="ml-1 opacity-70">{tasks.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={feedTab === 'services'}
              onClick={() => setFeedTab('services')}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                feedTab === 'services' ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
              }`}
            >
              Servicios <span className="ml-1 opacity-70">{services.length}</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {feedTab === 'services'
            ? services.slice(0, 4).map((service) => (
                <ServiceListingCard key={service.id} service={service} />
              ))
            : tasks.slice(0, 4).map((task) => <TaskListingCard key={task.id} task={task} />)}
        </div>

        <div className="text-center pt-2">
          <Link
            to={`/explorar?tab=${feedTab}`}
            className="mr-btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium"
          >
            {feedTab === 'services'
              ? `Explorar todos los servicios (${services.length})`
              : `Explorar todas las tareas (${tasks.length})`}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
