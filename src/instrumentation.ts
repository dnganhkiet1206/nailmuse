import { log } from "./lib/logger";

/**
 * Next.js request-error hook: every unhandled server error becomes one
 * structured log line (path + digest, no request bodies or headers).
 * Point Docker logs at any aggregator later; no vendor lock-in now.
 */
export function onRequestError(
  error: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string },
) {
  const err = error as { message?: string; digest?: string };
  log.error("request_error", {
    method: request.method,
    path: request.path.slice(0, 200),
    route: context.routePath,
    digest: err?.digest ?? null,
    message: (err?.message ?? "unknown").slice(0, 300),
  });
}
