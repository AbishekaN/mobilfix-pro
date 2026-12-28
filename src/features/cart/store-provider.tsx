"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { products } from "@/data/catalogue";

export type CartLine = { productId: string; variantId: string; quantity: number };

type StoreContextValue = {
  cart: CartLine[];
  wishlist: string[];
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  setCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  toggleWishlist: (productId: string) => void;
  clearCart: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("mobilfix-store") ?? "{}") as {
          cart?: CartLine[];
          wishlist?: string[];
        };
        const validCart = Array.isArray(saved.cart)
          ? saved.cart.filter((line): line is CartLine => {
              if (!line || typeof line.productId !== "string" || typeof line.variantId !== "string" || !Number.isInteger(line.quantity) || line.quantity < 1) return false;
              const product = products.find((item) => item.id === line.productId);
              return Boolean(product?.variants.some((variant) => variant.id === line.variantId));
            }).map((line) => ({ ...line, quantity: Math.min(line.quantity, 99) }))
          : [];
        const validWishlist = Array.isArray(saved.wishlist)
          ? [...new Set(saved.wishlist.filter((id): id is string => typeof id === "string" && products.some((product) => product.id === id)))]
          : [];
        setCart(validCart);
        setWishlist(validWishlist);
      } catch {
        setCart([]);
        setWishlist([]);
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("mobilfix-store", JSON.stringify({ cart, wishlist }));
  }, [cart, wishlist, hydrated]);

  const value = useMemo<StoreContextValue>(() => ({
    cart,
    wishlist,
    addToCart(productId, variantId, quantity = 1) {
      setCart((lines) => {
        const found = lines.find((line) => line.productId === productId && line.variantId === variantId);
        return found
          ? lines.map((line) => line === found ? { ...line, quantity: line.quantity + quantity } : line)
          : [...lines, { productId, variantId, quantity }];
      });
    },
    removeFromCart(productId, variantId) {
      setCart((lines) => lines.filter((line) => !(line.productId === productId && line.variantId === variantId)));
    },
    setCartQuantity(productId, variantId, quantity) {
      setCart((lines) => quantity <= 0
        ? lines.filter((line) => !(line.productId === productId && line.variantId === variantId))
        : lines.map((line) => line.productId === productId && line.variantId === variantId ? { ...line, quantity } : line));
    },
    toggleWishlist(productId) {
      setWishlist((ids) => ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]);
    },
    clearCart() {
      setCart([]);
    },
  }), [cart, wishlist]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used within StoreProvider");
  return store;
}
