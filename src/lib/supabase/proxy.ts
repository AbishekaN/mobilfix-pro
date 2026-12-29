import { createServerClient } from "@supabase/ssr";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { getSupabaseConfig, isSupabaseConfigured } from "./config";

const intlMiddleware = createIntlMiddleware(routing);

export async function updateSession(request: NextRequest) {
  if (!isSupabaseConfigured()) return intlMiddleware(request);

  const { url, publishableKey } = getSupabaseConfig();
  let sessionResponse = NextResponse.next({ request });
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        sessionResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => sessionResponse.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => sessionResponse.headers.set(name, value));
      },
    },
  });

  const { error } = await supabase.auth.getClaims();
  if (error) throw new Error(`Supabase session refresh failed: ${error.message}`);

  const response = intlMiddleware(request);
  sessionResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = sessionResponse.headers.get(header);
    if (value) response.headers.set(header, value);
  }
  return response;
}
