import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AccountDashboard } from "@/components/auth/account-dashboard";
import { routing } from "@/i18n/routing";
import { requireIdentity } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default function Page({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={<main className="mx-auto min-h-96 max-w-6xl px-4 py-10 sm:px-6"><div className="h-9 w-64 animate-pulse rounded bg-zinc-200" /></main>}>
      <AccountContent params={params} />
    </Suspense>
  );
}

async function AccountContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requested } = await params;
  const locale = routing.locales.find((item) => item === requested);
  if (!locale) notFound();
  const identity = await requireIdentity(locale);
  const supabase = await createClient();
  const [{ data: profile, error: profileError }, { data: addresses, error: addressError }, { data: devices, error: deviceError }] = await Promise.all([
    supabase.from("profiles").select("first_name,last_name,email").eq("id", identity.userId).maybeSingle(),
    supabase.from("customer_addresses").select("*").eq("user_id", identity.userId).order("created_at"),
    supabase.from("saved_devices").select("id,device_model_id,nickname").eq("user_id", identity.userId).order("created_at"),
  ]);
  if (profileError || addressError || deviceError) {
    throw new Error(`Unable to load account data: ${profileError?.message ?? addressError?.message ?? deviceError?.message}`);
  }
  const { data: models, error: modelError } = await supabase.from("device_models").select("id,name,device_brand_id").eq("is_active", true).order("name");
  if (modelError) throw new Error(`Unable to load saved phone models: ${modelError.message}`);
  return <AccountDashboard locale={locale} profile={profile} addresses={addresses ?? []} devices={devices ?? []} models={models ?? []} />;
}
