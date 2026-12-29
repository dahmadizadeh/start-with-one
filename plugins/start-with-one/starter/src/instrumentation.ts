import { POSTHOG_HOST, POSTHOG_KEY } from "@/lib/analytics-env";
import { cleanEvent } from "@/lib/usage";

/** Tells us when a page or request breaks on the server: the kind of error and which route, never what was in it. */
export async function onRequestError(error: unknown, _request: unknown, context: { routePath: string; routeType: string }) {
  if (!POSTHOG_KEY) return;
  const e = error instanceof Error ? error : new Error("Unknown");
  const properties = cleanEvent({ $exception_list: [{ type: e.name, value: e.message, mechanism: { handled: false } }], digest: (e as { digest?: string }).digest ?? null }, "https://app.invalid");
  await fetch(`${POSTHOG_HOST}/i/v0/e/`, {
    method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(3000),
    body: JSON.stringify({ api_key: POSTHOG_KEY, event: "$exception", distinct_id: "server", properties: { ...properties, route: context.routePath, kind: context.routeType, $process_person_profile: false } }),
  }).catch(() => {});
}
