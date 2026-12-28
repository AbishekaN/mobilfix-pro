"use client";

import Image from "next/image";
import { Heart, Minus, Plus } from "lucide-react";
import { useLocale } from "next-intl";
import { useState } from "react";
import type { Product } from "@/types/product";
import { useStore } from "@/features/cart/store-provider";
import { StoreHeader } from "./store-header";

export function ProductDetails({ product, related }: { product: Product; related: Product[] }) {
  const locale = useLocale() as "sv" | "en";
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const variant = product.variants.find((item) => item.id === variantId) ?? product.variants[0];
  const saved = wishlist.includes(product.id);
  const formatPrice = (minor: number) => new Intl.NumberFormat(locale === "sv" ? "sv-SE" : "en-SE", {
    style: "currency",
    currency: "SEK",
  }).format(minor / 100);

  return (
    <div className="min-h-screen bg-white">
      <StoreHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-zinc-500">
          <a href={`/${locale}/products`}>{locale === "sv" ? "Produkter" : "Products"}</a> / {product.name[locale]}
        </nav>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)]">
          <section>
            <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-zinc-50">
              <Image src={product.images[imageIndex] ?? product.images[0]} alt={product.name[locale]} width={900} height={900} priority className="h-full w-full object-contain p-8" />
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto">
                {product.images.map((image, index) => (
                  <button key={image} type="button" onClick={() => setImageIndex(index)} aria-label={`${locale === "sv" ? "Visa bild" : "View image"} ${index + 1}`} className={`h-20 w-20 shrink-0 rounded-xl border bg-zinc-50 ${index === imageIndex ? "border-brand-orange" : "border-zinc-200"}`}>
                    <Image src={image} alt="" width={80} height={80} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </section>
          <section>
            <p className="text-sm font-bold uppercase tracking-widest text-brand-orange">{product.brand}</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">{product.name[locale]}</h1>
            <p className="mt-2 text-sm text-zinc-500">SKU: {variant?.sku ?? product.sku}</p>
            <p className="mt-5 font-heading text-3xl font-extrabold">{formatPrice(variant?.priceMinor ?? product.priceMinor)}</p>
            <p className="mt-5 leading-7 text-zinc-600">{product.description[locale]}</p>
            {product.variants.length > 1 && (
              <label className="mt-6 block text-sm font-bold">
                {locale === "sv" ? "Variant" : "Variant"}
                <select value={variantId} onChange={(event) => setVariantId(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-zinc-300 px-3">
                  {product.variants.map((item) => <option key={item.id} value={item.id}>{item.name[locale]} · {formatPrice(item.priceMinor)}</option>)}
                </select>
              </label>
            )}
            <div className="mt-6 flex items-center gap-3">
              <div className="flex h-12 items-center rounded-full border border-zinc-300">
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label={locale === "sv" ? "Minska antal" : "Decrease quantity"} className="grid h-12 w-12 place-items-center"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-bold">{quantity}</span>
                <button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label={locale === "sv" ? "Öka antal" : "Increase quantity"} className="grid h-12 w-12 place-items-center"><Plus className="h-4 w-4" /></button>
              </div>
              <button type="button" onClick={() => variant && addToCart(product.id, variant.id, quantity)} className="min-h-12 flex-1 rounded-full bg-brand-orange px-5 font-bold text-white">
                {locale === "sv" ? "Lägg i varukorg" : "Add to cart"}
              </button>
              <button type="button" onClick={() => toggleWishlist(product.id)} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved} className={`grid h-12 w-12 place-items-center rounded-full border ${saved ? "border-brand-orange text-brand-orange" : "border-zinc-300"}`}>
                <Heart fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="mt-8 rounded-2xl bg-zinc-50 p-5">
              <h2 className="font-heading font-bold">{locale === "sv" ? "Kompatibilitet" : "Compatibility"}</h2>
              <p className="mt-2 text-sm text-zinc-600">{product.compatibleDevices.join(", ")}</p>
              <p className="mt-3 text-xs text-zinc-500">{locale === "sv" ? "Kompatibilitet ej bekräftad för utvecklingsprodukter." : "Compatibility is not confirmed for development products."}</p>
            </div>
          </section>
        </div>
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="font-heading text-2xl font-extrabold">{locale === "sv" ? "Relaterade produkter" : "Related products"}</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              {related.map((item) => (
                <a key={item.id} href={`/${locale}/products/${item.slug}`} className="rounded-2xl border border-zinc-200 p-4">
                  <Image src={item.images[0]} alt={item.name[locale]} width={300} height={300} className="aspect-square w-full object-contain" />
                  <p className="mt-3 font-bold">{item.name[locale]}</p>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
