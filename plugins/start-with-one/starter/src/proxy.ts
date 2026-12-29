import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { inPreview, supabaseEnv } from "@/lib/supabase/env";

/** Keeps the login fresh and sends visitors to the login page. Each page still checks for itself with getPerson(). */
export async function proxy(request: NextRequest) {
  if (inPreview()) return NextResponse.next();
  const toLogin = () => NextResponse.redirect(new URL("/login", request.url));
  const env = supabaseEnv();
  if (!env) return toLogin();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) return response;
  const redirect = toLogin();
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

// Everything that needs a login. Add new private areas here.
export const config = { matcher: ["/app/:path*", "/admin/:path*"] };
