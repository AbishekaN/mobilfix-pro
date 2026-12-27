"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { productId: string; variantId: string; quantity: number };

type StoreContextValue = {
  cart: CartLine[];
  wishlist: string[];
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  setCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  toggleWishlist: (productId: string) => void;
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
        setCart(Array.isArray(saved.cart) ? saved.cart : []);
        setWishlist(Array.isArray(saved.wishlist) ? saved.wishlist : []);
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
  }), [cart, wishlist]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used within StoreProvider");
  return store;
}
