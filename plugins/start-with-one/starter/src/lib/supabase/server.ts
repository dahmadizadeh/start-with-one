import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

/** Acts as the logged-in person, so the database's own rules always apply. */
export async function createClient() {
  const env = supabaseEnv();
  if (!env) throw new Error("Supabase keys are missing. Copy .env.example to .env.local and fill it in");
  const store = await cookies();
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages can't set cookies. proxy.ts refreshes the login instead.
        }
      },
    },
  });
}
