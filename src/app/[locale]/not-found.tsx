import { getTranslations } from "next-intl/server";
import Link from "next/link";

export default async function LocaleNotFound() {
  const t = await getTranslations("home");
  return (
    <main className="mx-auto grid min-h-[70vh] max-w-xl place-items-center px-6 text-center">
      <div>
        <h1 className="font-heading text-4xl font-bold">{t("notFoundTitle")}</h1>
        <p className="mt-4 text-zinc-600">{t("notFoundDescription")}</p>
        <Link className="mt-8 inline-block rounded-full bg-brand-orange px-5 py-3 font-bold text-white" href="/sv">
          {t("backHome")}
        </Link>
      </div>
    </main>
  );
}
