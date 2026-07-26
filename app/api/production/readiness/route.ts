import { NextResponse } from "next/server";

import { productionPlatformService } from "@/services/production-platform";
import { HealthProbeType } from "@/types/production-platform";

/** Readiness probe for Kubernetes and load balancers. */
export async function GET() {
  await productionPlatformService.initialize();

  const maintenance = await productionPlatformService.maintenanceMode.isActive();
  if (maintenance.success && maintenance.data) {
    return NextResponse.json(
      { status: "maintenance", message: "System is under maintenance" },
      { status: 503 }
    );
  }

  const result = await productionPlatformService.healthCheck.check(
    HealthProbeType.READINESS
  );

  if (!result.success) {
    return NextResponse.json(
      { status: "not_ready", message: result.error.message },
      { status: 503 }
    );
  }

  const statusCode = result.data.status === "healthy" ? 200 : 503;
  return NextResponse.json(result.data, { status: statusCode });
}
