import { describe, expect, it } from 'vitest';
import { SEED_WORKERS } from '../data/seedData';
import {
  canAccessDirectWhatsApp,
  canEditWorkerListing,
  checkAndConsumeProfileQuota,
  createInitialQuotaState,
  matchSearchIntentAds,
} from '../lib/monetization';

describe('canEditWorkerListing (24h freeze + always-allowed availability)', () => {
  const now = '2026-12-26T15:00:00.000Z';

  it('allows edits inside the 24h window on free plan', () => {
    const created6hAgo = '2026-12-26T09:00:00.000Z';
    const result = canEditWorkerListing(created6hAgo, now, 'free');
    expect(result.canEdit).toBe(true);
    expect(result.isFrozen).toBe(false);
    expect(result.hoursRemaining).toBe(18);
    expect(result.canToggleAvailability).toBe(true);
  });

  it('freezes content/price edits after 24h on free plan while keeping availability toggle free', () => {
    const created30hAgo = '2026-12-25T09:00:00.000Z';
    const result = canEditWorkerListing(created30hAgo, now, 'free');
    expect(result.canEdit).toBe(false);
    expect(result.isFrozen).toBe(true);
    expect(result.reason).toBe('frozen_after_24h');
    expect(result.canToggleAvailability).toBe(true);
  });

  it('unlocks unlimited edits past 24h for Maestro Pro', () => {
    const created30hAgo = '2026-12-25T09:00:00.000Z';
    const result = canEditWorkerListing(created30hAgo, now, 'worker_pro');
    expect(result.canEdit).toBe(true);
    expect(result.isFrozen).toBe(false);
    expect(result.reason).toBe('worker_pro');
  });
});

describe('checkAndConsumeProfileQuota (daily 10 / weekly 25)', () => {
  it('charges a new profile view once and does not double-charge on repeat view', () => {
    const base = createInitialQuotaState('2026-12-26');
    const first = checkAndConsumeProfileQuota(base, 'free', 'w-carmen');
    expect(first.allowed).toBe(true);
    expect(first.charged).toBe(true);
    expect(first.nextQuota.dailyUsed).toBe(base.dailyUsed + 1);

    const repeat = checkAndConsumeProfileQuota(first.nextQuota, 'free', 'w-carmen');
    expect(repeat.allowed).toBe(true);
    expect(repeat.charged).toBe(false);
    expect(repeat.nextQuota.dailyUsed).toBe(first.nextQuota.dailyUsed);
  });

  it('blocks new views when daily limit is reached on free plan', () => {
    const maxed = {
      ...createInitialQuotaState('2026-12-26'),
      dailyUsed: 10,
      dailyLimit: 10,
    };
    const res = checkAndConsumeProfileQuota(maxed, 'free', 'w-diego');
    expect(res.allowed).toBe(false);
    expect(res.reason).toBe('daily_limit');
  });

  it('blocks new views when weekly limit is reached on free plan', () => {
    const maxed = {
      ...createInitialQuotaState('2026-12-26'),
      dailyUsed: 3,
      weeklyUsed: 25,
      weeklyLimit: 25,
    };
    const res = checkAndConsumeProfileQuota(maxed, 'free', 'w-roberto');
    expect(res.allowed).toBe(false);
    expect(res.reason).toBe('weekly_limit');
  });

  it('bypasses quotas and unlocks WhatsApp for Pase Familiar', () => {
    const maxed = {
      ...createInitialQuotaState('2026-12-26'),
      dailyUsed: 10,
      weeklyUsed: 25,
    };
    const res = checkAndConsumeProfileQuota(maxed, 'family_pass', 'w-roberto');
    expect(res.allowed).toBe(true);
    expect(res.charged).toBe(false);
    expect(canAccessDirectWhatsApp('family_pass')).toBe(true);
    expect(canAccessDirectWhatsApp('free')).toBe(false);
  });
});

describe('matchSearchIntentAds (first-party native worker ads)', () => {
  it('returns tailored promoted worker matching search intent on free plan', () => {
    const ads = matchSearchIntentAds(
      ['cocina humedad'],
      'niñera pedagogia',
      'Quito · Cumbayá',
      SEED_WORKERS,
      'free',
      1
    );
    expect(ads.length).toBe(1);
    expect(ads[0].worker.username).toBe('ana-paredes');
    expect(ads[0].headline).toContain('Ana');
  });

  it('suppresses all native ads when Pase Familiar is active', () => {
    const ads = matchSearchIntentAds(
      ['cocina humedad'],
      'cocina',
      'Quito · Cumbayá',
      SEED_WORKERS,
      'family_pass',
      2
    );
    expect(ads).toEqual([]);
  });
});
