import { NextResponse } from "next/server";

import { productionPlatformService } from "@/services/production-platform";

/** System metrics summary endpoint. */
export async function GET() {
  await productionPlatformService.initialize();

  const [summary, uptime, queues] = await Promise.all([
    productionPlatformService.metrics.getSummary(),
    productionPlatformService.healthCheck.getUptime(),
    productionPlatformService.queueMonitoring.listSnapshots(),
  ]);

  return NextResponse.json({
    metrics: summary.success ? summary.data : {},
    uptime: uptime.success ? uptime.data : null,
    queues: queues.success ? queues.data : [],
    timestamp: new Date().toISOString(),
  });
}
