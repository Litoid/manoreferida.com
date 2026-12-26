import React from 'react';
import {
  ArrowRight,
  Bookmark,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CATEGORY_PASTEL_STYLES,
  formatRelativeSpanish,
  formatUsdRate,
} from '../lib/constants';
import { useMarketplace } from '../store/useMarketplaceStore';
import type { ServiceListing, TaskListing } from '../types/marketplace';

interface TaskCardProps {
  task: TaskListing;
}

export const TaskListingCard: React.FC<TaskCardProps> = ({ task }) => {
  const { savedIds, toggleSaved } = useMarketplace();
  const isSaved = savedIds.includes(task.id);
  const pastel = CATEGORY_PASTEL_STYLES[task.category];
  const rateText = formatUsdRate(task.budgetMinUsd, task.budgetMaxUsd, task.payBasis);

  return (
    <article className="mr-card rounded-2xl p-4 sm:p-5 transition-colors hover:border-[#343846]">
      <div className="flex flex-col lg:flex-row gap-4 lg:items-stretch">
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`/tareas/${task.slug}`}
                className="text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] leading-snug hover:underline"
              >
                {task.title}
              </Link>
              <span
                className="hidden sm:inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold"
                style={{ backgroundColor: pastel.bg, color: pastel.text }}
              >
                {pastel.shortLabel}
              </span>
            </div>
            <p className="mt-2 text-[14px] mr-text-secondary line-clamp-2 leading-relaxed">
              {task.summary}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] mr-text-muted">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#232630] text-[10px] font-semibold text-white">
                {task.postedByInitials}
              </span>
              <span>
                Publicado por <strong className="font-medium text-[var(--mr-text-primary)]">{task.postedByName}</strong>
              </span>
              <span>· {formatRelativeSpanish(task.postedAtIso)}</span>
              {task.deadlineText && (
                <span className="text-[#34D399]">· {task.deadlineText}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex sm:hidden items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: pastel.bg, color: pastel.text }}
              >
                {pastel.shortLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full mr-card-nested px-2.5 py-1 text-[11.5px] mr-text-secondary">
                <MapPin className="h-3 w-3" /> {task.neighborhood}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full mr-card-nested px-2.5 py-1 text-[11.5px] mr-text-secondary">
                <Clock className="h-3 w-3" /> {task.scheduleText}
              </span>
              {task.source === 'comunidad' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#242138] px-2.5 py-1 text-[11.5px] text-[#C4B5FD]">
                  <Users className="h-3 w-3" /> {task.sourceLabel ?? 'De grupo vecinal'}
                </span>
              )}
              {task.emailConfirmed && (
                <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2.5 py-1 text-[11px] font-medium">
                  <ShieldCheck className="h-3 w-3" /> Correo confirmado
                </span>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:w-[220px] shrink-0 mr-card-nested rounded-xl p-4 flex flex-row lg:flex-col items-center lg:items-center justify-between lg:justify-center gap-3">
          <div className="text-left lg:text-center">
            <div className="text-[11px] uppercase tracking-wider mr-text-muted">
              Presupuesto
            </div>
            <div className="mt-0.5 text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em]">
              {rateText}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/tareas/${task.slug}`}
              className="mr-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-opacity"
            >
              {task.source === 'comunidad' ? 'Ver aviso' : 'Postularme'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => toggleSaved(task.id)}
              aria-label="Guardar tarea"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                isSaved
                  ? 'border-[#34D399]/50 bg-[#11291F] text-[#34D399]'
                  : 'mr-border-strong bg-transparent mr-text-secondary hover:text-white'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>
        </aside>
      </div>
    </article>
  );
};

interface ServiceCardProps {
  service: ServiceListing;
}

export const ServiceListingCard: React.FC<ServiceCardProps> = ({ service }) => {
  const { savedIds, toggleSaved, workers } = useMarketplace();
  const worker = workers.find((w) => w.id === service.workerId);
  const isSaved = savedIds.includes(service.id);
  const pastel = CATEGORY_PASTEL_STYLES[service.category];
  const rateText = formatUsdRate(service.priceFromUsd, service.priceFromUsd, service.payBasis);

  return (
    <article className="mr-card rounded-2xl p-4 sm:p-5 transition-colors hover:border-[#343846]">
      <div className="flex flex-col lg:flex-row gap-4 lg:items-stretch">
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`/servicios/${service.slug}`}
                className="text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] leading-snug hover:underline"
              >
                {service.title}
              </Link>
              <span
                className="hidden sm:inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold"
                style={{ backgroundColor: pastel.bg, color: pastel.text }}
              >
                {pastel.shortLabel}
              </span>
            </div>
            <p className="mt-2 text-[14px] mr-text-secondary line-clamp-2 leading-relaxed">
              {service.summary}
            </p>
          </div>

          <div className="space-y-2.5">
            {worker && (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] mr-text-muted">
                <Link
                  to={`/u/${worker.username}`}
                  className="inline-flex items-center gap-2 hover:underline"
                >
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                    style={{ backgroundColor: worker.avatarAccent }}
                  >
                    {worker.initials}
                  </span>
                  <strong className="font-medium text-[var(--mr-text-primary)]">
                    {worker.fullName}
                  </strong>
                </Link>
                <span>· {worker.referralsCount} familias lo recomiendan</span>
                {service.availableToday ? (
                  <span className="inline-flex items-center gap-1 text-[#34D399]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" /> Disponible hoy
                  </span>
                ) : (
                  <span className="mr-text-muted">· Agenda llena hoy</span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex sm:hidden items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: pastel.bg, color: pastel.text }}
              >
                {pastel.shortLabel}
              </span>
              {worker?.idVerified && worker.selfieVideoVerified && (
                <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2.5 py-1 text-[11px] font-medium">
                  <ShieldCheck className="h-3 w-3" /> ID + Selfie
                </span>
              )}
              {service.isPro && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#242038] px-2.5 py-1 text-[11px] font-medium text-[#C4B5FD]">
                  <Sparkles className="h-3 w-3" /> Maestro Pro
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full mr-card-nested px-2.5 py-1 text-[11.5px] mr-text-secondary">
                <MapPin className="h-3 w-3" /> {service.neighborhood}
              </span>
              {service.skillTags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full mr-card-nested px-2.5 py-1 text-[11.5px] mr-text-secondary"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:w-[220px] shrink-0 mr-card-nested rounded-xl p-4 flex flex-row lg:flex-col items-center lg:items-center justify-between lg:justify-center gap-3">
          <div className="text-left lg:text-center">
            <div className="text-[11px] uppercase tracking-wider mr-text-muted">Desde</div>
            <div className="mt-0.5 text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em]">
              {rateText}
            </div>
            <div className="mt-0.5 text-[11.5px] mr-text-muted">{service.deliveryText}</div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/servicios/${service.slug}`}
              className="mr-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-opacity"
            >
              Hablemos
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => toggleSaved(service.id)}
              aria-label="Guardar servicio"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                isSaved
                  ? 'border-[#34D399]/50 bg-[#11291F] text-[#34D399]'
                  : 'mr-border-strong bg-transparent mr-text-secondary hover:text-white'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>
        </aside>
      </div>
    </article>
  );
};
