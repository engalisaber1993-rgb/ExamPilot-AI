/**
 * Enterprise Learning Community Platform — feed engine.
 */

import type {
  ActivityFeedItem,
  ActivityFeedQuery,
  FeedContentItem,
  FeedPage,
  FeedQuery,
  IFeedEngine,
} from "@/types/community-platform";
import { FeedSortMode } from "@/types/community-platform";

export function createFeedEngine(): IFeedEngine {
  return {
    buildFeed(_query, items) {
      return items;
    },

    computeScore(item, query) {
      let score = item.score;
      if (query.certificationId && item.community?.certificationRef?.certificationId === query.certificationId) {
        score += 10;
      }
      return score;
    },

    mergeActivityFeed(items, query) {
      const page = query.page ?? 1;
      const pageSize = query.pageSize ?? 20;
      const start = (page - 1) * pageSize;
      const slice = items.slice(start, start + pageSize);
      return {
        items: slice,
        hasMore: start + pageSize < items.length,
        cursor: slice.length > 0 ? slice[slice.length - 1].id : undefined,
      };
    },

    rankBySortMode(items, sortMode) {
      const sorted = [...items];
      switch (sortMode) {
        case FeedSortMode.TRENDING:
          return sorted.sort((a, b) => b.score - a.score);
        case FeedSortMode.TOP:
          return sorted.sort((a, b) => b.score - a.score);
        case FeedSortMode.FOLLOWING:
        case FeedSortMode.RECOMMENDED:
        case FeedSortMode.RECENT:
        default:
          return sorted;
      }
    },
  };
}
