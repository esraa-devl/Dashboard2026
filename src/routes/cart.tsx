import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCart, cartSubtotal } from "@/lib/cart";
import { TopSection } from "@/components/top-section";
import { Minus, Plus, X } from "lucide-react";

const FIXED_TAX = 45;

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "My Cart — LOKIT" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, outOfStock } = useCart();
  const nav = useNavigate();
  const oosSet = new Set(outOfStock);
  const hasOos = items.some((i) => oosSet.has(i.variantId));
  const availableItems = items.filter((i) => !oosSet.has(i.variantId));
  const subtotal = cartSubtotal(availableItems);
  const tax = FIXED_TAX;
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (items.length === 0 || hasOos) return;
    nav({ to: "/checkout" });
  };

  return (
    <div className="flex flex-col min-h-screen gap-15 items-center" style={{ fontFamily: "var(--font-montserrat)" }}>
      <TopSection name="My Cart" crrName="Cart" path="cart" />

      <main className="container grow flex flex-col lg:flex-row gap-15 xl:gap-22 xl:px-25 xl:pb-25 p-5">
        <div className="flex flex-col gap-11 w-full">
          <h1 className="w-full font-cormorant text-[var(--color-darky)] text-[32px] py-4 border-b-2 border-[var(--color-darky)]/20">
            Your cart
          </h1>

          {hasOos && (
            <div className="border border-red-300 bg-red-50 text-red-700 text-xs rounded-[10px] px-3 py-2">
              Some items are out of stock. Remove them to proceed to checkout.
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-10 text-center rounded-[14px] border border-dashed border-[#212A2F33]">
              <h1 className="tracking-wide font-cormorant text-[var(--color-darky)] text-[24px]">
                Go! Add some products to cart
              </h1>
              <Link
                to="/search"
                className="inline-block mt-6 bg-[var(--color-darky)] text-white px-8 py-3 rounded-[10px] hover:opacity-90 transition text-[13px] font-medium"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const isOos = oosSet.has(item.variantId);
              return (
                <div
                  key={item.variantId}
                  className={`flex flex-col md:flex-row gap-7 justify-between md:items-center p-1 pt-6 md:pt-7 text-[var(--color-darky)] font-medium ${isOos ? "opacity-70" : ""}`}
                >
                  <div className="flex flex-col gap-2 items-start md:w-56">
                    <div className="w-20 h-20 md:w-24 md:h-24 shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 items-start">
                      <h1 className="text-[14px] md:text-[16px] line-clamp-2">{item.name}</h1>
                      {isOos && (
                        <span className="text-[10px] uppercase tracking-wider bg-red-500 text-white px-1.5 py-0.5 rounded">
                          Out of stock
                        </span>
                      )}
                      <div className="flex justify-center items-center gap-2 text-[#5C5F6A] font-medium text-[12px] capitalize">
                        <span>color: {item.color}</span>
                        <span className="w-3 h-px bg-[#5C5F6A]" />
                        <span>size: {item.size}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <span className="text-[14px] font-medium">
                      {item.price.toLocaleString()} EGP
                    </span>
                    <div className="flex justify-center items-center gap-4">
                      <div className="flex justify-center items-center gap-5 p-3 rounded-sm border border-[#F6F6F6]">
                        <button onClick={() => setQty(item.variantId, item.qty - 1)} aria-label="Decrease">
                          <Minus className="text-[var(--color-darky)]/70 size-4 cursor-pointer" />
                        </button>
                        <span className="text-[var(--color-darky)]/70 text-[16px] w-6 text-center">{item.qty}</span>
                        <button onClick={() => setQty(item.variantId, item.qty + 1)} aria-label="Increase">
                          <Plus className="text-[var(--color-darky)]/70 size-4 cursor-pointer" />
                        </button>
                      </div>
                      <button
                        onClick={() => remove(item.variantId)}
                        className="w-10 h-10 rounded-sm bg-[#F6F6F6] flex justify-center items-center text-[#5C5F6A] cursor-pointer"
                        aria-label="Remove"
                      >
                        <X className="size-5 font-bold" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="rounded-[14px] border border-[#212A2F1F] pb-8 px-6 flex flex-col gap-9 h-fit min-w-[260px] bg-white shadow-[--shadow-home-brand]">
          <h1 className="w-full font-cormorant text-[var(--color-darky)] text-[24px] py-4">
            Order Summary
          </h1>
          <div className="flex flex-col gap-3 pb-6 border-b border-[var(--color-darky)]/15">
            <div className="flex justify-between items-center text-[14px] font-medium capitalize">
              <span className="text-[var(--color-text-gray)]">Subtotal</span>
              <span className="text-[var(--color-darky)]">{subtotal.toLocaleString()} EGP</span>
            </div>
            <div className="flex justify-between items-center text-[14px] font-medium capitalize">
              <span className="text-[var(--color-text-gray)]">Shipping:</span>
              <span className="text-[var(--color-darky)]">Free</span>
            </div>
            <div className="flex justify-between items-center text-[14px] font-medium capitalize">
              <span className="text-[var(--color-text-gray)]">Tax:</span>
              <span className="text-[var(--color-darky)]">{tax.toLocaleString()} EGP</span>
            </div>
          </div>
          <div className="flex justify-between items-center text-[15px] font-semibold capitalize text-[var(--color-darky)]">
            <span>Total</span>
            <span>{total.toLocaleString()} EGP</span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={hasOos || availableItems.length === 0}
            className="w-full bg-[var(--color-darky)] text-white px-8 py-3 rounded-[10px] font-medium hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Checkout
          </button>

          <Link
            to="/"
            className="text-[13px] capitalize underline underline-offset-2 font-semibold text-center text-[var(--color-darky)]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    </div>
  );
}
