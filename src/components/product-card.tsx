"use client";

import Image from "next/image";
import { Heart } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/types/product";
import { useStore } from "@/features/cart/store-provider";

export function ProductCard({ product }: { product: Product }) {
  const locale = useLocale() as "sv" | "en";
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const saved = wishlist.includes(product.id);

  return (
    <article className="group flex min-h-[420px] flex-col rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-xl bg-zinc-50">
        <Link href={`/products/${product.slug}`} aria-label={product.name[locale]} className="h-full w-full">
          <Image src={product.images[0]} alt={product.name[locale]} width={400} height={400} className="h-full w-full object-contain p-5 transition duration-300 group-hover:scale-105" />
        </Link>
        <button type="button" onClick={() => toggleWishlist(product.id)} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved} className={`absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white shadow ${saved ? "text-brand-orange" : "text-brand-black"}`}>
          <Heart fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      {product.brand && <p className="mt-4 text-xs font-bold uppercase tracking-wider text-zinc-500">{product.brand}</p>}
      <h3 className="mt-1 font-heading font-bold"><Link href={`/products/${product.slug}`}>{product.name[locale]}</Link></h3>
      <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{product.compatibleDevices.join(", ")}</p>
      <p className="mt-auto pt-4 text-lg font-extrabold">{new Intl.NumberFormat(locale === "sv" ? "sv-SE" : "en-SE", { style: "currency", currency: "SEK" }).format(product.priceMinor / 100)}</p>
      <button type="button" onClick={() => addToCart(product.id, product.variants[0].id)} className="mt-3 min-h-11 rounded-full bg-brand-orange px-4 font-bold text-white">
        {locale === "sv" ? "Lägg i varukorg" : "Add to cart"}
      </button>
    </article>
  );
}
