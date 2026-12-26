import React, { useMemo, useState } from 'react';
import { Bookmark, MapPin, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BeforeAfterCard } from '../components/BeforeAfterCard';
import { PAY_BASIS_LABELS } from '../lib/constants';
import { useMarketplace } from '../store/useMarketplaceStore';

export const WorkersDirectoryPage: React.FC = () => {
  const { workers, favoriteWorkerIds, toggleFavoriteWorker } = useMarketplace();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'all' | 'favorites'>('all');
  const [availableOnly, setAvailableOnly] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workers.filter((w) => {
      if (tab === 'favorites' && !favoriteWorkerIds.includes(w.id)) return false;
      if (availableOnly && !w.availableToday) return false;
      if (
        q &&
        !`${w.fullName} ${w.headline} ${w.primaryCategory} ${w.skillTags.join(' ')} ${w.city}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [workers, favoriteWorkerIds, tab, availableOnly, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em]">
            Directorio de Maestros y Niñeras
          </h1>
          <p className="mt-1 text-[14.5px] mr-text-secondary">
            Guarda tu agenda personal de personas de confianza para no volver a buscar cada vez.
          </p>
        </div>

        <div className="relative grid grid-cols-2 rounded-full mr-card p-1 self-start min-w-[290px]">
          <span
            aria-hidden="true"
            className="mr-spring-slide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[var(--mr-surface-elevated)] border border-[var(--mr-border-strong)] shadow-sm"
            style={{
              transform: tab === 'favorites' ? 'translateX(100%)' : 'translateX(0%)',
            }}
          />
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`relative z-10 min-h-[40px] rounded-full px-4 py-1.5 text-[12.5px] mr-press ${
              tab === 'all' ? 'text-[var(--mr-text-primary)] font-semibold' : 'mr-text-muted font-medium'
            }`}
          >
            Todos ({workers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`relative z-10 min-h-[40px] inline-flex items-center justify-center gap-1 rounded-full px-4 py-1.5 text-[12.5px] mr-press ${
              tab === 'favorites' ? 'text-[var(--mr-text-primary)] font-semibold' : 'mr-text-muted font-medium'
            }`}
          >
            <Star className="h-3.5 w-3.5 text-[#34D399]" />
            Favoritos ({favoriteWorkerIds.length})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mr-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre, oficio o habilidad (ej. pedagogía, humedad, cocina)..."
          className="flex-1 rounded-xl mr-card-nested px-3.5 py-2.5 text-[13.5px] outline-none"
        />
        <label className="inline-flex items-center gap-2 text-[13px] px-2 cursor-pointer whitespace-nowrap min-h-[44px]">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="accent-[#34D399]"
          />
          Disponible hoy
        </label>
      </div>

      {/* List with Staggered Entrances & Interactive Antes / Después Slider */}
      <div key={tab} className="space-y-4">
        {list.map((worker, idx) => {
          const isFav = favoriteWorkerIds.includes(worker.id);
          const featuredPair = worker.beforeAfterPairs[0];
          return (
            <article
              key={worker.id}
              className="mr-stagger-card mr-card rounded-[28px] p-4 sm:p-5 space-y-4"
              style={{ '--mr-stagger-index': idx } as React.CSSProperties}
            >
              <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className="h-14 w-14 shrink-0 rounded-full flex items-center justify-center text-[16px] font-bold text-white"
                    style={{ backgroundColor: worker.avatarAccent }}
                  >
                    {worker.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/u/${worker.username}`}
                        className="text-[17px] font-semibold hover:underline"
                      >
                        {worker.fullName}
                      </Link>
                      {worker.availableToday && (
                        <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2.5 py-0.5 text-[11px] font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" /> Disponible hoy
                        </span>
                      )}
                      {worker.isPro && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#242038] px-2 py-0.5 text-[10.5px] font-medium text-[#C4B5FD]">
                          <Sparkles className="h-3 w-3" /> Maestro Pro
                        </span>
                      )}
                    </div>
                    <p className="text-[13.5px] mr-text-secondary mt-0.5">{worker.headline}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] mr-text-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {worker.city}
                      </span>
                      <span>· {worker.referralsCount} familias recomiendan</span>
                      <span>
                        · Desde ${worker.baseRateUsd} {PAY_BASIS_LABELS[worker.baseRateBasis]}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2.5 py-0.5 text-[11px] font-medium">
                        <ShieldCheck className="h-3 w-3" /> ID + Video Selfie
                      </span>
                      {worker.skillTags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full mr-card-nested px-2.5 py-0.5 text-[11px] mr-text-secondary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleFavoriteWorker(worker.id)}
                    aria-label="Guardar en favoritos"
                    className={`mr-press h-11 w-11 rounded-full border flex items-center justify-center ${
                      isFav
                        ? 'border-[#34D399]/50 bg-[#11291F] text-[#34D399]'
                        : 'mr-border-strong mr-text-secondary hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                  <Link
                    to={`/mensajes`}
                    className="mr-btn-primary min-h-[44px] inline-flex items-center rounded-full px-4 py-2 text-[12.5px] font-semibold"
                  >
                    Invitar a tarea
                  </Link>
                  <Link
                    to={`/u/${worker.username}`}
                    className="mr-btn-ghost min-h-[44px] inline-flex items-center rounded-full px-4 py-2 text-[12.5px] font-medium"
                  >
                    Ver perfil
                  </Link>
                </div>
              </div>

              {featuredPair && (
                <div className="pt-1">
                  <BeforeAfterCard pair={featuredPair} compact />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
