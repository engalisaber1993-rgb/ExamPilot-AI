/**
 * Enterprise Learning Community Platform — learning share & study together services.
 */

import type {
  ICommunityAiEnrichmentAdapter,
  ICommunityEventBus,
  ICommunityStore,
  ILearningShareService,
  IStudyTogetherService,
} from "@/types/community-platform";
import { CommunityEventType, StudySessionStatus } from "@/types/community-platform";

import { createLearningShare, createStudySession } from "../factory/community.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type LearningShareServiceDeps = {
  store: ICommunityStore;
  uploadCenterAdapter?: import("@/types/community-platform").ICommunityUploadCenterAdapter;
  eventBus?: ICommunityEventBus;
};

export function createLearningShareService(deps: LearningShareServiceDeps): ILearningShareService {
  const { store, uploadCenterAdapter, eventBus } = deps;

  return {
    async share(input) {
      if (uploadCenterAdapter) {
        await uploadCenterAdapter.validateSharePermission(input.authorId, input.resourceRef.resourceId);
      }
      const share = await store.learningShares.save(createLearningShare(input));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.LEARNING_SHARED,
        timestamp: nowIso(),
        shareId: share.id,
        authorId: share.authorId,
        shareType: share.shareType,
      });
      return success(share);
    },
    async getById(id) {
      const share = await store.learningShares.findById(id);
      return share ? success(share) : notFound("LearningShare", id);
    },
    async list(query) {
      return success(await store.learningShares.list(query));
    },
  };
}

export function createStudyTogetherService(deps: {
  store: ICommunityStore;
  eventBus?: ICommunityEventBus;
}): IStudyTogetherService {
  const { store, eventBus } = deps;

  return {
    async createSession(input) {
      return success(await store.studySessions.save(createStudySession(input)));
    },
    async join(sessionId, userId) {
      const session = await store.studySessions.findById(sessionId);
      if (!session) return notFound("StudySession", sessionId);
      const participantIds = session.participantIds.includes(userId)
        ? session.participantIds
        : [...session.participantIds, userId];
      return success(await store.studySessions.save({ ...session, participantIds, updatedAt: nowIso() }));
    },
    async start(sessionId) {
      const session = await store.studySessions.findById(sessionId);
      if (!session) return notFound("StudySession", sessionId);
      const started = await store.studySessions.save({
        ...session,
        status: StudySessionStatus.ACTIVE,
        startedAt: nowIso(),
        updatedAt: nowIso(),
      });
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.STUDY_SESSION_STARTED,
        timestamp: nowIso(),
        sessionId,
        hostId: started.hostId,
      });
      return success(started);
    },
    async complete(sessionId) {
      const session = await store.studySessions.findById(sessionId);
      if (!session) return notFound("StudySession", sessionId);
      return success(await store.studySessions.save({
        ...session,
        status: StudySessionStatus.COMPLETED,
        endedAt: nowIso(),
        updatedAt: nowIso(),
      }));
    },
    async list(query) {
      return success(await store.studySessions.list(query));
    },
  };
}
