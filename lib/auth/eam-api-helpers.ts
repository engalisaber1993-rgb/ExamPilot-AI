/**
 * Shared helpers for Enterprise AI Marketplace API routes.
 */

import { NextResponse } from "next/server";

import type { EamServiceResult } from "@/types/enterprise-ai-marketplace";

export function eamResponse<T>(result: EamServiceResult<T>, successStatus = 200) {
  if (!result.success) {
    const status =
      result.error.code === "NOT_FOUND"
        ? 404
        : result.error.code === "UNAUTHORIZED"
          ? 401
          : result.error.code === "FORBIDDEN"
            ? 403
            : result.error.code === "VALIDATION_FAILED" ||
                result.error.code === "COMPARE_LIMIT_EXCEEDED"
              ? 400
              : 409;

    return NextResponse.json(
      { error: result.error.message, code: result.error.code },
      { status }
    );
  }

  return NextResponse.json(result.data, { status: successStatus });
}
