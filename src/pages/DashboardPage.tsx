import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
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
import { ShapeMorphLoader } from '../components/ShapeMorphLoader';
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
    deals,
    favoriteWorkerIds,
    searchHistory,
    userVerifiedAsWorker,
    isHydratingD1,
    setVerifyModalOpen,
  } = useMarketplace();
  const [feedTab, setFeedTab] = useState<'services' | 'tasks'>(
    accountMode === 'hiring' ? 'services' : 'tasks'
  );
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [manualDoneIds, setManualDoneIds] = useState<string[]>([]);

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

  const checklistItems = useMemo(() => {
    if (accountMode === 'hiring') {
      return [
        {
          id: 'hiring-explore',
          title: 'Encuentra tu maestro o niñera de confianza',
          desc: 'Explora perfiles con video de 20s, Antes/Después y referencias reales de vecinos.',
          cta: 'Explorar servicios',
          to: '/explorar?tab=services',
          completed: favoriteWorkerIds.length > 0 || manualDoneIds.includes('hiring-explore'),
        },
        {
          id: 'hiring-publish',
          title: 'Publica lo que necesitas resolver en casa',
          desc: 'Pon tu presupuesto en USD y recibe postulaciones directas sin intermediarios.',
          cta: 'Publicar tarea',
          to: '/publicar?mode=task',
          completed:
            tasks.some((t) => t.postedByName === 'Eduardo Maldonado') ||
            manualDoneIds.includes('hiring-publish'),
        },
      ];
    }
    return [
      {
        id: 'working-apply',
        title: 'Postula a una tarea cerca de tu zona',
        desc: 'Familias en tu barrio buscan pintores, albañiles, niñeras y limpieza.',
        cta: 'Ver tareas',
        to: '/explorar?tab=tasks',
        completed:
          deals.some((d) => d.status === 'applied' || d.status === 'hired') ||
          manualDoneIds.includes('working-apply'),
      },
      {
        id: 'working-publish',
        title: 'Publica tu oficio en 2 minutos',
        desc: 'Gratis por 24h de edición; luego puedes alternar Disponible/Ocupado siempre.',
        cta: 'Publicar servicio',
        to: '/publicar?mode=service',
        completed: userVerifiedAsWorker || manualDoneIds.includes('working-publish'),
      },
    ];
  }, [accountMode, favoriteWorkerIds.length, tasks, deals, userVerifiedAsWorker, manualDoneIds]);

  const completedCount = checklistItems.filter((item) => item.completed).length;
  const progressPercent = Math.round((completedCount / checklistItems.length) * 100);
  const nextPendingStep = checklistItems.find((item) => !item.completed) ?? checklistItems[0];
  const visibleSteps = showAllSteps ? checklistItems : [nextPendingStep];

  const markStepVisited = (id: string) => {
    setManualDoneIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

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
              className="mr-btn-ghost min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
              Verificar mi identidad
            </button>
          ) : (
            <Link
              to="/maestros"
              className="mr-btn-ghost min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium"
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

      {/* M3 Habit-Loop 2-Step Onboarding Card (Motivation -> Cue -> Ease -> Reward) */}
      <section className="mx-auto max-w-3xl">
        <div className="mr-card rounded-[28px] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold">
                Tu ruta rápida · {completedCount} de {checklistItems.length} completados
              </span>
              {completedCount === checklistItems.length && (
                <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2.5 py-0.5 text-[11px] font-semibold">
                  <CheckCircle2 className="h-3 w-3" /> ¡Todo listo!
                </span>
              )}
            </div>
            <span className="text-[12px] font-semibold text-[#34D399]">{progressPercent}%</span>
          </div>

          <div
            role="progressbar"
            aria-label="Progreso de primeros pasos"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            className="h-2 w-full rounded-full bg-[var(--mr-surface-elevated)] overflow-hidden"
          >
            <div
              className="mr-spring-width h-full rounded-full bg-gradient-to-r from-[#34D399] to-[#60A5FA]"
              style={{ width: `${Math.max(10, progressPercent)}%` }}
            />
          </div>

          <div className="space-y-2.5">
            {visibleSteps.map((step) => (
              <div
                key={step.id}
                className="mr-card-nested rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center ${
                      step.completed
                        ? 'bg-[#11291F] text-[#34D399]'
                        : 'bg-[#1C233F] text-[#93A8FF]'
                    }`}
                  >
                    {step.completed ? (
                      <CheckCircle2 className="h-4.5 w-4.5" />
                    ) : (
                      <Rocket className="h-4.5 w-4.5" />
                    )}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[15px] font-semibold">{step.title}</h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                          step.completed
                            ? 'mr-badge-verified'
                            : 'bg-[var(--mr-surface)] mr-text-secondary border mr-border'
                        }`}
                      >
                        {step.completed ? 'Completado' : 'Siguiente paso'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] mr-text-secondary">{step.desc}</p>
                  </div>
                </div>
                <Link
                  to={step.to}
                  onClick={() => markStepVisited(step.id)}
                  className={`${
                    step.completed ? 'mr-btn-ghost' : 'mr-btn-primary'
                  } min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold shrink-0`}
                >
                  {step.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center pt-0.5">
            <button
              type="button"
              onClick={() => setShowAllSteps((v) => !v)}
              className="mr-press inline-flex items-center gap-1 rounded-full mr-card-nested min-h-[36px] px-4 py-1 text-[12px] mr-text-secondary hover:text-white"
            >
              {showAllSteps ? 'Mostrar menos' : `Ver los ${checklistItems.length} pasos`}
              {showAllSteps ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </section>

      {/* First-Party Search-Intent Native Ad */}
      {matchedAds.length > 0 && (
        <section className="mx-auto max-w-4xl">
          <NativeSearchAdCard ad={matchedAds[0]} />
        </section>
      )}

      {/* "Para ti" Feed with Sliding M3 Spatial-Spring Segmented Toggle */}
      <section className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Para ti</h2>

          <div
            role="tablist"
            aria-label="Alternar entre tareas y servicios"
            className="relative grid grid-cols-2 items-center rounded-full mr-card p-1 min-w-[244px]"
          >
            <span
              aria-hidden="true"
              className="mr-spring-slide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[var(--mr-surface-elevated)] border border-[var(--mr-border-strong)] shadow-sm"
              style={{
                transform: feedTab === 'services' ? 'translateX(100%)' : 'translateX(0%)',
              }}
            />
            <button
              type="button"
              role="tab"
              aria-selected={feedTab === 'tasks'}
              onClick={() => setFeedTab('tasks')}
              className={`relative z-10 min-h-[40px] rounded-full px-3.5 py-1.5 text-[12.5px] mr-press ${
                feedTab === 'tasks'
                  ? 'text-[var(--mr-text-primary)] font-semibold'
                  : 'mr-text-muted font-medium hover:text-[var(--mr-text-primary)]'
              }`}
            >
              Tareas <span className="ml-1 opacity-70">{tasks.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={feedTab === 'services'}
              onClick={() => setFeedTab('services')}
              className={`relative z-10 min-h-[40px] rounded-full px-3.5 py-1.5 text-[12.5px] mr-press ${
                feedTab === 'services'
                  ? 'text-[var(--mr-text-primary)] font-semibold'
                  : 'mr-text-muted font-medium hover:text-[var(--mr-text-primary)]'
              }`}
            >
              Servicios <span className="ml-1 opacity-70">{services.length}</span>
            </button>
          </div>
        </div>

        <ShapeMorphLoader active={isHydratingD1} label="Sincronizando publicaciones..." />

        <div key={feedTab} className="space-y-3">
          {feedTab === 'services'
            ? services.slice(0, 4).map((service, idx) => (
                <div
                  key={service.id}
                  className="mr-stagger-card"
                  style={{ '--mr-stagger-index': idx } as React.CSSProperties}
                >
                  <ServiceListingCard service={service} />
                </div>
              ))
            : tasks.slice(0, 4).map((task, idx) => (
                <div
                  key={task.id}
                  className="mr-stagger-card"
                  style={{ '--mr-stagger-index': idx } as React.CSSProperties}
                >
                  <TaskListingCard task={task} />
                </div>
              ))}
        </div>

        <div className="text-center pt-2">
          <Link
            to={`/explorar?tab=${feedTab}`}
            className="mr-btn-ghost min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium"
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
