import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/auth/admin-dashboard";
import { routing } from "@/i18n/routing";
import { requireAdministrator } from "@/lib/supabase/auth";

export default function Page({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={<main className="mx-auto min-h-96 max-w-5xl px-4 py-10 sm:px-6"><div className="h-9 w-64 animate-pulse rounded bg-zinc-200" /></main>}>
      <AdminContent params={params} />
    </Suspense>
  );
}

async function AdminContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requested } = await params;
  const locale = routing.locales.find((item) => item === requested);
  if (!locale) notFound();
  const status = await requireAdministrator(locale);
  return <AdminDashboard locale={locale} requireMfa={!status.hasAal2} />;
}
