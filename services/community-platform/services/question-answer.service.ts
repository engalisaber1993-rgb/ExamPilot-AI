/**
 * Enterprise Learning Community Platform — question & answer services.
 */

import type {
  IAnswerService,
  ICommunityEventBus,
  ICommunityStore,
  IQuestionService,
} from "@/types/community-platform";
import { CommunityEventType, ContentStatus } from "@/types/community-platform";

import { createAnswer, createQuestion } from "../factory/community.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type QuestionServiceDeps = { store: ICommunityStore; eventBus?: ICommunityEventBus };

export function createQuestionService(deps: QuestionServiceDeps): IQuestionService {
  const { store, eventBus } = deps;

  return {
    async create(input) {
      const question = createQuestion({ ...input, status: input.status ?? ContentStatus.PUBLISHED });
      const saved = await store.questions.save(question);
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.CONTENT_PUBLISHED,
        timestamp: nowIso(),
        contentId: saved.id,
        contentType: saved.contentType,
        authorId: saved.authorId,
        communityId: saved.communityId,
      });
      return success(saved);
    },

    async getById(id) {
      const question = await store.questions.findById(id);
      return question ? success(question) : notFound("Question", id);
    },

    async list(query) {
      return success(await store.questions.list(query));
    },

    async acceptAnswer(questionId, answerId) {
      const question = await store.questions.findById(questionId);
      if (!question) return notFound("Question", questionId);
      const answer = await store.answers.findById(answerId);
      if (!answer) return notFound("Answer", answerId);

      await store.answers.save({ ...answer, isAccepted: true, updatedAt: nowIso() });
      const updated = await store.questions.save({
        ...question,
        acceptedAnswerId: answerId,
        isResolved: true,
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.ANSWER_ACCEPTED,
        timestamp: nowIso(),
        questionId,
        answerId,
        authorId: answer.authorId,
      });

      return success(updated);
    },
  };
}

export function createAnswerService(deps: QuestionServiceDeps): IAnswerService {
  const { store, eventBus } = deps;

  return {
    async create(input) {
      const answer = createAnswer({ ...input, status: input.status ?? ContentStatus.PUBLISHED });
      const saved = await store.answers.save(answer);

      const question = await store.questions.findById(input.questionId);
      if (question) {
        await store.questions.save({
          ...question,
          answerCount: question.answerCount + 1,
          updatedAt: nowIso(),
        });
      }

      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.CONTENT_PUBLISHED,
        timestamp: nowIso(),
        contentId: saved.id,
        contentType: saved.contentType,
        authorId: saved.authorId,
      });

      return success(saved);
    },

    async getById(id) {
      const answer = await store.answers.findById(id);
      return answer ? success(answer) : notFound("Answer", id);
    },

    async listByQuestion(questionId) {
      return success(await store.answers.listByQuestion(questionId));
    },

    async list(query) {
      return success(await store.answers.list(query));
    },
  };
}
