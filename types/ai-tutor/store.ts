/**
 * Enterprise AI Tutor Platform — persistence store contract.
 */

import type { EntityId } from "@/types/certification-management";
import type { TutorSession } from "./models";
import type { AiTutorServiceResult } from "./result";

/** In-memory or persistent store for tutor sessions and enrichment cache. */
export interface IAiTutorStore {
  saveSession(session: TutorSession): Promise<AiTutorServiceResult<TutorSession>>;
  getSession(sessionId: EntityId): Promise<AiTutorServiceResult<TutorSession | null>>;
  updateSession(
    sessionId: EntityId,
    patch: Partial<TutorSession>
  ): Promise<AiTutorServiceResult<TutorSession>>;
  listSessionsByUser(
    userId: EntityId,
    limit?: number
  ): Promise<AiTutorServiceResult<TutorSession[]>>;
  deleteSession(sessionId: EntityId): Promise<AiTutorServiceResult<void>>;
}
