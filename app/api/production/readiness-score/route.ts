import { NextResponse } from "next/server";

import { productionPlatformService } from "@/services/production-platform";

/** Production readiness score and checklist for beta launch gate. */
export async function GET() {
  try {
    await productionPlatformService.initialize();

    const result = await productionPlatformService.getProductionReadiness();

    if (!result.success) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    const statusCode = result.data.score >= 80 ? 200 : 503;
    return NextResponse.json(result.data, { status: statusCode });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Readiness check failed";
    return NextResponse.json({ error: message, score: 0, checks: [] }, { status: 503 });
  }
}
