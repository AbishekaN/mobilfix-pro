import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { routing } from "@/i18n/routing";

export default function Page(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<main className="mx-auto min-h-[70vh] max-w-lg px-4 py-10"><div className="h-10 w-48 animate-pulse rounded bg-zinc-200" /></main>}>
      <LoginContent {...props} />
    </Suspense>
  );
}

async function LoginContent({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!routing.locales.some((item) => item === locale)) notFound();
  const next = query.next?.startsWith(`/${locale}/`) && !query.next.startsWith("//") && !query.next.includes("\\") ? query.next : "";
  return <AuthForm mode="login" next={next} authError={query.error === "auth"} />;
}
