import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { routing } from "@/i18n/routing";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!routing.locales.some((item) => item === locale)) notFound();
  return <AuthForm mode="register" />;
}
