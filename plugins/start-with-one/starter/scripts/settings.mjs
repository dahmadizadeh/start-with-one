import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

/** This app's own .env.local, and nothing else on the computer, so keys for another project are never used by mistake. */
export function settings() {
  const e = existsSync(".env.local") ? parseEnv(readFileSync(".env.local", "utf8")) : {};
  const one = (...names) => names.map((n) => e[n]?.trim()).find(Boolean) ?? "";
  return { url: one("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"), key: one("SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), secret: one("SUPABASE_SECRET_KEY"), posthog: one("NEXT_PUBLIC_POSTHOG_KEY", "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"), site: one("SITE_URL") };
}
