/**
 * Enterprise Certification Management — topic service.
 */

import type {
  ICertificationManagementStore,
  ITopicService,
  TopicQuery,
} from "@/types/certification-management";

import { createTopic } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createTopicService(
  store: ICertificationManagementStore
): ITopicService {
  const repo = store.topics;

  return {
    async create(input) {
      const topic = createTopic(input);
      return repo.save(topic);
    },

    async update(topicId, patch) {
      return repo.update(topicId, patch);
    },

    async getById(topicId) {
      const result = await repo.findById(topicId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Topic", topicId);
      return success(result.data);
    },

    async listByDomain(domainId) {
      return repo.findByDomain(domainId);
    },

    async list(query: TopicQuery) {
      return repo.search(query);
    },

    async reorder(domainId, topicIds) {
      const updates = topicIds.map((id, index) =>
        repo.update(id, { sortOrder: index })
      );
      const results = await Promise.all(updates);
      const failed = results.find((r) => !r.success);
      if (failed && !failed.success) return failed;

      return repo.findByDomain(domainId);
    },
  };
}
