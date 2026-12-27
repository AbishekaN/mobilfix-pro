"use client";

import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { products } from "@/data/catalogue";
import { StoreHeader } from "./store-header";
import { ProductCard } from "./product-card";

export function Catalogue() {
  const locale = useLocale() as "sv" | "en";
  const params = useSearchParams();
  const router = useRouter();
  const [sort, setSort] = useState(params.get("sort") ?? "featured");
  const category = params.get("category") ?? "";
  const query = params.get("q")?.toLowerCase() ?? "";
  const brand = params.get("brand") ?? "";

  const filtered = useMemo(() => {
    let result = products.filter((product) =>
      (!category || product.category === category) &&
      (!brand || product.brand === brand) &&
      (!query || `${product.name[locale]} ${product.brand} ${product.category} ${product.compatibleDevices.join(" ")}`.toLowerCase().includes(query)),
    );
    if (sort === "price-asc") result = [...result].sort((a, b) => a.priceMinor - b.priceMinor);
    if (sort === "price-desc") result = [...result].sort((a, b) => b.priceMinor - a.priceMinor);
    return result;
  }, [category, brand, query, sort, locale]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.replace(`/products${next.size ? `?${next}` : ""}`);
  }

  const brands = [...new Set(products.map((product) => product.brand))];

  return (
    <div className="min-h-screen bg-zinc-50">
      <StoreHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-extrabold">{locale === "sv" ? "Produkter" : "Products"}</h1>
        <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
          <aside className="h-fit rounded-2xl border border-zinc-200 bg-white p-4">
            <label className="block text-sm font-bold">{locale === "sv" ? "Kategori" : "Category"}
              <select className="mt-2 h-11 w-full rounded-lg border border-zinc-300 px-2" value={category} onChange={(event) => updateParam("category", event.target.value)}>
                <option value="">{locale === "sv" ? "Alla" : "All"}</option>
                {[...new Set(products.map((product) => product.category))].map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label className="mt-4 block text-sm font-bold">{locale === "sv" ? "Varumärke" : "Brand"}
              <select className="mt-2 h-11 w-full rounded-lg border border-zinc-300 px-2" value={brand} onChange={(event) => updateParam("brand", event.target.value)}>
                <option value="">{locale === "sv" ? "Alla" : "All"}</option>
                {brands.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => router.replace("/products")} className="mt-5 min-h-11 w-full rounded-full border border-zinc-300 font-bold">{locale === "sv" ? "Rensa filter" : "Clear filters"}</button>
          </aside>
          <section>
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-500">{filtered.length} {locale === "sv" ? "produkter" : "products"}</p>
              <select value={sort} onChange={(event) => { setSort(event.target.value); updateParam("sort", event.target.value); }} className="h-11 rounded-lg border border-zinc-300 bg-white px-3">
                <option value="featured">{locale === "sv" ? "Utvalda" : "Featured"}</option>
                <option value="price-asc">{locale === "sv" ? "Pris stigande" : "Price ascending"}</option>
                <option value="price-desc">{locale === "sv" ? "Pris fallande" : "Price descending"}</option>
              </select>
            </div>
            {filtered.length ? (
              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">{locale === "sv" ? "Inga produkter matchade filtreringen." : "No products matched your filters."}</div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
