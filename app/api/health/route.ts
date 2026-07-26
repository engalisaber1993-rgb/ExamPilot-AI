import { NextResponse } from "next/server";

import { productionPlatformService } from "@/services/production-platform";
import { HealthProbeType } from "@/types/production-platform";

/** Enhanced health check powered by the production platform health engine. */
export async function GET() {
  try {
    await productionPlatformService.initialize();

    const result = await productionPlatformService.healthCheck.check(
      HealthProbeType.LIVENESS
    );

    if (!result.success) {
      return NextResponse.json(
        { status: "error", message: result.error.message },
        { status: 503 }
      );
    }

    const statusCode = result.data.status === "healthy" ? 200 : 503;

    return NextResponse.json(result.data, { status: statusCode });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Health check failed";
    return NextResponse.json({ status: "error", message }, { status: 503 });
  }
}
