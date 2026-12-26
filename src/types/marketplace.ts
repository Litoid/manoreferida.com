export type AccountMode = 'hiring' | 'working';

export type PlanTier = 'free' | 'family_pass' | 'worker_pro';

export type ThemePreference = 'dark' | 'light' | 'system';

export type PayBasis = 'hour' | 'day' | 'project' | 'month';

export type ListingSource = 'manoreferida' | 'comunidad';

export type CityZone =
  | 'Quito · Cumbayá'
  | 'Guayaquil · Samborondón'
  | 'Miami · Doral'
  | 'CDMX · Roma Norte'
  | 'Bogotá · Chapinero';

export type TradeCategory =
  | 'Albañilería'
  | 'Pintura'
  | 'Carpintería'
  | 'Plomería y Electricidad'
  | 'Niñera y Pedagogía'
  | 'Empleada Doméstica y Cocina'
  | 'Jardinería y Exteriores'
  | 'Mecánica a Domicilio';

export interface BeforeAfterPair {
  id: string;
  title: string;
  description: string;
  beforeLabel: string;
  afterLabel: string;
  beforeGradient: string;
  afterGradient: string;
  beforeTags: string[];
  afterTags: string[];
  durationText: string;
}

export interface ReferralEntry {
  id: string;
  familyName: string;
  neighborhood: string;
  monthsAgo: number;
  comment: string;
  verifiedHire: boolean;
  tags: string[];
}

export interface WorkerProfile {
  id: string;
  username: string;
  fullName: string;
  initials: string;
  avatarAccent: string;
  headline: string;
  bio: string;
  primaryCategory: TradeCategory;
  city: CityZone;
  neighborhood: string;
  memberSinceYear: number;
  yearsExperience: number;
  idVerified: boolean;
  selfieVideoVerified: boolean;
  introVideoDurationSec: number;
  introVideoSummary: string;
  availableToday: boolean;
  isPro: boolean;
  referralsCount: number;
  completedJobs: number;
  responseTimeText: string;
  skillTags: string[];
  whatsappNumber: string;
  baseRateUsd: number;
  baseRateBasis: PayBasis;
  searchKeywords: string[];
  promotedPitch: string;
  beforeAfterPairs: BeforeAfterPair[];
  referrals: ReferralEntry[];
  externalLinks?: { label: string; url: string }[];
}

export interface TaskListing {
  id: string;
  slug: string;
  title: string;
  summary: string;
  fullDescription: string;
  requirements: string[];
  responsibilities: string[];
  deliverables: string[];
  category: TradeCategory;
  city: CityZone;
  neighborhood: string;
  postedByName: string;
  postedByInitials: string;
  postedAtIso: string;
  deadlineText?: string;
  budgetMinUsd: number | null;
  budgetMaxUsd: number | null;
  payBasis: PayBasis;
  scheduleText: string;
  urgencyText: string;
  source: ListingSource;
  sourceLabel?: string;
  emailConfirmed: boolean;
  tags: string[];
  applicantsCount: number;
}

export interface ServiceListing {
  id: string;
  slug: string;
  workerId: string;
  title: string;
  summary: string;
  overview: string;
  deliverables: string[];
  howItWorks: string[];
  faqs: { q: string; a: string }[];
  category: TradeCategory;
  city: CityZone;
  neighborhood: string;
  createdAtIso: string;
  priceFromUsd: number;
  payBasis: PayBasis;
  deliveryText: string;
  source: ListingSource;
  sourceLabel?: string;
  availableToday: boolean;
  isPro: boolean;
  skillTags: string[];
  beforeAfterPairs: BeforeAfterPair[];
}

export interface QuotaState {
  dailyUsed: number;
  dailyLimit: number;
  weeklyUsed: number;
  weeklyLimit: number;
  viewedProfileIdsToday: string[];
  viewedProfileIdsWeek: string[];
  lastResetDay: string;
  lastResetWeek: string;
}

export interface SearchIntentRecord {
  query: string;
  timestampIso: string;
  city: CityZone;
}

export interface NativeSearchAd {
  id: string;
  worker: WorkerProfile;
  matchedQuery: string;
  headline: string;
  subcopy: string;
  ctaText: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  sentAtText: string;
}

export interface MessageThread {
  id: string;
  participantName: string;
  participantInitials: string;
  participantAccent: string;
  participantUsername?: string;
  contextTitle: string;
  scope: 'working' | 'hiring' | 'direct';
  unreadCount: number;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export type DealStatus = 'draft' | 'applied' | 'interviews' | 'hired' | 'archived';

export interface DealRecord {
  id: string;
  title: string;
  counterpartyName: string;
  category: TradeCategory;
  city: CityZone;
  rateText: string;
  status: DealStatus;
  updatedAtText: string;
  kind: 'task_application' | 'service_inquiry';
  targetPath: string;
}
