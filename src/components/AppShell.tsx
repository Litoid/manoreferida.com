import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Briefcase,
  Check,
  ChevronDown,
  Compass,
  Home,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Monitor,
  Users,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { CITY_ZONES, PLAN_META } from '../lib/constants';
import {
  applyNativeSafeAreaFallbacks,
  registerAndroidBackHandler,
} from '../lib/nativeMobile';
import { useMarketplace } from '../store/useMarketplaceStore';
import type { PlanTier, ThemePreference } from '../types/marketplace';
import { UpgradeModal } from './UpgradeModal';
import { WorkerVerificationModal } from './WorkerVerificationModal';

const TOP_LEVEL_TABS = new Set(['/panel', '/explorar', '/tratos', '/mensajes', '/maestros']);

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    accountMode,
    setAccountMode,
    planTier,
    setPlanTier,
    selectedCity,
    setSelectedCity,
    theme,
    setTheme,
    quota,
    threads,
    savedIds,
    upgradeModal,
    closeUpgradeModal,
    openUpgradeModal,
    verifyModalOpen,
    setVerifyModalOpen,
    userVerifiedAsWorker,
    resetDemoState,
  } = useMarketplace();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [exitToast, setExitToast] = useState(false);
  const lastBackPressRef = useRef(0);
  const navigate = useNavigate();
  const location = useLocation();

  const isDetailRoute = !TOP_LEVEL_TABS.has(location.pathname);
  const shortCityLabel = selectedCity.split('·')[0].trim();

  useEffect(() => {
    applyNativeSafeAreaFallbacks();
  }, []);

  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (upgradeModal.open) {
        closeUpgradeModal();
        return true;
      }
      if (verifyModalOpen) {
        setVerifyModalOpen(false);
        return true;
      }
      if (menuOpen || cityOpen) {
        setMenuOpen(false);
        setCityOpen(false);
        return true;
      }
      if (location.pathname !== '/panel') {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          navigate('/panel', { replace: true });
        }
        return true;
      }
      // Double-back to exit from /panel
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        return false; // Allow app exit
      }
      lastBackPressRef.current = now;
      setExitToast(true);
      window.setTimeout(() => setExitToast(false), 2000);
      return true;
    });
  }, [
    upgradeModal.open,
    closeUpgradeModal,
    verifyModalOpen,
    setVerifyModalOpen,
    menuOpen,
    cityOpen,
    location.pathname,
    navigate,
  ]);

  const unreadCount = threads.reduce((acc, t) => acc + t.unreadCount, 0);

  const navLinks = [
    { to: '/panel', label: 'Panel', mobileLabel: 'Inicio', icon: Home },
    { to: '/explorar', label: 'Explorar', mobileLabel: 'Explorar', icon: Compass },
    { to: '/maestros', label: 'Maestros', mobileLabel: 'Maestros', icon: Users },
    { to: '/tratos', label: 'Mis Tratos', mobileLabel: 'Tratos', icon: Briefcase },
    { to: '/mensajes', label: 'Mensajes', mobileLabel: 'Mensajes', icon: MessageCircle },
  ];

  const quotaChipText =
    planTier === 'family_pass'
      ? 'Pase Familiar'
      : planTier === 'worker_pro'
      ? 'Maestro Pro'
      : `${Math.max(0, quota.dailyLimit - quota.dailyUsed)}/${quota.dailyLimit} vistas hoy`;

  return (
    <div className="min-h-screen flex flex-col mr-ambient-bg">
      {/* Desktop & Mobile Floating Top Pill Navbar (with Android Status Bar safe-area inset) */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-safe">
        <div className="mx-auto max-w-[1280px] rounded-full mr-card/95 backdrop-blur-md px-2.5 sm:px-4 min-h-[56px] flex items-center justify-between gap-1.5 sm:gap-2 shadow-lg">
          {/* Brand + Back Button (Detail Routes) + Mobile & Desktop City Selector */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            {isDetailRoute && (
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/panel'))}
                aria-label="Volver"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full mr-btn-ghost"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}

            <Link
              to="/panel"
              className="mr-press pl-1 sm:pl-1.5 font-bold text-[15px] sm:text-[17px] tracking-[-0.03em] whitespace-nowrap flex items-center gap-1 shrink-0"
            >
              <span>ManoReferida</span>
              <span className="h-2 w-2 rounded-full bg-[#34D399]" aria-hidden="true" />
            </Link>

            <div className="relative min-w-0">
              <button
                type="button"
                onClick={() => {
                  setCityOpen((v) => !v);
                  setMenuOpen(false);
                }}
                aria-label={`Cambiar zona o barrio (${selectedCity})`}
                aria-expanded={cityOpen}
                className="inline-flex items-center gap-1 rounded-full mr-card-nested mr-press px-2.5 sm:px-3 min-h-[38px] sm:min-h-[34px] text-[11.5px] font-medium mr-text-secondary hover:text-white max-w-[116px] sm:max-w-[172px]"
              >
                <MapPin className="h-3 w-3 shrink-0 text-[#34D399]" />
                <span className="sm:hidden truncate">{shortCityLabel}</span>
                <span className="hidden sm:inline truncate">{selectedCity}</span>
                <ChevronDown
                  className={`h-3 w-3 shrink-0 opacity-70 transition-transform ${
                    cityOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {cityOpen && (
                <div className="mr-menu-pop-left absolute left-0 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-2xl mr-card p-1.5 shadow-2xl z-50">
                  <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider mr-text-muted">
                    Tu zona / barrio
                  </div>
                  {CITY_ZONES.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setSelectedCity(city);
                        setCityOpen(false);
                      }}
                      className="w-full min-h-[44px] flex items-center justify-between rounded-xl px-3 py-2 text-[13px] text-left hover:bg-[var(--mr-surface-hover)] mr-press"
                    >
                      <span>{city}</span>
                      {city === selectedCity && <Check className="h-3.5 w-3.5 text-[#34D399]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Center Nav Pills (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `mr-press inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium ${
                    isActive
                      ? 'bg-[var(--mr-surface-elevated)] text-[var(--mr-text-primary)] border border-[var(--mr-border-strong)]'
                      : 'mr-text-secondary hover:text-[var(--mr-text-primary)]'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                {label === 'Mensajes' && unreadCount > 0 && (
                  <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#34D399] px-1 text-[10px] font-bold text-[#052E16]">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Controls (M3 44px touch targets) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                openUpgradeModal(
                  planTier === 'worker_pro' ? 'worker_pro' : 'family_pass',
                  'Cuota y planes de ManoReferida',
                  planTier === 'free'
                    ? `Te quedan ${Math.max(0, quota.dailyLimit - quota.dailyUsed)} vistas de perfil hoy (${quota.weeklyUsed}/${quota.weeklyLimit} esta semana). El desplazamiento por tarjetas siempre es gratis.`
                    : `Estás usando ${PLAN_META[planTier].label}.`
                )
              }
              className={`hidden md:inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-medium border mr-press ${
                planTier === 'family_pass'
                  ? 'mr-badge-verified border-[#34D399]/40'
                  : planTier === 'worker_pro'
                  ? 'bg-[#242038] text-[#C4B5FD] border-[#A78BFA]/40'
                  : 'mr-card-nested mr-text-secondary hover:text-white'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>{quotaChipText}</span>
            </button>

            <Link
              to="/publicar"
              aria-label="Publicar servicio o tarea"
              title="Publicar servicio o tarea"
              className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full mr-btn-ghost"
            >
              <Plus className="h-4.5 w-4.5" />
            </Link>

            <button
              type="button"
              onClick={() => navigate('/explorar?view=saved')}
              aria-label="Guardados"
              title="Guardados"
              className="hidden sm:inline-flex relative h-10 w-10 items-center justify-center rounded-full mr-btn-ghost"
            >
              <Bookmark className="h-4 w-4" />
              {savedIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 h-4 min-w-[16px] rounded-full bg-white text-[9.5px] font-bold text-black flex items-center justify-center px-0.5">
                  {savedIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/explorar?focus=search')}
              aria-label="Buscar"
              className="inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full mr-btn-ghost"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/mensajes')}
              aria-label="Notificaciones"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full mr-btn-ghost"
            >
              <Bell className="h-4 w-4" />
            </button>

            {/* Avatar + Account Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setCityOpen(false);
                }}
                aria-label="Menú de cuenta"
                aria-expanded={menuOpen}
                className="mr-press h-11 w-11 sm:h-10 sm:w-10 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#10B981] text-[12.5px] font-bold text-white flex items-center justify-center ring-2 ring-[var(--mr-border-strong)]"
              >
                EM
              </button>

              {menuOpen && (
                <div className="mr-menu-pop absolute right-0 mt-2 w-72 max-h-[82vh] overflow-y-auto rounded-[28px] mr-card p-3.5 shadow-2xl z-50 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b mr-border">
                    <div>
                      <div className="text-[13.5px] font-semibold">Eduardo Maldonado</div>
                      <div className="text-[11.5px] mr-text-muted">
                        {accountMode === 'hiring' ? 'Modo Familia' : 'Modo Trabajador'} · {selectedCity}
                      </div>
                    </div>
                    {userVerifiedAsWorker && (
                      <span className="inline-flex items-center gap-1 rounded-full mr-badge-verified px-2 py-0.5 text-[10px] font-semibold">
                        <ShieldCheck className="h-3 w-3" /> Verificado
                      </span>
                    )}
                  </div>

                  {/* Mobile & Quick City / Zone Selector */}
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider mr-text-muted mb-1.5 flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#34D399]" /> Tu zona / barrio
                    </div>
                    <div className="rounded-2xl mr-card-nested p-1 space-y-0.5">
                      {CITY_ZONES.map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => setSelectedCity(city)}
                          className={`mr-press w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-[12px] text-left ${
                            city === selectedCity
                              ? 'bg-[var(--mr-surface)] text-[var(--mr-text-primary)] font-semibold border mr-border-strong'
                              : 'mr-text-secondary hover:text-[var(--mr-text-primary)]'
                          }`}
                        >
                          <span className="truncate">{city}</span>
                          {city === selectedCity && <Check className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dual Role Switch */}
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider mr-text-muted mb-1.5">
                      Modo de cuenta
                    </div>
                    <div className="grid grid-cols-2 gap-1 rounded-2xl mr-card-nested p-1">
                      <button
                        type="button"
                        onClick={() => setAccountMode('hiring')}
                        className={`mr-press rounded-xl py-2 text-[12px] font-medium ${
                          accountMode === 'hiring'
                            ? 'bg-white text-black'
                            : 'mr-text-secondary hover:text-white'
                        }`}
                      >
                        Familia
                      </button>
                      <button
                        type="button"
                        onClick={() => setAccountMode('working')}
                        className={`mr-press rounded-xl py-2 text-[12px] font-medium ${
                          accountMode === 'working'
                            ? 'bg-white text-black'
                            : 'mr-text-secondary hover:text-white'
                        }`}
                      >
                        Trabajador
                      </button>
                    </div>
                  </div>

                  {/* Plan Simulator */}
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider mr-text-muted mb-1.5">
                      Simular plan (Modo prueba)
                    </div>
                    <div className="space-y-1">
                      {(['free', 'family_pass', 'worker_pro'] as PlanTier[]).map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setPlanTier(tier)}
                          className={`mr-press w-full flex items-center justify-between rounded-xl px-3 py-2 text-[12px] ${
                            planTier === tier
                              ? 'bg-[#242947] text-white border border-[#3B426B]'
                              : 'hover:bg-[var(--mr-surface-hover)] mr-text-secondary'
                          }`}
                        >
                          <span>{PLAN_META[tier].label}</span>
                          <span className="text-[11px] opacity-80">{PLAN_META[tier].priceText}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Appearance */}
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider mr-text-muted mb-1.5">
                      Apariencia
                    </div>
                    <div className="grid grid-cols-3 gap-1 rounded-2xl mr-card-nested p-1">
                      {(
                        [
                          { id: 'light', label: 'Claro', icon: Sun },
                          { id: 'dark', label: 'Oscuro', icon: Moon },
                          { id: 'system', label: 'Auto', icon: Monitor },
                        ] as { id: ThemePreference; label: string; icon: React.FC<{ className?: string }> }[]
                      ).map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setTheme(id)}
                          className={`mr-press inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11.5px] font-medium ${
                            theme === id ? 'bg-white text-black' : 'mr-text-secondary'
                          }`}
                        >
                          <Icon className="h-3 w-3" /> {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t mr-border space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setVerifyModalOpen(true);
                      }}
                      className="mr-press w-full min-h-[44px] flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] hover:bg-[var(--mr-surface-hover)]"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#34D399]" />
                      Verificar ID + Video (Trabajadores)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoState();
                        setMenuOpen(false);
                      }}
                      className="mr-press w-full min-h-[44px] flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] mr-text-muted hover:text-white hover:bg-[var(--mr-surface-hover)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reiniciar datos de prueba
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with M3 Spatial Route Transition */}
      <main
        key={location.pathname}
        className="mr-page-enter flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-6 pt-5 pb-32 lg:pb-14"
      >
        {children}
      </main>

      {/* Double-back exit toast on Android */}
      {exitToast && (
        <div className="mr-modal-sheet fixed bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-full mr-card border mr-border-strong px-4 py-2 text-[12.5px] font-medium shadow-2xl">
          Presiona atrás otra vez para salir
        </div>
      )}

      {/* Footer (Desktop) */}
      <footer className="hidden lg:block border-t mr-border px-6 py-6 text-[12.5px] mr-text-muted">
        <div className="mx-auto max-w-[1280px] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span>© 2026 ManoReferida®</span>
            <span>Sin intermediarios · Pago directo entre familias y trabajadores</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/explorar" className="hover:text-white">Explorar</Link>
            <Link to="/maestros" className="hover:text-white">Maestros</Link>
            <Link to="/publicar" className="hover:text-white">Publicar</Link>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Floating Bottom 5-Tab Pill Bar (M3 44px+ hit targets & safe bottom inset) */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-2 inset-x-3 z-40 pb-safe"
      >
        <div className="mx-auto max-w-md rounded-full mr-card/95 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-2xl border mr-border-strong">
          {[
            { to: '/panel', label: 'Inicio', icon: Home },
            { to: '/explorar', label: 'Explorar', icon: Compass },
            { to: '/tratos', label: 'Tratos', icon: LayoutGrid },
            { to: '/mensajes', label: 'Mensajes', icon: MessageCircle },
            { to: '/maestros', label: 'Favoritos', icon: Users },
          ].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `mr-press min-h-[44px] min-w-[56px] flex flex-col items-center justify-center gap-0.5 rounded-full px-3 py-1.5 text-[10.5px] font-medium ${
                  isActive
                    ? 'text-white bg-[var(--mr-surface-elevated)] font-semibold scale-[1.03]'
                    : 'mr-text-muted'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Floating Messages FAB (Desktop) */}
      <Link
        to="/mensajes"
        aria-label="Abrir mensajes"
        className="mr-press hidden lg:inline-flex fixed right-5 bottom-5 z-30 h-14 w-14 items-center justify-center rounded-2xl mr-card border mr-border-strong shadow-xl hover:bg-[var(--mr-surface-hover)]"
      >
        <MessageCircle className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 min-w-[20px] rounded-full bg-[#34D399] text-[11px] font-bold text-[#052E16] flex items-center justify-center px-1">
            {unreadCount}
          </span>
        )}
      </Link>

      <UpgradeModal />
      <WorkerVerificationModal />
    </div>
  );
};
