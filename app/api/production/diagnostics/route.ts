import { NextResponse } from "next/server";

import { productionPlatformService } from "@/services/production-platform";

/** System diagnostics report endpoint. */
export async function GET() {
  await productionPlatformService.initialize();

  const result = await productionPlatformService.diagnostics.runDiagnostics();

  if (!result.success) {
    return NextResponse.json({ error: result.error.message }, { status: 500 });
  }

  const statusCode = result.data.overallStatus === "healthy" ? 200 : 503;
  return NextResponse.json(result.data, { status: statusCode });
}
