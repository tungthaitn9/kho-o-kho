"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  sku: string;
  slug: string;
  name: string;
  label: string;
  price: number;
  accent: string;
  qty: number;
};

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  clear: () => void;
  /** Vị trí icon giỏ hàng — dùng cho hiệu ứng "bay vào giỏ" */
  bump: number;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "kal-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc localStorage chỉ có ở client
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const add: Ctx["add"] = useCallback(
    (item, qty = 1) => {
      setItems((prev) => {
        const found = prev.find((i) => i.sku === item.sku);
        const next = found
          ? prev.map((i) => (i.sku === item.sku ? { ...i, qty: Math.min(99, i.qty + qty) } : i))
          : [...prev, { ...item, qty }];
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
      setBump((b) => b + 1);
    },
    [],
  );

  const setQty = useCallback(
    (sku: string, qty: number) =>
      persist(qty <= 0 ? items.filter((i) => i.sku !== sku) : items.map((i) => (i.sku === sku ? { ...i, qty } : i))),
    [items, persist],
  );

  const value = useMemo<Ctx>(
    () => ({
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.qty * i.price, 0),
      add,
      setQty,
      clear: () => persist([]),
      bump,
    }),
    [items, add, setQty, persist, bump],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart phải nằm trong <CartProvider>");
  return ctx;
}
