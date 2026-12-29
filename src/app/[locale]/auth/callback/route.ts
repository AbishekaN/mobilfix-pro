import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";

function safeNext(value: string | null, locale: "sv" | "en") {
  return value && value.startsWith(`/${locale}/`) && !value.startsWith("//") && !value.includes("\\")
    ? value
    : `/${locale}/account`;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: requestedLocale } = await params;
  const locale = routing.locales.find((item) => item === requestedLocale);
  if (!locale) return NextResponse.redirect(new URL("/sv/login?error=auth", request.url));

  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext(request.nextUrl.searchParams.get("next"), locale), request.url));
  }

  return NextResponse.redirect(new URL(`/${locale}/login?error=auth`, request.url));
}
