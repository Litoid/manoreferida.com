import type {
  CityZone,
  PayBasis,
  PlanTier,
  TradeCategory,
} from '../types/marketplace';

export const CITY_ZONES: CityZone[] = [
  'Quito · Cumbayá',
  'Guayaquil · Samborondón',
  'Miami · Doral',
  'CDMX · Roma Norte',
  'Bogotá · Chapinero',
];

export const TRADE_CATEGORIES: TradeCategory[] = [
  'Albañilería',
  'Pintura',
  'Carpintería',
  'Plomería y Electricidad',
  'Niñera y Pedagogía',
  'Empleada Doméstica y Cocina',
  'Jardinería y Exteriores',
  'Mecánica a Domicilio',
];

export const CATEGORY_PASTEL_STYLES: Record<
  TradeCategory,
  { bg: string; text: string; shortLabel: string }
> = {
  Albañilería: { bg: '#CBE8FA', text: '#10324A', shortLabel: 'Albañilería' },
  Pintura: { bg: '#FDE2C4', text: '#4F280A', shortLabel: 'Pintura' },
  Carpintería: { bg: '#E3F5B8', text: '#283B0B', shortLabel: 'Carpintería' },
  'Plomería y Electricidad': {
    bg: '#DCE4FF',
    text: '#1B2A6B',
    shortLabel: 'Plomería y Elec.',
  },
  'Niñera y Pedagogía': {
    bg: '#F8D8EA',
    text: '#5A1B3F',
    shortLabel: 'Niñera · Pedagogía',
  },
  'Empleada Doméstica y Cocina': {
    bg: '#C8F3E8',
    text: '#0F3D33',
    shortLabel: 'Hogar y Cocina',
  },
  'Jardinería y Exteriores': {
    bg: '#D5F5D1',
    text: '#174215',
    shortLabel: 'Jardinería',
  },
  'Mecánica a Domicilio': {
    bg: '#E8DDFB',
    text: '#361A66',
    shortLabel: 'Mecánica',
  },
};

export const PAY_BASIS_LABELS: Record<PayBasis, string> = {
  hour: '/hora',
  day: '/día',
  project: '/trabajo',
  month: '/mes',
};

export const PAY_BASIS_FILTER_LABELS: Record<PayBasis, string> = {
  hour: 'Por hora',
  day: 'Por día',
  project: 'Trabajo fijo',
  month: 'Mensual',
};

export const PLAN_META: Record<
  PlanTier,
  { label: string; shortLabel: string; priceText: string; summary: string }
> = {
  free: {
    label: 'Plan Gratis',
    shortLabel: 'Gratis',
    priceText: '$0/mes',
    summary: '10 vistas/día y 25/semana · Anuncios locales nativos · Edición 24h para trabajadores',
  },
  family_pass: {
    label: 'Pase Familiar',
    shortLabel: 'Pase Familiar',
    priceText: '$7/mes',
    summary: 'WhatsApp directo · Sin anuncios · Vistas y búsquedas ilimitadas de maestros y niñeras',
  },
  worker_pro: {
    label: 'Maestro Pro',
    shortLabel: 'Maestro Pro',
    priceText: '$9/mes',
    summary: 'Edita tarifa y fotos después de 24h · 10+ Antes/Después · Destacado en búsquedas',
  },
};

export function formatUsdRate(
  minUsd: number | null,
  maxUsd: number | null,
  basis: PayBasis
): string {
  if (minUsd === null && maxUsd === null) {
    return 'A convenir';
  }
  const suffix = ` ${PAY_BASIS_LABELS[basis]}`;
  if (minUsd !== null && maxUsd !== null && minUsd !== maxUsd) {
    return `$${minUsd.toLocaleString('en-US')} – $${maxUsd.toLocaleString('en-US')}${suffix}`;
  }
  const val = minUsd ?? maxUsd ?? 0;
  return `$${val.toLocaleString('en-US')}${suffix}`;
}

export function formatRelativeSpanish(iso: string, nowIso = new Date().toISOString()): string {
  const diffMs = new Date(nowIso).getTime() - new Date(iso).getTime();
  const hours = Math.max(0, Math.floor(diffMs / 3_600_000));
  if (hours < 1) return 'Hace unos minutos';
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Hace 1 día';
  if (days < 7) return `Hace ${days} días`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return 'Hace 1 semana';
  return `Hace ${weeks} semanas`;
}

export function formatTodaySpanishHeader(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString('es-419', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const timePart = now.toLocaleTimeString('es-419', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart.charAt(0).toUpperCase()}${datePart.slice(1)} · ${timePart}`;
}
