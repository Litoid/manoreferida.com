import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_DEALS,
  SEED_SERVICES,
  SEED_TASKS,
  SEED_THREADS,
  SEED_WORKERS,
} from '../data/seedData';
import {
  checkAndConsumeProfileQuota,
  createInitialQuotaState,
} from '../lib/monetization';
import type {
  AccountMode,
  CityZone,
  DealRecord,
  MessageThread,
  PlanTier,
  QuotaState,
  SearchIntentRecord,
  ServiceListing,
  TaskListing,
  ThemePreference,
  WorkerProfile,
} from '../types/marketplace';

interface PersistedState {
  accountMode: AccountMode;
  planTier: PlanTier;
  selectedCity: CityZone;
  theme: ThemePreference;
  savedIds: string[];
  favoriteWorkerIds: string[];
  privateNotesByWorker: Record<string, string>;
  searchHistory: SearchIntentRecord[];
  quota: QuotaState;
  workerAvailabilityOverrides: Record<string, boolean>;
  userVerifiedAsWorker: boolean;
}

const STORAGE_KEY = 'manoreferida_m1_state_v1';

const DEFAULT_PERSISTED: PersistedState = {
  accountMode: 'hiring',
  planTier: 'free',
  selectedCity: 'Quito · Cumbayá',
  theme: 'dark',
  savedIds: ['s-1', 't-2'],
  favoriteWorkerIds: ['w-mario', 'w-ana'],
  privateNotesByWorker: {
    'w-mario': 'Recomendado por los Salazar. Traer su aspiradora de obra.',
  },
  searchHistory: [
    {
      query: 'cocina humedad',
      timestampIso: new Date().toISOString(),
      city: 'Quito · Cumbayá',
    },
  ],
  quota: createInitialQuotaState(),
  workerAvailabilityOverrides: {},
  userVerifiedAsWorker: false,
};

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      quota: parsed.quota ?? DEFAULT_PERSISTED.quota,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export interface UpgradeModalState {
  open: boolean;
  focusPlan: 'family_pass' | 'worker_pro';
  reasonTitle?: string;
  reasonBody?: string;
}

interface MarketplaceContextValue {
  accountMode: AccountMode;
  setAccountMode: (mode: AccountMode) => void;
  planTier: PlanTier;
  setPlanTier: (tier: PlanTier) => void;
  selectedCity: CityZone;
  setSelectedCity: (city: CityZone) => void;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  workers: WorkerProfile[];
  tasks: TaskListing[];
  services: ServiceListing[];
  deals: DealRecord[];
  threads: MessageThread[];
  savedIds: string[];
  favoriteWorkerIds: string[];
  privateNotesByWorker: Record<string, string>;
  searchHistory: SearchIntentRecord[];
  quota: QuotaState;
  userVerifiedAsWorker: boolean;
  showD1Loader: boolean;
  toggleSaved: (id: string) => void;
  toggleFavoriteWorker: (workerId: string) => void;
  setPrivateNote: (workerId: string, note: string) => void;
  recordSearchIntent: (query: string) => void;
  consumeProfileView: (profileId: string) => { allowed: boolean; reason?: 'daily_limit' | 'weekly_limit' };
  toggleServiceAvailability: (serviceId: string) => void;
  addPublishedService: (service: ServiceListing) => void;
  addPublishedTask: (task: TaskListing) => void;
  updateServiceContent: (serviceId: string, updates: Partial<Pick<ServiceListing, 'title' | 'summary' | 'priceFromUsd'>>) => void;
  sendMessage: (threadId: string, text: string) => void;
  appendIncomingMessage: (threadId: string, msg: { id: string; text: string; senderName?: string; createdAt?: string }) => void;
  markWorkerVerified: () => void;
  upgradeModal: UpgradeModalState;
  openUpgradeModal: (focusPlan: 'family_pass' | 'worker_pro', reasonTitle?: string, reasonBody?: string) => void;
  closeUpgradeModal: () => void;
  verifyModalOpen: boolean;
  setVerifyModalOpen: (open: boolean) => void;
  resetDemoState: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [persisted, setPersisted] = useState<PersistedState>(loadState);
  const [tasks, setTasks] = useState<TaskListing[]>(SEED_TASKS);
  const [services, setServices] = useState<ServiceListing[]>(SEED_SERVICES);
  const [deals, setDeals] = useState<DealRecord[]>(SEED_DEALS);
  const [threads, setThreads] = useState<MessageThread[]>(SEED_THREADS);
  const [showD1Loader, setShowD1Loader] = useState(false);
  const [upgradeModal, setUpgradeModal] = useState<UpgradeModalState>({
    open: false,
    focusPlan: 'family_pass',
  });
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  // Hydrate live D1 state from Cloudflare Worker API on mount (graceful offline fallback)
  // M3 Loading Rule: show shape-morphing loader only if D1 fetch exceeds 200ms
  useEffect(() => {
    let active = true;
    const slowTimer = window.setTimeout(() => {
      if (active) setShowD1Loader(true);
    }, 200);

    (async () => {
      try {
        const [listingsRes, dealsRes, notesRes] = await Promise.all([
          fetch('/api/listings'),
          fetch('/api/deals'),
          fetch('/api/notes'),
        ]);
        if (!active) return;

        if (listingsRes.ok) {
          const data = (await listingsRes.json()) as {
            tasks?: TaskListing[];
            services?: ServiceListing[];
          };
          if (Array.isArray(data.tasks) && data.tasks.length > 0) setTasks(data.tasks);
          if (Array.isArray(data.services) && data.services.length > 0) setServices(data.services);
        }
        if (dealsRes.ok) {
          const data = (await dealsRes.json()) as { deals?: DealRecord[] };
          if (Array.isArray(data.deals) && data.deals.length > 0) setDeals(data.deals);
        }
        if (notesRes.ok) {
          const data = (await notesRes.json()) as { notes?: Record<string, string> };
          if (data.notes && Object.keys(data.notes).length > 0) {
            setPersisted((p) => ({
              ...p,
              privateNotesByWorker: { ...p.privateNotesByWorker, ...data.notes },
            }));
          }
        }
      } catch {
        // Offline or local test environment: retain seeded/localStorage state
      } finally {
        window.clearTimeout(slowTimer);
        if (active) setShowD1Loader(false);
      }
    })();

    return () => {
      active = false;
      window.clearTimeout(slowTimer);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // ignore storage errors in private browsing
    }
  }, [persisted]);

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark =
      persisted.theme === 'dark' || (persisted.theme === 'system' && prefersDark);
    root.classList.toggle('dark', useDark);
    root.classList.toggle('light', !useDark);
  }, [persisted.theme]);

  const syncDevSession = (nextMode: AccountMode, nextPlan: PlanTier, nextCity: CityZone) => {
    void fetch('/api/auth/dev-session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ accountMode: nextMode, planTier: nextPlan, city: nextCity }),
    }).catch(() => {});
  };

  const effectiveServices = useMemo(
    () =>
      services.map((s) => ({
        ...s,
        availableToday:
          persisted.workerAvailabilityOverrides[s.id] !== undefined
            ? persisted.workerAvailabilityOverrides[s.id]
            : s.availableToday,
      })),
    [services, persisted.workerAvailabilityOverrides]
  );

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      accountMode: persisted.accountMode,
      setAccountMode: (accountMode) => {
        setPersisted((p) => ({ ...p, accountMode }));
        syncDevSession(accountMode, persisted.planTier, persisted.selectedCity);
      },
      planTier: persisted.planTier,
      setPlanTier: (planTier) => {
        setPersisted((p) => ({ ...p, planTier }));
        syncDevSession(persisted.accountMode, planTier, persisted.selectedCity);
      },
      selectedCity: persisted.selectedCity,
      setSelectedCity: (selectedCity) =>
        setPersisted((p) => ({ ...p, selectedCity })),
      theme: persisted.theme,
      setTheme: (theme) => setPersisted((p) => ({ ...p, theme })),
      workers: SEED_WORKERS,
      tasks,
      services: effectiveServices,
      deals,
      threads,
      savedIds: persisted.savedIds,
      favoriteWorkerIds: persisted.favoriteWorkerIds,
      privateNotesByWorker: persisted.privateNotesByWorker,
      searchHistory: persisted.searchHistory,
      quota: persisted.quota,
      userVerifiedAsWorker: persisted.userVerifiedAsWorker,
      showD1Loader,
      toggleSaved: (id) =>
        setPersisted((p) => ({
          ...p,
          savedIds: p.savedIds.includes(id)
            ? p.savedIds.filter((x) => x !== id)
            : [...p.savedIds, id],
        })),
      toggleFavoriteWorker: (workerId) =>
        setPersisted((p) => ({
          ...p,
          favoriteWorkerIds: p.favoriteWorkerIds.includes(workerId)
            ? p.favoriteWorkerIds.filter((x) => x !== workerId)
            : [...p.favoriteWorkerIds, workerId],
        })),
      setPrivateNote: (workerId, note) => {
        setPersisted((p) => ({
          ...p,
          privateNotesByWorker: { ...p.privateNotesByWorker, [workerId]: note },
        }));
        void fetch(`/api/notes/${encodeURIComponent(workerId)}`, {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ note }),
        }).catch(() => {});
      },
      recordSearchIntent: (query) => {
        const cleaned = query.trim();
        if (cleaned.length < 2) return;
        setPersisted((p) => {
          const filtered = p.searchHistory.filter(
            (r) => r.query.toLowerCase() !== cleaned.toLowerCase()
          );
          return {
            ...p,
            searchHistory: [
              { query: cleaned, timestampIso: new Date().toISOString(), city: p.selectedCity },
              ...filtered,
            ].slice(0, 12),
          };
        });
      },
      consumeProfileView: (profileId) => {
        const res = checkAndConsumeProfileQuota(
          persisted.quota,
          persisted.planTier,
          profileId
        );
        if (res.charged) {
          setPersisted((p) => ({ ...p, quota: res.nextQuota }));
          void fetch('/api/quota/consume', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              profileId,
              planTier: persisted.planTier,
              quota: persisted.quota,
            }),
          }).catch(() => {});
        }
        return { allowed: res.allowed, reason: res.reason };
      },
      toggleServiceAvailability: (serviceId) => {
        const current = effectiveServices.find((s) => s.id === serviceId)?.availableToday ?? true;
        const nextVal = !current;
        setPersisted((p) => ({
          ...p,
          workerAvailabilityOverrides: {
            ...p.workerAvailabilityOverrides,
            [serviceId]: nextVal,
          },
        }));
        void fetch(`/api/listings/${encodeURIComponent(serviceId)}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ availableToday: nextVal, planTier: persisted.planTier }),
        }).catch(() => {});
      },
      addPublishedService: (service) => setServices((prev) => [service, ...prev]),
      addPublishedTask: (task) => setTasks((prev) => [task, ...prev]),
      updateServiceContent: (serviceId, updates) => {
        setServices((prev) =>
          prev.map((s) => (s.id === serviceId ? { ...s, ...updates } : s))
        );
        void fetch(`/api/listings/${encodeURIComponent(serviceId)}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...updates, planTier: persisted.planTier }),
        }).catch(() => {});
      },
      sendMessage: (threadId, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        const timeLabel = new Date().toLocaleTimeString('es-419', {
          hour: 'numeric',
          minute: '2-digit',
        });
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  unreadCount: 0,
                  lastMessageAt: timeLabel,
                  messages: [
                    ...t.messages,
                    {
                      id: `m-${Date.now()}`,
                      sender: 'me',
                      text: trimmed,
                      sentAtText: timeLabel,
                    },
                  ],
                }
              : t
          )
        );
        void fetch(`/api/chat/threads/${encodeURIComponent(threadId)}/messages`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ text: trimmed }),
        }).catch(() => {});
      },
      appendIncomingMessage: (threadId, msg) => {
        const timeLabel = msg.createdAt
          ? new Date(msg.createdAt).toLocaleTimeString('es-419', {
              hour: 'numeric',
              minute: '2-digit',
            })
          : 'Ahora';
        setThreads((prev) =>
          prev.map((t) => {
            if (t.id !== threadId) return t;
            if (t.messages.some((m) => m.id === msg.id || (m.text === msg.text && m.sentAtText === timeLabel))) {
              return t;
            }
            return {
              ...t,
              lastMessageAt: timeLabel,
              messages: [
                ...t.messages,
                {
                  id: msg.id,
                  sender: 'them',
                  text: msg.text,
                  sentAtText: timeLabel,
                },
              ],
            };
          })
        );
      },
      markWorkerVerified: () =>
        setPersisted((p) => ({ ...p, userVerifiedAsWorker: true })),
      upgradeModal,
      openUpgradeModal: (focusPlan, reasonTitle, reasonBody) =>
        setUpgradeModal({ open: true, focusPlan, reasonTitle, reasonBody }),
      closeUpgradeModal: () =>
        setUpgradeModal((u) => ({ ...u, open: false })),
      verifyModalOpen,
      setVerifyModalOpen,
      resetDemoState: () => {
        window.localStorage.removeItem(STORAGE_KEY);
        setPersisted(DEFAULT_PERSISTED);
        setTasks(SEED_TASKS);
        setServices(SEED_SERVICES);
        setThreads(SEED_THREADS);
      },
    }),
    [persisted, tasks, effectiveServices, deals, threads, upgradeModal, verifyModalOpen, showD1Loader]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace debe usarse dentro de MarketplaceProvider');
  }
  return ctx;
}
