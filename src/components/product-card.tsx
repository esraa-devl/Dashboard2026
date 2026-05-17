import { Link, useNavigate } from "@tanstack/react-router";
import type { Product } from "@/data/catalog";
import { useWishlist } from "@/lib/wishlist";
import { useAuth } from "@/lib/auth";
import { Heart, Star, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

function rememberCurrentListPosition() {
  if (typeof window === "undefined") return;
  const pathname = window.location.pathname.replace(/\/$/, "") || "/";
  if (!["/", "/search", "/products"].includes(pathname)) return;
  sessionStorage.setItem(`lokit:scroll:${pathname}`, String(window.scrollY));
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex text-[var(--color-darky)] text-sm mt-1.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`size-4 ${i <= Math.round(rating) ? "fill-current" : "text-[var(--color-darky)]/30"}`}
        />
      ))}
    </div>
  );
}

export function ProductCard({ product, avgRating }: { product: Product; avgRating?: number }) {
  const { isAuthenticated } = useAuth();
  const { has, toggle } = useWishlist();
  const nav = useNavigate();
  const saved = has(product.id);
  const rating = avgRating ?? 4;

  const onHeart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.message("Sign in to save pieces");
      nav({ to: "/login", search: { redirect: "/products" } });
      return;
    }
    await toggle(product.id);
  };

  return (
    <div className="group bg-white rounded-2xl p-3 shadow-sm hover:shadow-xl transition-all duration-500 border border-transparent hover:border-[var(--color-darky)]/5 relative">
      <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-black/5 flex items-end justify-center p-4">
          <Link
            to="/products/$id"
            params={{ id: product.id }}
            onClick={rememberCurrentListPosition}
            className="w-full bg-white/90 backdrop-blur text-[var(--color-darky)] py-2.5 rounded-lg text-sm font-semibold text-center shadow-lg active:scale-95 transition-all uppercase tracking-widest hover:bg-[var(--color-darky)] hover:text-white font-montserrat"
          >
            Show Details
          </Link>
        </div>

        <button
          onClick={onHeart}
          className="cursor-pointer absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur shadow-sm flex items-center justify-center hover:bg-white transition-colors"
          aria-label="Save"
        >
          <Heart className={`size-[18px] ${saved ? "fill-[var(--color-darky)] text-[var(--color-darky)]" : "text-[var(--color-darky)]"}`} />
        </button>

        <Link
          to="/cart"
          onClick={(e) => e.stopPropagation()}
          className="cursor-pointer absolute top-3 right-14 w-9 h-9 rounded-full bg-white/90 backdrop-blur shadow-sm flex items-center justify-center hover:bg-white transition-colors"
          aria-label="Cart"
        >
          <ShoppingBag className="size-[18px] text-[var(--color-darky)]" />
        </Link>
      </div>

      <div className="mt-4 px-1 space-y-2">
        <div className="flex flex-col xl:flex-row justify-between">
          <div>
            <h3 className="font-montserrat font-semibold text-[var(--color-darky)] text-base lg:text-lg truncate max-w-[150px] uppercase tracking-tight">
              {product.name}
            </h3>
            <p className="text-[var(--color-text-gray)] text-xs font-medium">{product.brandName}</p>
          </div>
          <StarRow rating={rating} />
        </div>

        <div className="flex justify-between items-center pt-2">
          <span className="font-montserrat font-bold text-xl text-[var(--color-darky)]">
            {product.price.toLocaleString()} EGP
          </span>
        </div>
      </div>
    </div>
  );
}
