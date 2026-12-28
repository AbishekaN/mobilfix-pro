"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { StoreHeader } from "./store-header";
import { categories, products } from "@/data/catalogue";
import { phoneBrands } from "@/data/devices";
import { ProductCard } from "./product-card";

export function HomeLanding() {
  const locale = useLocale() as "sv" | "en";
  const t = useTranslations("storefront");
  const featured = products.filter((product) => product.featured).slice(0, 10);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [devicePreferencesRestored, setDevicePreferencesRestored] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const curatedBrands = ["apple", "samsung", "google", "xiaomi", "oneplus", "sony", "motorola", "huawei"];
  const models = phoneBrands.find((item) => item.id === brand)?.models ?? [];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("mobilfix-device") ?? "{}") as { brand?: string; model?: string };
        const savedBrand = phoneBrands.find((item) => item.id === saved.brand);
        if (savedBrand) {
          const savedModel = savedBrand.models.find((item) => item.name === saved.model);
          setBrand(savedBrand.id);
          setModel(savedModel?.name ?? "");
        }
      } catch {
        localStorage.removeItem("mobilfix-device");
      } finally {
        setDevicePreferencesRestored(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!devicePreferencesRestored) return;
    localStorage.setItem("mobilfix-device", JSON.stringify({ brand, model }));
  }, [brand, model, devicePreferencesRestored]);

  return (
    <div className="min-h-screen bg-white">
      <StoreHeader />
      <main>
        <section className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
            <article className="relative min-h-[360px] overflow-hidden rounded-2xl bg-brand-orange p-8 sm:p-12">
              <div className="relative z-10 max-w-lg">
                <p className="text-sm font-bold uppercase tracking-widest">{t("chargingEyebrow")}</p>
                <h1 className="mt-3 font-heading text-4xl font-extrabold leading-tight sm:text-6xl">{t("heroChargingTitle")}</h1>
                <a href={`/${locale}/products?category=chargers`} className="mt-8 inline-flex min-h-11 items-center rounded-full bg-brand-black px-5 font-bold text-white">{t("shopChargers")}</a>
              </div>
              <Image src="/images/categories/chargers.webp" alt={locale === "sv" ? "USB-C-laddningsprodukter" : "USB-C charging products"} width={560} height={560} priority className="absolute bottom-0 right-0 h-[85%] w-[48%] object-contain" />
            </article>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <article className="relative min-h-[172px] overflow-hidden rounded-2xl bg-brand-black p-6 text-white">
                <h2 className="max-w-xs font-heading text-2xl font-bold">{t("heroPartsTitle")}</h2>
                <a href={`/${locale}/products?category=spare-parts`} className="mt-5 inline-block text-sm font-bold text-brand-orange">{t("exploreParts")} →</a>
              </article>
              <article className="relative min-h-[172px] overflow-hidden rounded-2xl bg-brand-grey p-6">
                <h2 className="max-w-xs font-heading text-2xl font-bold">{t("heroProtectionTitle")}</h2>
                <a href={`/${locale}/products?category=phone-cases`} className="mt-5 inline-block text-sm font-bold text-brand-orange">{t("shopProtection")} →</a>
              </article>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">{t("shopCategory")}</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {categories.map((category) => (
              <a key={category.slug} href={`/${locale}/products?category=${category.slug}`} className="group rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-orange hover:shadow-xl">
                <div className="grid aspect-square place-items-center overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50 p-3">
                  <Image src={category.image} alt="" width={360} height={360} className="h-full w-full object-contain transition duration-300 group-hover:scale-105" />
                </div>
                <span className="mt-4 block font-heading text-sm font-bold sm:text-base">{category.name[locale]}</span>
              </a>
            ))}
          </div>
          <p className="mt-5 text-xs leading-5 text-zinc-500">
            {locale === "sv" ? "Kategorifotografier från" : "Category photography sources:"}{" "}
            <a className="underline" href="https://commons.wikimedia.org/wiki/File:Li-Po_Battery_from_an_iPhone_4.jpg" rel="noreferrer">Paowee</a>,{" "}
            <a className="underline" href="https://commons.wikimedia.org/wiki/File:IPhone_5s_%28model_A1457%29_-_display_part_separated-4819.jpg" rel="noreferrer">Raimond Spekking</a>,{" "}
            <a className="underline" href="https://commons.wikimedia.org/wiki/File:Wiki_application01.jpg" rel="noreferrer">JON bar Smith</a>{" "}
            · <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noreferrer">CC BY-SA 4.0</a>
            {" "}· {locale === "sv" ? "nedskalade och konverterade till WebP" : "resized and converted to WebP"}.
          </p>
        </section>

        <section className="bg-brand-grey/70 py-12">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-extrabold">{locale === "sv" ? "Hitta rätt tillbehör till din mobil" : "Find the right accessories for your phone"}</h2>
            <div className="mt-5 grid gap-3 rounded-2xl bg-white p-5 md:grid-cols-3">
              <select value={brand} onChange={(event) => { setBrand(event.target.value); setModel(""); }} className="h-12 rounded-lg border border-zinc-300 px-3">
                <option value="">1 · {locale === "sv" ? "Välj märke" : "Select brand"}</option>
                {(showAllBrands ? phoneBrands : phoneBrands.filter((item) => curatedBrands.includes(item.id))).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <select value={model} onChange={(event) => setModel(event.target.value)} disabled={!brand} className="h-12 rounded-lg border border-zinc-300 px-3 disabled:bg-zinc-100">
                <option value="">2 · {locale === "sv" ? "Välj modell" : "Select model"}</option>
                {models.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
              </select>
              <a href={`/${locale}/products${model ? `?q=${encodeURIComponent(model)}` : ""}`} className={`grid h-12 place-items-center rounded-full font-bold text-white ${model ? "bg-brand-orange" : "pointer-events-none bg-zinc-300"}`}>
                3 · {locale === "sv" ? "Visa produkter" : "View products"}
              </a>
            </div>
            <button type="button" onClick={() => setShowAllBrands((value) => !value)} className="mt-3 text-sm font-bold text-brand-orange underline">
              {showAllBrands ? (locale === "sv" ? "Visa utvalda märken" : "Show curated brands") : (locale === "sv" ? "Visa alla märken" : "View all brands")}
            </button>
          </div>
        </section>

        <section className="bg-zinc-50 py-12">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between">
              <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">{t("featured")}</h2>
              <a href={`/${locale}/products`} className="font-bold text-brand-orange">{t("viewAll")} →</a>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
              {featured.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1440px] gap-5 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8">
          <article className="rounded-3xl bg-brand-orange p-8"><h2 className="font-heading text-3xl font-bold">{t("chargingEssentials")}</h2><a href={`/${locale}/products?category=chargers`} className="mt-6 inline-block font-bold">{t("shopNow")} →</a></article>
          <article className="rounded-3xl bg-brand-yellow p-8"><h2 className="font-heading text-3xl font-bold">{t("protection")}</h2><a href={`/${locale}/products?category=screen-protectors`} className="mt-6 inline-block font-bold">{t("shopNow")} →</a></article>
        </section>

        <section className="bg-brand-black text-white">
          <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8">
            <div><p className="text-brand-orange font-bold">{t("repairEyebrow")}</p><h2 className="mt-3 font-heading text-3xl font-bold">{t("repairTitle")}</h2></div>
            <div className="flex items-end"><a href={`/${locale}/repairs`} className="inline-flex min-h-11 items-center rounded-full bg-brand-orange px-5 font-bold">{t("repairLink")} →</a></div>
          </div>
        </section>
      </main>
    </div>
  );
}
