"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("navigation");

  function switchLocale(nextLocale: "sv" | "en") {
    const query = searchParams.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { locale: nextLocale });
  }

  return (
    <div className="flex items-center rounded-full border border-zinc-200 bg-white p-1" aria-label={t("language")}>
      <button
        type="button"
        onClick={() => switchLocale("sv")}
        aria-current={locale === "sv" ? "page" : undefined}
        aria-label={t("switchToSwedish")}
        className={`min-h-11 rounded-full px-3 text-sm font-bold ${locale === "sv" ? "bg-brand-black text-white" : "text-zinc-600"}`}
      >
        SV
      </button>
      <button
        type="button"
        onClick={() => switchLocale("en")}
        aria-current={locale === "en" ? "page" : undefined}
        aria-label={t("switchToEnglish")}
        className={`min-h-11 rounded-full px-3 text-sm font-bold ${locale === "en" ? "bg-brand-black text-white" : "text-zinc-600"}`}
      >
        EN
      </button>
    </div>
  );
}
