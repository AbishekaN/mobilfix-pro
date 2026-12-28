"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { useStore } from "@/features/cart/store-provider";
import { products } from "@/data/catalogue";
import { Link } from "@/i18n/navigation";

export function WishlistPage() {
  const locale = useLocale() as "sv" | "en";
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const items = products.filter((product) => wishlist.includes(product.id));
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-extrabold">{locale === "sv" ? "Önskelista" : "Wishlist"}</h1>
      {!items.length ? <p className="mt-8 rounded-2xl bg-white p-10 text-center text-zinc-600">{locale === "sv" ? "Önskelistan är tom." : "Your wishlist is empty."}</p> : (
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <article key={product.id} className="rounded-2xl bg-white p-4">
              <Link href={`/products/${product.slug}`}><Image src={product.images[0]} alt={product.name[locale]} width={300} height={300} className="aspect-square w-full object-contain" /></Link>
              <h2 className="mt-3 font-bold"><Link href={`/products/${product.slug}`}>{product.name[locale]}</Link></h2>
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={() => addToCart(product.id, product.variants[0].id)} className="min-h-11 flex-1 rounded-full bg-brand-orange font-bold text-white">{locale === "sv" ? "Lägg i varukorg" : "Add to cart"}</button>
                <button type="button" onClick={() => toggleWishlist(product.id)} className="min-h-11 rounded-full border px-4">{locale === "sv" ? "Ta bort" : "Remove"}</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
