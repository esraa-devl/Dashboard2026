import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  variantId: number;
  name: string;
  brandName: string;
  image: string;
  price: number;
  size: string;
  color: string;
  qty: number;
};

type State = {
  items: CartItem[];
  open: boolean;
  outOfStock: number[]; // variantIds that the backend rejected
  setOpen: (v: boolean) => void;
  add: (i: Omit<CartItem, "qty"> & { qty?: number }) => void;
  remove: (variantId: number) => void;
  setQty: (variantId: number, qty: number) => void;
  clear: () => void;
  markOutOfStock: (variantIds: number[]) => void;
  clearOutOfStock: () => void;
};

export const useCart = create<State>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      outOfStock: [],
      setOpen: (v) => set({ open: v }),
      add: (i) =>
        set((s) => {
          const existing = s.items.find((x) => x.variantId === i.variantId);
          if (existing) {
            return {
              items: s.items.map((x) =>
                x.variantId === i.variantId ? { ...x, qty: x.qty + (i.qty ?? 1) } : x,
              ),
              open: true,
              outOfStock: s.outOfStock.filter((id) => id !== i.variantId),
            };
          }
          return {
            items: [...s.items, { ...i, qty: i.qty ?? 1 }],
            open: true,
            outOfStock: s.outOfStock.filter((id) => id !== i.variantId),
          };
        }),
      remove: (variantId) =>
        set((s) => ({
          items: s.items.filter((x) => x.variantId !== variantId),
          outOfStock: s.outOfStock.filter((id) => id !== variantId),
        })),
      setQty: (variantId, qty) =>
        set((s) => ({
          items: s.items.map((x) =>
            x.variantId === variantId ? { ...x, qty: Math.max(1, qty) } : x,
          ),
          outOfStock: s.outOfStock.filter((id) => id !== variantId),
        })),
      clear: () => set({ items: [], outOfStock: [] }),
      markOutOfStock: (variantIds) =>
        set((s) => ({
          outOfStock: Array.from(new Set([...s.outOfStock, ...variantIds])),
        })),
      clearOutOfStock: () => set({ outOfStock: [] }),
    }),
    { name: "lokit_cart_v2" },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((a, b) => a + b.qty, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((a, b) => a + b.qty * b.price, 0);
