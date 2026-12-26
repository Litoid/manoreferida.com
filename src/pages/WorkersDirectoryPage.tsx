import React, { useMemo, useState } from 'react';
import { Bookmark, MapPin, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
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

        <div className="inline-flex rounded-full mr-card p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium ${
              tab === 'all' ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
            }`}
          >
            Todos ({workers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-[12.5px] font-medium ${
              tab === 'favorites' ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
            }`}
          >
            <Star className="h-3.5 w-3.5 text-[#34D399]" />
            Mis Favoritos ({favoriteWorkerIds.length})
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
        <label className="inline-flex items-center gap-2 text-[13px] px-2 cursor-pointer whitespace-nowrap">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="accent-[#34D399]"
          />
          Disponible hoy
        </label>
      </div>

      {/* List */}
      <div className="space-y-3">
        {list.map((worker) => {
          const isFav = favoriteWorkerIds.includes(worker.id);
          return (
            <article key={worker.id} className="mr-card rounded-2xl p-4 sm:p-5">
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
                    className={`h-9 w-9 rounded-full border flex items-center justify-center ${
                      isFav
                        ? 'border-[#34D399]/50 bg-[#11291F] text-[#34D399]'
                        : 'mr-border-strong mr-text-secondary hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                  <Link
                    to={`/mensajes`}
                    className="mr-btn-primary rounded-full px-4 py-2 text-[12.5px] font-semibold"
                  >
                    Invitar a tarea
                  </Link>
                  <Link
                    to={`/u/${worker.username}`}
                    className="mr-btn-ghost rounded-full px-4 py-2 text-[12.5px] font-medium"
                  >
                    Ver perfil
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
