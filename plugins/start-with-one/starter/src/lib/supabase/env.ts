import "server-only";

export function supabaseEnv() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
  const key = (process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)?.trim();
  return url && key ? { url, key } : null;
}

/** Example data with no login. Only on the builder's own computer before a database is connected, never online. */
export const inPreview = () => process.env.NODE_ENV === "development" && !supabaseEnv();

/** Whether "Continue with Google" is turned on in Supabase. Checked at most once a minute. */
export async function googleIsOn(): Promise<boolean> {
  const env = supabaseEnv();
  if (!env) return false;
  try {
    const reply = await fetch(`${env.url}/auth/v1/settings`, { headers: { apikey: env.key }, next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) });
    return reply.ok && (await reply.json()).external?.google === true;
  } catch { return false; } // email and password still work
}
