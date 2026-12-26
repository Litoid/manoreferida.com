import React, { useMemo, useState } from 'react';
import { Filter, Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { NativeSearchAdCard } from '../components/NativeSearchAdCard';
import { ServiceListingCard, TaskListingCard } from '../components/ListingCard';
import { ShapeMorphLoader } from '../components/ShapeMorphLoader';
import {
  CITY_ZONES,
  PAY_BASIS_FILTER_LABELS,
  TRADE_CATEGORIES,
} from '../lib/constants';
import { matchSearchIntentAds } from '../lib/monetization';
import { useMarketplace } from '../store/useMarketplaceStore';
import type { PayBasis, TradeCategory } from '../types/marketplace';

export const ExplorePage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialTab = params.get('tab') === 'tasks' ? 'tasks' : 'services';
  const savedOnlyInitial = params.get('view') === 'saved';

  const {
    tasks,
    services,
    workers,
    savedIds,
    selectedCity,
    searchHistory,
    recordSearchIntent,
    planTier,
    isHydratingD1,
  } = useMarketplace();

  const [tab, setTab] = useState<'tasks' | 'services'>(initialTab);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<TradeCategory | 'all'>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [basisFilter, setBasisFilter] = useState<PayBasis | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'manoreferida' | 'comunidad'>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [proOnly, setProOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(savedOnlyInitial);
  const [sortBy, setSortBy] = useState<'recommended' | 'recent' | 'price_asc'>('recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const workerMap = useMemo(() => new Map(workers.map((w) => [w.id, w])), [workers]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim().length >= 3) {
      recordSearchIntent(val);
    }
  };

  const matchedAds = useMemo(
    () =>
      matchSearchIntentAds(
        searchHistory.map((h) => h.query),
        query,
        selectedCity,
        workers,
        planTier,
        1
      ),
    [searchHistory, query, selectedCity, workers, planTier]
  );

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = services.filter((s) => {
      const worker = workerMap.get(s.workerId);
      if (savedOnly && !savedIds.includes(s.id)) return false;
      if (category !== 'all' && s.category !== category) return false;
      if (cityFilter !== 'all' && s.city !== cityFilter) return false;
      if (basisFilter !== 'all' && s.payBasis !== basisFilter) return false;
      if (sourceFilter !== 'all' && s.source !== sourceFilter) return false;
      if (verifiedOnly && (!worker?.idVerified || !worker.selfieVideoVerified)) return false;
      if (proOnly && !s.isPro) return false;
      if (availableOnly && !s.availableToday) return false;
      if (
        q &&
        !`${s.title} ${s.summary} ${s.category} ${s.skillTags.join(' ')} ${worker?.fullName ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.priceFromUsd - b.priceFromUsd);
    if (sortBy === 'recent') {
      return [...list].sort(
        (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
      );
    }
    return [...list].sort((a, b) => Number(b.isPro) - Number(a.isPro));
  }, [
    services,
    workerMap,
    query,
    savedOnly,
    savedIds,
    category,
    cityFilter,
    basisFilter,
    sourceFilter,
    verifiedOnly,
    proOnly,
    availableOnly,
    sortBy,
  ]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (savedOnly && !savedIds.includes(t.id)) return false;
      if (category !== 'all' && t.category !== category) return false;
      if (cityFilter !== 'all' && t.city !== cityFilter) return false;
      if (basisFilter !== 'all' && t.payBasis !== basisFilter) return false;
      if (sourceFilter !== 'all' && t.source !== sourceFilter) return false;
      if (
        q &&
        !`${t.title} ${t.summary} ${t.category} ${t.tags.join(' ')}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) => (a.budgetMinUsd ?? 99999) - (b.budgetMinUsd ?? 99999)
      );
    }
    return [...list].sort(
      (a, b) => new Date(b.postedAtIso).getTime() - new Date(a.postedAtIso).getTime()
    );
  }, [tasks, query, savedOnly, savedIds, category, cityFilter, basisFilter, sourceFilter, sortBy]);

  const sidebarContent = (
    <div className="space-y-5">
      {/* Sliding M3 Spatial-Spring Segmented Jobs/Services Switch */}
      <div className="relative grid grid-cols-2 rounded-full mr-card p-1">
        <span
          aria-hidden="true"
          className="mr-spring-slide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[var(--mr-surface-elevated)] border border-[var(--mr-border-strong)] shadow-sm"
          style={{
            transform: tab === 'services' ? 'translateX(100%)' : 'translateX(0%)',
          }}
        />
        <button
          type="button"
          onClick={() => {
            setTab('tasks');
            setParams({ tab: 'tasks' });
          }}
          className={`relative z-10 min-h-[38px] rounded-full py-1.5 text-[12.5px] mr-press ${
            tab === 'tasks' ? 'text-[var(--mr-text-primary)] font-semibold' : 'mr-text-muted font-medium'
          }`}
        >
          Tareas
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('services');
            setParams({ tab: 'services' });
          }}
          className={`relative z-10 min-h-[38px] rounded-full py-1.5 text-[12.5px] mr-press ${
            tab === 'services' ? 'text-[var(--mr-text-primary)] font-semibold' : 'mr-text-muted font-medium'
          }`}
        >
          Servicios
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="h-4 w-4 mr-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Buscar cocina, niñera, pintor..."
          className="w-full rounded-xl mr-card pl-9 pr-3 py-2.5 text-[13px] outline-none focus:border-[#4A5168]"
        />
      </div>

      {/* Quick Views */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => setSavedOnly(false)}
          className={`mr-press w-full text-left rounded-xl px-3 py-2.5 text-[13px] ${
            !savedOnly ? 'mr-card-nested font-medium' : 'mr-text-secondary hover:text-white'
          }`}
        >
          Descubrir para ti
        </button>
        <button
          type="button"
          onClick={() => setSavedOnly(true)}
          className={`mr-press w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] ${
            savedOnly ? 'mr-card-nested font-medium' : 'mr-text-secondary hover:text-white'
          }`}
        >
          <span>Guardados</span>
          <span className="text-[11.5px] mr-text-muted">{savedIds.length}</span>
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-[11.5px] uppercase tracking-wider mr-text-muted mb-1.5">
          Oficio / Categoría
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TradeCategory | 'all')}
          className="w-full rounded-xl mr-card px-3 py-2 text-[13px] outline-none"
        >
          <option value="all">Todas las categorías</option>
          {TRADE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* City */}
      <div>
        <label className="block text-[11.5px] uppercase tracking-wider mr-text-muted mb-1.5">
          Ciudad / Barrio
        </label>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="w-full rounded-xl mr-card px-3 py-2 text-[13px] outline-none"
        >
          <option value="all">Todas las ciudades</option>
          {CITY_ZONES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Pay Basis */}
      <div>
        <label className="block text-[11.5px] uppercase tracking-wider mr-text-muted mb-1.5">
          Modalidad de tarifa
        </label>
        <select
          value={basisFilter}
          onChange={(e) => setBasisFilter(e.target.value as PayBasis | 'all')}
          className="w-full rounded-xl mr-card px-3 py-2 text-[13px] outline-none"
        >
          <option value="all">Cualquier tarifa</option>
          {(['hour', 'day', 'project', 'month'] as PayBasis[]).map((b) => (
            <option key={b} value={b}>
              {PAY_BASIS_FILTER_LABELS[b]}
            </option>
          ))}
        </select>
      </div>

      {/* Source */}
      <div>
        <div className="text-[11.5px] uppercase tracking-wider mr-text-muted mb-1.5">Fuente</div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'manoreferida', label: 'ManoReferida' },
              { id: 'comunidad', label: 'Grupos vecinales' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSourceFilter(opt.id)}
              className={`mr-press rounded-full px-2.5 py-1 text-[11.5px] border ${
                sourceFilter === opt.id
                  ? 'bg-white text-black border-white font-medium'
                  : 'mr-border mr-text-secondary'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Trust Toggles */}
      <div className="space-y-2.5 pt-2 border-t mr-border">
        <label className="flex items-center justify-between text-[13px] cursor-pointer">
          <span>Identidad verificada (ID+Selfie)</span>
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="accent-[#34D399]"
          />
        </label>
        <label className="flex items-center justify-between text-[13px] cursor-pointer">
          <span>Solo Maestro Pro</span>
          <input
            type="checkbox"
            checked={proOnly}
            onChange={(e) => setProOnly(e.target.checked)}
            className="accent-[#A78BFA]"
          />
        </label>
        <label className="flex items-center justify-between text-[13px] cursor-pointer">
          <span>Disponible hoy</span>
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="accent-[#34D399]"
          />
        </label>
      </div>
    </div>
  );

  const count = tab === 'services' ? filteredServices.length : filteredTasks.length;

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[270px] shrink-0">
        <div className="sticky top-24">{sidebarContent}</div>
      </aside>

      {/* Main Listing Column */}
      <div className="flex-1 min-w-0 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em] leading-tight">
              Explorar tareas y servicios
            </h1>
            <p className="text-[15px] mr-text-muted">
              {count} {tab === 'services' ? 'servicios disponibles' : 'tareas abiertas'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden mr-btn-ghost min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium"
            >
              <Filter className="h-3.5 w-3.5" /> Mostrar filtros
            </button>
            <select
              aria-label="Ordenar resultados"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recommended' | 'recent' | 'price_asc')}
              className="rounded-full mr-card min-h-[44px] px-3.5 py-2 text-[12.5px] outline-none"
            >
              <option value="recommended">Recomendados</option>
              <option value="recent">Más recientes</option>
              <option value="price_asc">Menor tarifa</option>
            </select>
          </div>
        </div>

        {/* Shape-Morphing Loading Indicator for D1 fetches > 200ms */}
        <ShapeMorphLoader
          active={isHydratingD1}
          label="Cargando publicaciones desde D1..."
        />

        {/* Live Search-Intent Native Ad */}
        {matchedAds.length > 0 && <NativeSearchAdCard ad={matchedAds[0]} />}

        {/* Active Search Chip */}
        {query.trim() && (
          <div className="flex items-center gap-2 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 rounded-full mr-card-nested px-3 py-1">
              Buscando: <strong>{query}</strong>
              <button type="button" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">
                <X className="h-3 w-3" />
              </button>
            </span>
          </div>
        )}

        {/* Staggered M3 Card Results */}
        <div key={`${tab}-${sortBy}`} className="space-y-3">
          {tab === 'services' ? (
            filteredServices.length > 0 ? (
              filteredServices.map((s, idx) => (
                <div
                  key={s.id}
                  className="mr-stagger-card"
                  style={{ '--mr-stagger-index': idx } as React.CSSProperties}
                >
                  <ServiceListingCard service={s} />
                </div>
              ))
            ) : (
              <div className="mr-card rounded-2xl p-8 text-center mr-text-secondary">
                No hay servicios que coincidan con esos filtros.
              </div>
            )
          ) : filteredTasks.length > 0 ? (
            filteredTasks.map((t, idx) => (
              <div
                key={t.id}
                className="mr-stagger-card"
                style={{ '--mr-stagger-index': idx } as React.CSSProperties}
              >
                <TaskListingCard task={t} />
              </div>
            ))
          ) : (
            <div className="mr-card rounded-2xl p-8 text-center mr-text-secondary">
              No hay tareas que coincidan con esos filtros.
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer with M3 Backdrop & Sheet Spring */}
      {mobileFiltersOpen && (
        <div
          className="mr-modal-backdrop fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div className="mr-modal-sheet w-full max-w-xs mr-card h-full p-5 overflow-y-auto pt-safe pb-safe">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-semibold">Filtrar publicaciones</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Cerrar filtros"
                className="mr-press h-11 w-11 rounded-full mr-btn-ghost flex items-center justify-center"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            {sidebarContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full min-h-[44px] mr-btn-primary rounded-full py-2.5 text-[13px] font-semibold"
            >
              Ver {count} resultados
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
