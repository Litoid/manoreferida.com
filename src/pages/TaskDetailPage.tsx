import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CATEGORY_PASTEL_STYLES, formatRelativeSpanish, formatUsdRate } from '../lib/constants';
import { useMarketplace } from '../store/useMarketplaceStore';

export const TaskDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { tasks, savedIds, toggleSaved } = useMarketplace();
  const task = tasks.find((t) => t.slug === slug) ?? tasks[0];
  const isSaved = savedIds.includes(task.id);
  const pastel = CATEGORY_PASTEL_STYLES[task.category];
  const rateText = formatUsdRate(task.budgetMinUsd, task.budgetMaxUsd, task.payBasis);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a tareas
        </button>
        <button
          type="button"
          onClick={() => toggleSaved(task.id)}
          className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium"
        >
          <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
          {isSaved ? 'Guardada' : 'Guardar'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="space-y-3">
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-semibold"
              style={{ backgroundColor: pastel.bg, color: pastel.text }}
            >
              {task.category}
            </span>
            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em] leading-tight">
              {task.title}
            </h1>
            <p className="text-[15px] mr-text-secondary leading-relaxed">{task.summary}</p>

            <div className="flex flex-wrap gap-2 text-[12.5px]">
              <span className="inline-flex items-center gap-1 rounded-full mr-card-nested px-3 py-1">
                <MapPin className="h-3.5 w-3.5 text-[#34D399]" /> {task.city}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full mr-card-nested px-3 py-1">
                <Clock className="h-3.5 w-3.5" /> {task.scheduleText}
              </span>
              {task.source === 'comunidad' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#242138] px-3 py-1 text-[#C4B5FD]">
                  <Users className="h-3.5 w-3.5" /> {task.sourceLabel ?? 'De grupo vecinal'}
                </span>
              )}
              {task.emailConfirmed && (
                <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-3 py-1 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" /> Correo confirmado
                </span>
              )}
            </div>
          </div>

          <section className="mr-card rounded-2xl p-5 space-y-2">
            <h2 className="text-[16px] font-semibold">Sobre el trabajo</h2>
            <p className="text-[14px] mr-text-secondary leading-relaxed">{task.fullDescription}</p>
          </section>

          <section className="mr-card rounded-2xl p-5 space-y-3">
            <h2 className="text-[16px] font-semibold">Requisitos</h2>
            <ul className="space-y-2 text-[14px] mr-text-secondary">
              {task.requirements.map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mr-card rounded-2xl p-5 space-y-3">
            <h2 className="text-[16px] font-semibold">Pasos esperados</h2>
            <ol className="space-y-2.5 text-[14px] mr-text-secondary">
              {task.responsibilities.map((item, idx) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full mr-card-nested text-[11px] font-semibold text-white">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="sticky top-24 mr-card rounded-2xl p-5 space-y-4">
            <div>
              <div className="text-[11.5px] uppercase tracking-wider mr-text-muted">Presupuesto ofrecido</div>
              <div className="mt-1 text-[24px] font-bold tracking-[-0.02em]">{rateText}</div>
            </div>
            <dl className="space-y-2 text-[13px] border-y mr-border py-3">
              <div className="flex justify-between">
                <dt className="mr-text-muted">Urgencia</dt>
                <dd>{task.urgencyText}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="mr-text-muted">Publicado</dt>
                <dd>{formatRelativeSpanish(task.postedAtIso)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="mr-text-muted">Postulantes</dt>
                <dd>{task.applicantsCount} maestros</dd>
              </div>
            </dl>
            <Link
              to="/mensajes"
              className="w-full inline-flex items-center justify-center mr-btn-primary rounded-full py-3 text-[13.5px] font-semibold"
            >
              {task.source === 'comunidad' ? 'Responder al aviso' : 'Postularme ahora'}
            </Link>
            <p className="text-[11.5px] text-center mr-text-muted">
              Trato y pago 100% directo · ManoReferida no cobra comisión
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
