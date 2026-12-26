import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Lock,
  MapPin,
  MessageCircle,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BeforeAfterCard } from '../components/BeforeAfterCard';
import { PAY_BASIS_LABELS } from '../lib/constants';
import { canAccessDirectWhatsApp } from '../lib/monetization';
import { useMarketplace } from '../store/useMarketplaceStore';

export const WorkerProfilePage: React.FC = () => {
  const { username } = useParams();
  const {
    workers,
    services,
    favoriteWorkerIds,
    toggleFavoriteWorker,
    privateNotesByWorker,
    setPrivateNote,
    planTier,
    consumeProfileView,
    openUpgradeModal,
    quota,
  } = useMarketplace();

  const worker = workers.find((w) => w.username === username) ?? workers[0];
  const workerServices = services.filter((s) => s.workerId === worker.id);

  const [activeTab, setActiveTab] = useState<'profile' | 'services' | 'referrals'>('profile');
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [quotaBlockedReason, setQuotaBlockedReason] = useState<'daily_limit' | 'weekly_limit' | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    const res = consumeProfileView(worker.id);
    setQuotaBlockedReason(res.allowed ? null : res.reason ?? 'daily_limit');
    setVideoPlaying(false);
  }, [worker.id]);

  const isFav = favoriteWorkerIds.includes(worker.id);
  const hasWhatsApp = canAccessDirectWhatsApp(planTier);

  const handleWhatsAppClick = () => {
    if (!hasWhatsApp) {
      openUpgradeModal(
        'family_pass',
        'Desbloquea WhatsApp directo',
        'Para proteger la plataforma y conectar directo sin comisiones, el botón de WhatsApp se activa con Pase Familiar ($7/mes).'
      );
      return;
    }
    const text = encodeURIComponent(
      `Hola ${worker.fullName}, te encontré en ManoReferida (${worker.neighborhood}). Quisiera cotizar un trabajo.`
    );
    window.open(`https://wa.me/${worker.whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  if (quotaBlockedReason) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center mr-card rounded-3xl p-8">
        <div className="mx-auto h-12 w-12 rounded-full bg-[#242038] text-[#C4B5FD] flex items-center justify-center">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-[22px] font-bold">
          {quotaBlockedReason === 'daily_limit'
            ? `Alcanzaste tus ${quota.dailyLimit} vistas de hoy`
            : `Alcanzaste tus ${quota.weeklyLimit} vistas de la semana`}
        </h1>
        <p className="mt-2 text-[14px] mr-text-secondary">
          El feed de tarjetas siempre es gratis. Para abrir perfiles completos, videos de presentación y WhatsApp directo sin límites, activa Pase Familiar.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link to="/explorar" className="mr-btn-ghost rounded-full px-5 py-2.5 text-[13px] font-medium">
            Volver a explorar
          </Link>
          <button
            type="button"
            onClick={() =>
              openUpgradeModal(
                'family_pass',
                'Desbloquea vistas ilimitadas y WhatsApp',
                'Con Pase Familiar consultas todos los perfiles, videos de 20s y fotos Antes/Después sin anuncios.'
              )
            }
            className="mr-btn-primary rounded-full px-5 py-2.5 text-[13px] font-semibold"
          >
            Activar Pase Familiar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Centered THM-style Profile Hero */}
      <section className="text-center max-w-3xl mx-auto pt-2">
        <div
          className="mx-auto h-24 w-24 sm:h-28 sm:w-28 rounded-full flex items-center justify-center text-[30px] font-bold text-white ring-4 ring-[var(--mr-border)]"
          style={{ backgroundColor: worker.avatarAccent }}
        >
          {worker.initials}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em]">
            {worker.fullName}
          </h1>
          {worker.availableToday && (
            <span className="inline-flex items-center gap-1.5 rounded-full mr-badge-verified px-3 py-1 text-[12px] font-medium">
              <span className="h-2 w-2 rounded-full bg-[#34D399]" /> Disponible hoy
            </span>
          )}
        </div>

        <p className="mt-1.5 text-[15px] mr-text-secondary">{worker.headline}</p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[12.5px] mr-text-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {worker.city}
          </span>
          <span>· Miembro desde {worker.memberSinceYear}</span>
          <span>· {worker.referralsCount} familias lo recomiendan</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {worker.idVerified && worker.selfieVideoVerified && (
            <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2.5 py-1 text-[11.5px] font-medium">
              <ShieldCheck className="h-3.5 w-3.5" /> Identidad verificada (ID + Selfie)
            </span>
          )}
          {worker.isPro && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#242038] px-2.5 py-1 text-[11.5px] font-medium text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" /> Maestro Pro
            </span>
          )}
          {worker.skillTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full mr-card-nested px-2.5 py-1 text-[11.5px] mr-text-secondary"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* Tabs + Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b mr-border pb-4">
        <div className="inline-flex rounded-full mr-card p-1 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium ${
              activeTab === 'profile' ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
            }`}
          >
            Perfil
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('services')}
            className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium ${
              activeTab === 'services' ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
            }`}
          >
            Servicios ({workerServices.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('referrals')}
            className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium ${
              activeTab === 'referrals' ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
            }`}
          >
            Referencias ({worker.referralsCount})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavoriteWorker(worker.id)}
            className={`mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium ${
              isFav ? 'text-[#34D399]' : ''
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
            {isFav ? 'En favoritos' : 'Guardar'}
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              setCopiedShare(true);
              setTimeout(() => setCopiedShare(false), 1800);
            }}
            className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium"
          >
            <Share2 className="h-3.5 w-3.5" />
            {copiedShare ? 'Copiado' : 'Compartir'}
          </button>
          <button
            type="button"
            onClick={handleWhatsAppClick}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold ${
              hasWhatsApp
                ? 'bg-[#25D366] text-[#052E16]'
                : 'mr-btn-ghost border-[#34D399]/40 text-[#34D399]'
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {hasWhatsApp ? 'WhatsApp directo' : 'WhatsApp (Pase Familiar)'}
          </button>
          <Link
            to="/mensajes"
            className="mr-btn-primary rounded-full px-4 py-2 text-[12.5px] font-semibold"
          >
            Escribir por chat
          </Link>
        </div>
      </div>

      {/* Main 2-Column Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'profile' && (
            <>
              {/* 20-30s Video Presentation Card */}
              <div className="mr-card rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-[16px] font-semibold">Video presentación ({worker.introVideoDurationSec}s)</h2>
                  <span className="text-[11.5px] mr-text-muted">Grabado sin guion</span>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-[#191E32] to-[#11241E] border border-[#2C354C] p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setVideoPlaying((v) => !v)}
                    className="h-14 w-14 shrink-0 rounded-full bg-white text-black flex items-center justify-center shadow-lg"
                    aria-label="Reproducir presentación"
                  >
                    <Play className="h-5 w-5 ml-0.5" fill="currentColor" />
                  </button>
                  <div className="space-y-1">
                    <p className="text-[14px] text-white leading-relaxed">
                      {worker.introVideoSummary}
                    </p>
                    <p className="text-[12px] text-[#34D399]">
                      {videoPlaying
                        ? 'Reproduciendo vista previa (audio/video R2 se conecta en Milestone 2)'
                        : 'Toca reproducir para escuchar cómo trabaja antes de invitarlo a tu casa.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Before / After Portfolio Grid */}
              <div className="mr-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-semibold">
                    Portafolio Antes y Después ({worker.beforeAfterPairs.length})
                  </h2>
                  <span className="text-[12px] mr-text-muted">Alterna cada tarjeta</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {worker.beforeAfterPairs.map((pair) => (
                    <BeforeAfterCard key={pair.id} pair={pair} />
                  ))}
                </div>
              </div>

              {/* About */}
              <div className="mr-card rounded-2xl p-5">
                <h2 className="text-[16px] font-semibold mb-2">Sobre {worker.fullName.split(' ')[0]}</h2>
                <p className="text-[14px] mr-text-secondary leading-relaxed">{worker.bio}</p>
              </div>
            </>
          )}

          {activeTab === 'services' && (
            <div className="space-y-3">
              {workerServices.map((s) => (
                <Link
                  key={s.id}
                  to={`/servicios/${s.slug}`}
                  className="block mr-card rounded-2xl p-5 hover:border-[#343846] transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[16px] font-semibold">{s.title}</h3>
                    <span className="text-[15px] font-semibold shrink-0">
                      ${s.priceFromUsd} {PAY_BASIS_LABELS[s.payBasis]}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] mr-text-secondary">{s.summary}</p>
                </Link>
              ))}
            </div>
          )}

          {activeTab === 'referrals' && (
            <div className="space-y-3">
              {worker.referrals.map((ref) => (
                <div key={ref.id} className="mr-card rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[14.5px]">{ref.familyName}</span>
                      {ref.verifiedHire && (
                        <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2 py-0.5 text-[10.5px] font-medium">
                          <CheckCircle2 className="h-3 w-3" /> Contratación verificada
                        </span>
                      )}
                    </div>
                    <span className="text-[12px] mr-text-muted">
                      {ref.neighborhood} · hace {ref.monthsAgo} mes(es)
                    </span>
                  </div>
                  <p className="text-[14px] mr-text-secondary">{ref.comment}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ref.tags.map((t) => (
                      <span key={t} className="rounded-full mr-card-nested px-2.5 py-0.5 text-[11px] mr-text-secondary">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: At a Glance + Private Household Notes */}
        <aside className="space-y-4">
          <div className="mr-card rounded-2xl p-5 space-y-3">
            <h3 className="text-[14px] font-semibold">Resumen rápido</h3>
            <dl className="space-y-2 text-[13px]">
              <div className="flex justify-between">
                <dt className="mr-text-muted">Tarifa base</dt>
                <dd className="font-semibold">
                  ${worker.baseRateUsd} {PAY_BASIS_LABELS[worker.baseRateBasis]}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="mr-text-muted">Experiencia</dt>
                <dd>{worker.yearsExperience} años</dd>
              </div>
              <div className="flex justify-between">
                <dt className="mr-text-muted">Trabajos hechos</dt>
                <dd>{worker.completedJobs}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="mr-text-muted">Respuesta</dt>
                <dd className="text-[#34D399]">{worker.responseTimeText}</dd>
              </div>
            </dl>
          </div>

          {/* THM-inspired Private Notes (Family blackbook) */}
          <div className="mr-card rounded-2xl p-5 space-y-2">
            <h3 className="text-[14px] font-semibold">Notas privadas de tu hogar</h3>
            <p className="text-[12px] mr-text-muted">
              Solo tú puedes ver esto. Ideal para anotar precios acordados o llaves.
            </p>
            <textarea
              rows={4}
              value={privateNotesByWorker[worker.id] ?? ''}
              onChange={(e) => setPrivateNote(worker.id, e.target.value)}
              placeholder={`Notas sobre ${worker.fullName}...`}
              className="w-full rounded-xl mr-card-nested p-3 text-[13px] outline-none focus:border-[#34D399]/50"
            />
          </div>
        </aside>
      </div>
    </div>
  );
};
