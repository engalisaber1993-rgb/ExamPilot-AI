import type {
  AccountProvider,
  Language,
  SubscriptionPlan,
  SubscriptionStatus,
  Theme,
  UserRole,
} from "./enums";

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  emailVerified: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type AuthProfile = {
  id: string;
  userId: string;
  avatarInitials: string | null;
  language: Language;
  theme: Theme;
  certificationId: string | null;
  examDate: Date | null;
  timezone: string | null;
  bio: string | null;
  memberSince: Date;
};

export type AuthRole = {
  id: string;
  slug: string;
  type: UserRole;
  displayName: string;
  description: string | null;
  isSystem: boolean;
};

export type AuthPermission = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  resource: string;
  action: string;
};

export type AuthSubscription = {
  id: string;
  userId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  trialEndsAt: Date | null;
};

export type AuthSessionRecord = {
  id: string;
  sessionToken: string;
  userId: string;
  expires: Date;
  createdAt: Date;
  ipAddress: string | null;
  userAgent: string | null;
};

export type AuthAccount = {
  id: string;
  userId: string;
  provider: AccountProvider | string;
  providerAccountId: string;
};

export type AuthenticatedUser = AuthUser & {
  profile: AuthProfile | null;
  roles: AuthRole[];
  permissions: AuthPermission[];
  subscription: AuthSubscription | null;
};
