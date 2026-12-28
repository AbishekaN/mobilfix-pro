"use client";

import { Suspense } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";

export function StoreFooter() {
  const locale = useLocale() as "sv" | "en";
  const sv = locale === "sv";
  const shop = [
    ["/products", sv ? "Alla produkter" : "All products"],
    ["/products?category=phone-cases", sv ? "Mobilskal" : "Phone cases"],
    ["/products?category=screen-protectors", sv ? "Skärmskydd" : "Screen protectors"],
    ["/products?category=batteries", sv ? "Batterier" : "Batteries"],
    ["/products?category=displays", sv ? "Skärmar" : "Displays"],
    ["/products?category=chargers", sv ? "Laddare" : "Chargers"],
    ["/products?category=cables", sv ? "Kablar" : "Cables"],
    ["/brands", sv ? "Alla märken" : "All brands"],
  ];
  const customer = [
    ["/contact", sv ? "Kontakta oss" : "Contact us"],
    ["/faq", "FAQ"],
    ["/delivery", sv ? "Leverans" : "Delivery"],
    ["/returns", sv ? "Retur och reklamation" : "Returns"],
    ["/request", sv ? "Produktförfrågan" : "Product request"],
  ];
  const repairs = [
    ["/repairs", sv ? "Reparationstjänster" : "Repair services"],
    ["/repairs?service=screen", sv ? "Skärmbyte" : "Screen replacement"],
    ["/repairs?service=battery", sv ? "Batteribyte" : "Battery replacement"],
    ["/repairs?service=charging-port", sv ? "Laddkontakt" : "Charging port"],
  ];

  return (
    <footer className="bg-brand-black text-zinc-300">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-heading text-xl font-bold text-white">MobilFix <span className="text-brand-orange">Pro</span></p>
            <p className="mt-4 max-w-xs text-sm leading-6">{sv ? "Mobiltillbehör, reservdelar och mobilreparation i Borlänge." : "Mobile accessories, spare parts and repairs in Borlänge."}</p>
            <p className="mt-4 text-sm">Borlänge, Sweden</p>
            <div className="mt-4"><Suspense fallback={null}><LanguageSwitcher /></Suspense></div>
          </div>
          <FooterColumn title={sv ? "Handla" : "Shop"} links={shop} />
          <FooterColumn title={sv ? "Kundservice" : "Customer service"} links={customer} />
          <FooterColumn title={sv ? "Reparation" : "Repairs"} links={repairs} />
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 MobilFix Pro. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/about">{sv ? "Om oss" : "About"}</Link>
            <Link href="/image-credits">{sv ? "Bildkrediter" : "Image credits"}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: string[][] }) {
  return (
    <section>
      <h2 className="font-heading font-bold text-white">{title}</h2>
      <nav className="mt-4 grid gap-3 text-sm">
        {links.map(([href, label]) => <Link key={href} href={href} className="hover:text-brand-orange">{label}</Link>)}
      </nav>
    </section>
  );
}
