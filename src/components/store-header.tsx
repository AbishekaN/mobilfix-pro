"use client";

import { Suspense, useMemo, useState } from "react";
import Image from "next/image";
import { Heart, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { BrandLogo } from "./brand-logo";
import { LanguageSwitcher } from "./language-switcher";
import { useStore } from "@/features/cart/store-provider";
import { products } from "@/data/catalogue";
import { AccountMenu } from "@/components/auth/account-menu";

function HeaderContent() {
  const locale = useLocale() as "sv" | "en";
  const t = useTranslations("store");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cart, wishlist, removeFromCart, setCartQuantity, toggleWishlist, addToCart } = useStore();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<"cart" | "wishlist" | null>(null);

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return products.filter((product) =>
      `${product.name[locale]} ${product.brand} ${product.category}`.toLowerCase().includes(normalized),
    ).slice(0, 5);
  }, [query, locale]);

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <>
      <div className="bg-brand-black text-white">
        <div className="mx-auto flex min-h-8 max-w-[1440px] items-center justify-center gap-2 px-4 text-center text-xs font-semibold sm:text-sm">
          <span className="text-brand-orange">●</span>
          <span>{t("announcement")}</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="grid min-h-16 grid-cols-[44px_1fr_44px] items-center gap-2 lg:grid-cols-[220px_minmax(320px,1fr)_auto]">
            <button type="button" className="grid h-11 w-11 place-items-center lg:hidden" aria-label={t("menu")} onClick={() => setMenuOpen(true)}>
              <Menu />
            </button>
            <BrandLogo />
            <form onSubmit={submitSearch} className="relative hidden lg:block">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("searchPlaceholder")}
                className="h-11 w-full rounded-full border border-zinc-300 bg-zinc-50 pl-12 pr-4"
              />
              {suggestions.length > 0 && (
                <div className="absolute inset-x-0 top-12 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl">
                  {suggestions.map((product) => (
                    <button key={product.id} type="button" onClick={() => router.push(`/products/${product.slug}`)} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-zinc-100">
                      {product.name[locale]}
                    </button>
                  ))}
                </div>
              )}
            </form>
            <div className="flex items-center justify-end gap-1">
              <div className="hidden xl:block"><LanguageSwitcher /></div>
              <AccountMenu />
              <button type="button" aria-label={t("wishlist")} onClick={() => router.push("/wishlist")} className="relative grid h-11 w-11 place-items-center">
                <Heart />
                {wishlist.length > 0 && <span className="absolute right-0 top-0 rounded-full bg-brand-orange px-1.5 text-xs text-white">{wishlist.length}</span>}
              </button>
              <button type="button" aria-label={t("cart")} onClick={() => router.push("/cart")} className="relative grid h-11 w-11 place-items-center">
                <ShoppingCart />
                {cartCount > 0 && <span className="absolute right-0 top-0 rounded-full bg-brand-orange px-1.5 text-xs text-white">{cartCount}</span>}
              </button>
            </div>
          </div>
          <form onSubmit={submitSearch} className="relative pb-3 lg:hidden">
            <Search className="absolute left-4 top-[18px] h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} className="h-11 w-full rounded-full border border-zinc-300 bg-zinc-50 pl-12 pr-4" />
          </form>
        </div>
        <nav className="hidden bg-brand-black text-white lg:block" aria-label={t("categories")}>
          <div className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-6">
            {[["products", t("allProducts")], ["phone-cases", t("phoneCases")], ["screen-protectors", t("screenProtectors")], ["batteries", t("batteries")], ["displays", t("displays")], ["chargers", t("chargers")], ["cables", t("cables")], ["spare-parts", t("spareParts")], ["repairs", t("repairs")]].map(([href, label]) => (
              <button key={href} type="button" onClick={() => router.push(href === "products" ? "/products" : href === "repairs" ? "/repairs" : `/products?category=${href}`)} className="shrink-0 px-3 py-3 text-sm hover:bg-brand-orange">
                {label}
              </button>
            ))}
          </div>
        </nav>
      </header>
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/40" role="presentation" onMouseDown={() => setMenuOpen(false)}>
          <aside className="h-full w-[85%] max-w-sm bg-white p-5" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between"><BrandLogo /><button type="button" onClick={() => setMenuOpen(false)} aria-label={t("close")}><X /></button></div>
            <div className="mt-6"><LanguageSwitcher /></div>
            <nav className="mt-6 grid gap-2">
              {[
                ["products", t("allProducts")],
                ["phone-cases", t("phoneCases")],
                ["screen-protectors", t("screenProtectors")],
                ["batteries", t("batteries")],
                ["displays", t("displays")],
                ["chargers", t("chargers")],
                ["cables", t("cables")],
                ["spare-parts", t("spareParts")],
                ["repairs", t("repairs")],
              ].map(([key, label]) => (
                <button key={key} type="button" onClick={() => { setMenuOpen(false); router.push(key === "products" ? "/products" : key === "repairs" ? "/repairs" : `/products?category=${key}`); }} className="rounded-lg px-3 py-3 text-left font-bold hover:bg-zinc-100">{label}</button>
              ))}
            </nav>
          </aside>
        </div>
      )}
      {panel && (
        <div className="fixed inset-0 z-50 bg-black/40" onMouseDown={() => setPanel(null)}>
          <aside className="ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-5" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl font-bold">{panel === "cart" ? t("cart") : t("wishlist")}</h2>
              <button type="button" onClick={() => setPanel(null)} aria-label={t("close")}><X /></button>
            </div>
            {panel === "cart" ? (
              cart.length ? (
                <div className="mt-6 grid gap-4">
                  {cart.map((line) => {
                    const product = products.find((item) => item.id === line.productId);
                    if (!product) return null;
                    return (
                      <div key={`${line.productId}-${line.variantId}`} className="flex gap-3 border-b pb-4">
                        <Image src={product.images[0]} alt="" width={80} height={80} className="h-20 w-20 rounded-lg bg-zinc-50 object-contain" />
                        <div className="flex-1">
                          <p className="font-bold">{product.name[locale]}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <button type="button" onClick={() => setCartQuantity(line.productId, line.variantId, line.quantity - 1)} className="h-9 w-9 rounded border">−</button>
                            <span>{line.quantity}</span>
                            <button type="button" onClick={() => setCartQuantity(line.productId, line.variantId, line.quantity + 1)} className="h-9 w-9 rounded border">+</button>
                          </div>
                        </div>
                        <button type="button" onClick={() => removeFromCart(line.productId, line.variantId)} aria-label="Remove" className="text-sm text-zinc-500">×</button>
                      </div>
                    );
                  })}
                  <p className="font-heading text-xl font-bold">
                    {locale === "sv" ? "Delsumma" : "Subtotal"}: {new Intl.NumberFormat(locale === "sv" ? "sv-SE" : "en-SE", { style: "currency", currency: "SEK" }).format(cart.reduce((sum, line) => sum + (products.find((p) => p.id === line.productId)?.priceMinor ?? 0) * line.quantity / 100, 0))}
                  </p>
                </div>
              ) : <p className="mt-8 text-zinc-500">{locale === "sv" ? "Varukorgen är tom." : "Your cart is empty."}</p>
            ) : (
              wishlist.length ? (
                <div className="mt-6 grid gap-3">
                  {wishlist.map((id) => {
                    const product = products.find((item) => item.id === id);
                    if (!product) return null;
                    return (
                      <div key={id} className="flex items-center gap-3 border-b pb-3">
                        <Image src={product.images[0]} alt="" width={64} height={64} className="h-16 w-16 rounded bg-zinc-50 object-contain" />
                        <p className="flex-1 font-bold">{product.name[locale]}</p>
                        <button type="button" onClick={() => { addToCart(product.id, product.variants[0].id); toggleWishlist(product.id); }} className="rounded-full bg-brand-orange px-3 py-2 text-sm font-bold text-white">+</button>
                      </div>
                    );
                  })}
                </div>
              ) : <p className="mt-8 text-zinc-500">{locale === "sv" ? "Önskelistan är tom." : "Your wishlist is empty."}</p>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

export function StoreHeader() {
  return (
    <Suspense fallback={<div className="h-[100px] bg-brand-black" />}>
      <HeaderContent />
    </Suspense>
  );
}
