import type {
  CityZone,
  NativeSearchAd,
  PlanTier,
  QuotaState,
  WorkerProfile,
} from '../types/marketplace';

export const FREE_WORKER_EDIT_WINDOW_HOURS = 24;
export const FREE_FAMILY_DAILY_LIMIT = 10;
export const FREE_FAMILY_WEEKLY_LIMIT = 25;

export interface EditWindowStatus {
  canEdit: boolean;
  canToggleAvailability: true;
  hoursRemaining: number;
  minutesRemaining: number;
  isFrozen: boolean;
  reason: 'within_24h' | 'worker_pro' | 'frozen_after_24h';
}

export function canEditWorkerListing(
  createdAtIso: string,
  nowIso: string,
  plan: PlanTier
): EditWindowStatus {
  const createdMs = new Date(createdAtIso).getTime();
  const nowMs = new Date(nowIso).getTime();
  const elapsedMs = Math.max(0, nowMs - createdMs);
  const windowMs = FREE_WORKER_EDIT_WINDOW_HOURS * 3_600_000;
  const remainingMs = Math.max(0, windowMs - elapsedMs);

  const hoursRemaining = Math.floor(remainingMs / 3_600_000);
  const minutesRemaining = Math.floor((remainingMs % 3_600_000) / 60_000);

  if (plan === 'worker_pro') {
    return {
      canEdit: true,
      canToggleAvailability: true,
      hoursRemaining,
      minutesRemaining,
      isFrozen: false,
      reason: 'worker_pro',
    };
  }

  if (remainingMs > 0) {
    return {
      canEdit: true,
      canToggleAvailability: true,
      hoursRemaining,
      minutesRemaining,
      isFrozen: false,
      reason: 'within_24h',
    };
  }

  return {
    canEdit: false,
    canToggleAvailability: true,
    hoursRemaining: 0,
    minutesRemaining: 0,
    isFrozen: true,
    reason: 'frozen_after_24h',
  };
}

export function createInitialQuotaState(
  todayKey = new Date().toISOString().slice(0, 10)
): QuotaState {
  return {
    dailyUsed: 2,
    dailyLimit: FREE_FAMILY_DAILY_LIMIT,
    weeklyUsed: 7,
    weeklyLimit: FREE_FAMILY_WEEKLY_LIMIT,
    viewedProfileIdsToday: ['w-mario', 'w-ana'],
    viewedProfileIdsWeek: ['w-mario', 'w-ana'],
    lastResetDay: todayKey,
    lastResetWeek: todayKey,
  };
}

export interface QuotaCheckResult {
  allowed: boolean;
  charged: boolean;
  nextQuota: QuotaState;
  reason?: 'daily_limit' | 'weekly_limit';
}

/**
 * Meters full profile/video/Before-After unlocks for free families.
 * Feed scrolling is ALWAYS free. Re-opening an already viewed profile today
 * does not double-charge the daily quota. Pase Familiar bypasses all limits.
 */
export function checkAndConsumeProfileQuota(
  quota: QuotaState,
  plan: PlanTier,
  profileId: string
): QuotaCheckResult {
  if (plan === 'family_pass') {
    return { allowed: true, charged: false, nextQuota: quota };
  }

  if (quota.viewedProfileIdsToday.includes(profileId)) {
    return { allowed: true, charged: false, nextQuota: quota };
  }

  if (quota.dailyUsed >= quota.dailyLimit) {
    return {
      allowed: false,
      charged: false,
      nextQuota: quota,
      reason: 'daily_limit',
    };
  }

  if (quota.weeklyUsed >= quota.weeklyLimit) {
    return {
      allowed: false,
      charged: false,
      nextQuota: quota,
      reason: 'weekly_limit',
    };
  }

  const viewedWeek = quota.viewedProfileIdsWeek.includes(profileId)
    ? quota.viewedProfileIdsWeek
    : [...quota.viewedProfileIdsWeek, profileId];

  return {
    allowed: true,
    charged: true,
    nextQuota: {
      ...quota,
      dailyUsed: quota.dailyUsed + 1,
      weeklyUsed: quota.weeklyUsed + 1,
      viewedProfileIdsToday: [...quota.viewedProfileIdsToday, profileId],
      viewedProfileIdsWeek: viewedWeek,
    },
  };
}

export function canAccessDirectWhatsApp(plan: PlanTier): boolean {
  return plan === 'family_pass';
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * First-party search-intent native ads engine.
 * Hidden automatically when Pase Familiar (ad-free) is active.
 */
export function matchSearchIntentAds(
  searchHistory: string[],
  currentQuery: string,
  city: CityZone,
  workers: WorkerProfile[],
  plan: PlanTier,
  limit = 1
): NativeSearchAd[] {
  if (plan === 'family_pass') {
    return [];
  }

  const promotedWorkers = workers.filter((w) => w.isPro && w.idVerified);
  if (promotedWorkers.length === 0) {
    return [];
  }

  const candidateTerms = [
    currentQuery.trim(),
    ...searchHistory.slice(0, 6),
  ].filter((t) => t.length >= 2);

  const scored = promotedWorkers
    .map((worker) => {
      let score = worker.city === city ? 30 : 5;
      let matchedQuery = '';

      const haystack = normalizeText(
        [
          worker.fullName,
          worker.headline,
          worker.primaryCategory,
          ...worker.skillTags,
          ...worker.searchKeywords,
        ].join(' ')
      );

      for (let i = 0; i < candidateTerms.length; i += 1) {
        const term = candidateTerms[i];
        const normTerm = normalizeText(term);
        if (!normTerm) continue;
        const tokens = normTerm.split(/\s+/).filter((t) => t.length >= 3);
        const matches =
          haystack.includes(normTerm) ||
          tokens.some((tok) => haystack.includes(tok));
        if (matches) {
          score += i === 0 && currentQuery.trim() ? 60 : Math.max(15, 45 - i * 5);
          if (!matchedQuery) {
            matchedQuery = term;
          }
        }
      }

      if (worker.availableToday) {
        score += 10;
      }

      return { worker, score, matchedQuery };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ worker, matchedQuery }) => {
    const firstName = worker.fullName.split(' ')[0];
    const displayQuery = matchedQuery || worker.primaryCategory.toLowerCase();
    return {
      id: `ad-${worker.id}`,
      worker,
      matchedQuery: displayQuery,
      headline: matchedQuery
        ? `¿Buscas "${matchedQuery}"? ${firstName} está listo para ayudarte hoy`
        : worker.promotedPitch,
      subcopy: `${worker.primaryCategory} en ${worker.neighborhood} · ${worker.referralsCount} referencias verificadas de familias · Desde $${worker.baseRateUsd}`,
      ctaText: `Ver a ${firstName}`,
    };
  });
}
