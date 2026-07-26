import { prisma } from "@/lib/db/prisma";
import type { AuthProfile } from "@/types/auth";
import type { Language, Theme } from "@/types/auth";

export type UpdateProfileInput = {
  name?: string;
  avatarInitials?: string;
  language?: Language;
  theme?: Theme;
  certificationId?: string | null;
  examDate?: Date | null;
  timezone?: string | null;
  bio?: string | null;
};

function mapProfile(profile: {
  id: string;
  userId: string;
  avatarInitials: string | null;
  language: string;
  theme: string;
  certificationId: string | null;
  examDate: Date | null;
  timezone: string | null;
  bio: string | null;
  memberSince: Date;
}): AuthProfile {
  return {
    id: profile.id,
    userId: profile.userId,
    avatarInitials: profile.avatarInitials,
    language: profile.language as Language,
    theme: profile.theme as Theme,
    certificationId: profile.certificationId,
    examDate: profile.examDate,
    timezone: profile.timezone,
    bio: profile.bio,
    memberSince: profile.memberSince,
  };
}

export const profileService = {
  async getByUserId(userId: string): Promise<AuthProfile | null> {
    const profile = await prisma.profile.findUnique({ where: { userId } });
    return profile ? mapProfile(profile) : null;
  },

  async update(userId: string, input: UpdateProfileInput): Promise<AuthProfile> {
    const { name, ...profileData } = input;

    const profile = await prisma.$transaction(async (tx) => {
      if (name !== undefined) {
        await tx.user.update({
          where: { id: userId },
          data: { name },
        });
      }

      return tx.profile.upsert({
        where: { userId },
        create: { userId, ...profileData },
        update: profileData,
      });
    });

    return mapProfile(profile);
  },

  async setLanguage(userId: string, language: Language) {
    return prisma.profile.update({
      where: { userId },
      data: { language },
    });
  },

  async setTheme(userId: string, theme: Theme) {
    return prisma.profile.update({
      where: { userId },
      data: { theme },
    });
  },
} as const;
