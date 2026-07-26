/**
 * Enterprise Learning Workflow Engine — in-memory activity log store.
 */

import type { IActivityLogStore } from "@/types/learning-workflow";
import { success } from "../utils/workflow.utils";

export function createInMemoryActivityLogStore(): IActivityLogStore {
  const log = new Map<string, Map<string, number>>();

  const userLog = (userId: string) => {
    if (!log.has(userId)) log.set(userId, new Map());
    return log.get(userId)!;
  };

  return {
    async recordActivity(userId, date, minutesStudied) {
      const entries = userLog(userId);
      const existing = entries.get(date) ?? 0;
      entries.set(date, existing + minutesStudied);
      return success(undefined);
    },

    async getActivityDates(userId, fromDate, toDate) {
      const entries = userLog(userId);
      const result = [...entries.entries()]
        .filter(([date]) => date >= fromDate && date <= toDate)
        .map(([date, minutes]) => ({ date, minutes }))
        .sort((a, b) => a.date.localeCompare(b.date));
      return success(result);
    },
  };
}

export const inMemoryActivityLogStore = createInMemoryActivityLogStore();
