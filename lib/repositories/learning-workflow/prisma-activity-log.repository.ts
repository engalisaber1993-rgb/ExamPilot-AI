/**
 * Learning Workflow — Prisma-backed activity log store.
 */

import { prisma } from "@/lib/db/prisma";
import type { IActivityLogStore } from "@/types/learning-workflow";
import { success } from "@/services/learning-workflow/utils/workflow.utils";

export const prismaActivityLogStore: IActivityLogStore = {
  async recordActivity(userId, date, minutesStudied) {
    const activityDate = new Date(date);
    await prisma.dailyActivity.upsert({
      where: {
        userId_activityDate: { userId, activityDate },
      },
      create: {
        userId,
        activityDate,
        studyMinutes: minutesStudied,
      },
      update: {
        studyMinutes: { increment: minutesStudied },
      },
    });
    return success(undefined);
  },

  async getActivityDates(userId, fromDate, toDate) {
    const rows = await prisma.dailyActivity.findMany({
      where: {
        userId,
        activityDate: {
          gte: new Date(fromDate),
          lte: new Date(toDate),
        },
      },
      orderBy: { activityDate: "asc" },
    });

    return success(
      rows.map((row) => ({
        date: row.activityDate.toISOString().slice(0, 10),
        minutes: row.studyMinutes,
      }))
    );
  },
};
