"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { useStore } from "@/features/cart/store-provider";
import { products } from "@/data/catalogue";
import { Link } from "@/i18n/navigation";

export function CartPage() {
  const locale = useLocale() as "sv" | "en";
  const { cart, removeFromCart, setCartQuantity, clearCart } = useStore();
  const format = (minor: number) => new Intl.NumberFormat(locale === "sv" ? "sv-SE" : "en-SE", { style: "currency", currency: "SEK" }).format(minor / 100);
  const subtotal = cart.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    return sum + (variant?.priceMinor ?? product?.priceMinor ?? 0) * line.quantity;
  }, 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-extrabold">{locale === "sv" ? "Varukorg" : "Shopping cart"}</h1>
      {!cart.length ? (
        <div className="mt-8 rounded-2xl bg-white p-10 text-center">
          <p className="text-zinc-600">{locale === "sv" ? "Varukorgen är tom." : "Your cart is empty."}</p>
          <Link href="/products" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-brand-orange px-5 font-bold text-white">{locale === "sv" ? "Fortsätt handla" : "Continue shopping"}</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="grid gap-3">
            {cart.map((line) => {
              const product = products.find((item) => item.id === line.productId);
              if (!product) return null;
              const variant = product.variants.find((item) => item.id === line.variantId);
              return (
                <div key={`${line.productId}-${line.variantId}`} className="flex gap-4 rounded-2xl bg-white p-4">
                  <Image src={product.images[0]} alt="" width={96} height={96} className="h-24 w-24 rounded-lg object-contain" />
                  <div className="flex-1">
                    <Link href={`/products/${product.slug}`} className="font-bold">{product.name[locale]}</Link>
                    <p className="text-sm text-zinc-500">{variant?.name[locale]}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button type="button" onClick={() => setCartQuantity(line.productId, line.variantId, line.quantity - 1)} className="h-9 w-9 rounded border">−</button>
                      <span>{line.quantity}</span>
                      <button type="button" onClick={() => setCartQuantity(line.productId, line.variantId, line.quantity + 1)} className="h-9 w-9 rounded border">+</button>
                      <button type="button" onClick={() => removeFromCart(line.productId, line.variantId)} className="ml-3 text-sm underline">{locale === "sv" ? "Ta bort" : "Remove"}</button>
                    </div>
                  </div>
                  <p className="font-bold">{format((variant?.priceMinor ?? product.priceMinor) * line.quantity)}</p>
                </div>
              );
            })}
          </div>
          <aside className="h-fit rounded-2xl bg-white p-5">
            <p className="flex justify-between text-lg font-bold"><span>{locale === "sv" ? "Delsumma" : "Subtotal"}</span><span>{format(subtotal)}</span></p>
            <button type="button" onClick={() => { if (window.confirm(locale === "sv" ? "Töm varukorgen?" : "Clear the cart?")) clearCart(); }} className="mt-5 min-h-11 w-full rounded-full border border-zinc-300 font-bold">{locale === "sv" ? "Töm varukorg" : "Clear cart"}</button>
          </aside>
        </div>
      )}
    </main>
  );
}
