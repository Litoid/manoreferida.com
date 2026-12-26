import type { AccountMode, CityZone, PlanTier } from '../types/marketplace';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  initials: string;
  accountMode: AccountMode;
  planTier: PlanTier;
  city: CityZone;
  isDevSimulated?: boolean;
}

export type WorkerBindings = Env & {
  DB?: D1Database;
  MEDIA_BUCKET?: R2Bucket;
  CHAT_ROOMS?: DurableObjectNamespace;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  SESSION_SECRET?: string;
  FACE_VERIFY_SHARED_SECRET?: string;
  APP_ORIGIN?: string;
};

export interface AppEnv {
  Bindings: WorkerBindings;
  Variables: {
    user: AuthUser | null;
  };
}
