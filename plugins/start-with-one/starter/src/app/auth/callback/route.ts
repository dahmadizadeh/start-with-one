import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Where Google sends people back. The code only works in the browser that started, because of a cookie set there. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) redirect("/login?google=stopped");
  const { error } = await (await createClient()).auth.exchangeCodeForSession(code);
  if (error) console.error("Google sign-in failed:", error.code);
  redirect(error ? "/login?google=failed" : "/app");
}
