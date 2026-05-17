import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Wishlist, type WishlistResponse } from "@/lib/lokit-api";
import { Heart } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account/wishlist")({
  component: WishlistPage,
});

function WishlistPage() {
  const [items, setItems] = useState<WishlistResponse[] | null>(null);

  useEffect(() => {
    Wishlist.list().then(setItems).catch(() => setItems([]));
  }, []);

  if (items === null) return <p className="text-sm text-[var(--color-text-gray)] font-montserrat">Loading…</p>;
  if (items.length === 0)
    return (
      <div className="rounded-[14px] border border-dashed border-[#212A2F33] p-12 text-center font-montserrat">
        <Heart className="size-10 mx-auto text-[var(--color-text-gray)] mb-3" />
        <p className="text-[14px] text-[var(--color-text-gray)]">Nothing saved yet. Tap the heart on any piece.</p>
        <Link to="/search" className="mt-5 inline-block bg-[var(--color-darky)] text-white rounded-[10px] px-5 py-2.5 text-[13px] font-medium hover:opacity-90 transition">
          Browse Pieces
        </Link>
      </div>
    );

  return (
    <div className="font-montserrat">
      <h2 className="font-cormorant text-[28px] text-[var(--color-darky)] mb-5">Wishlist</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {items.map((w) => (
          <Link
            key={w.id}
            to="/products/$id"
            params={{ id: String(w.productId) }}
            className="group block rounded-[14px] border border-[#212A2F1F] p-4 hover:border-[var(--color-darky)] hover:shadow-[--shadow-home-brand] transition"
          >
            <div className="text-[14px] font-medium text-[var(--color-darky)] truncate">{w.productName}</div>
            <div className="text-[12px] text-[var(--color-text-gray)] mt-1">{w.brandName}</div>
            <div className="mt-2 text-[11px] uppercase tracking-wider text-[var(--color-text-gray)]">{w.categoryName}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
