export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initObservability } = await import("@/lib/observability/init");
    initObservability();
  }
}

export const onRequestError = async (
  err: Error,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string }
) => {
  if (process.env.SENTRY_DSN) {
    const { captureException } = await import("@/lib/observability/sentry");
    captureException(err, {
      path: request.path,
      method: request.method,
      routePath: context.routePath,
    });
  }
};
