import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useCart, cartSubtotal } from "@/lib/cart";
import { Addresses, ApiError, Cart, Checkout, type AddressResponse } from "@/lib/lokit-api";
import { TopSection } from "@/components/top-section";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({ meta: [{ title: "Checkout — LOKIT" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, clear, markOutOfStock } = useCart();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<AddressResponse[]>([]);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const subtotal = cartSubtotal(items);
  const tax = 45;
  const total = subtotal + tax;

  useEffect(() => {
    Addresses.list()
      .then((rows) => {
        setList(rows);
        if (rows[0]) setAddressId(rows[0].id);
      })
      .catch(() => {});
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressId) return toast.error("Add an address first");
    if (items.length === 0) return;
    setBusy(true);
    try {
      try {
        const server = await Cart.get();
        for (const it of server.items) {
          await Cart.remove(it.id).catch(() => {});
        }
      } catch {}

      const unavailable: { variantId: number; name: string }[] = [];
      for (const it of items) {
        try {
          await Cart.add({ variantId: it.variantId, quantity: it.qty });
        } catch (e) {
          if (e instanceof ApiError) {
            unavailable.push({ variantId: it.variantId, name: it.name });
          } else throw e;
        }
      }

      if (unavailable.length > 0) {
        markOutOfStock(unavailable.map((u) => u.variantId));
        toast.error(`Some items are out of stock.`);
        nav({ to: "/cart" });
        return;
      }

      await Checkout.place({ addressId, notes: notes || undefined });
      clear();
      nav({ to: "/order/success" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Order failed");
      nav({ to: "/order/failed" });
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen gap-15 items-center">
        <TopSection name="checkout" path="checkout" />
        <div className="text-center py-20">
          <h1 className="font-cormorant text-3xl">Your bag is empty</h1>
          <Link to="/search" className="inline-block mt-6 bg-[var(--color-darky)] text-white px-8 py-3 rounded-lg">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen gap-15 items-center">
      <TopSection name="checkout" path="checkout" />

      <main className="container grow flex flex-col xl:flex-row gap-15 xl:gap-22 xl:px-25 xl:pb-25 p-5 font-inter">
        <form onSubmit={submit} className="flex flex-col w-full gap-10">
          {/* Shipping address */}
          <section className="flex flex-col gap-5">
            <h2 className="text-[var(--color-darky)] font-bold capitalize text-[18px] pb-4 border-b-2 border-[var(--color-darky)]/20">
              Shipping Address
            </h2>

            {list.length === 0 ? (
              <p className="text-sm text-[#5C5F6A]">
                No saved addresses.{" "}
                <Link to="/account/addresses" className="underline font-semibold">
                  Add one
                </Link>{" "}
                first.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {list.map((a) => (
                  <label
                    key={a.id}
                    className={`flex cursor-pointer gap-3 p-4 rounded-lg border-2 transition-all ${
                      addressId === a.id ? "border-[var(--color-darky)] bg-[var(--color-darky)]/5" : "border-[#F6F6F6]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="addr"
                      checked={addressId === a.id}
                      onChange={() => setAddressId(a.id)}
                      className="mt-1 accent-[var(--color-darky)]"
                    />
                    <div className="text-sm">
                      <div className="font-medium text-[var(--color-darky)]">{a.street}</div>
                      <div className="text-[#5C5F6A] mt-1">
                        {a.city}, {a.governorate}, {a.country} {a.zipCode}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <label className="block">
              <span className="block text-[var(--color-darky)] capitalize font-medium text-[16px] md:text-[18px] mb-2">
                Order Notes
              </span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="Anything we should know?"
                className="w-full border border-[#212A2F29] rounded-lg bg-transparent px-4 py-3 text-[16px] focus:outline-none focus:border-[var(--color-darky)] focus:ring-1 focus:ring-[var(--color-darky)] min-h-[120px]"
              />
            </label>
          </section>

          {/* Payment */}
          <section className="flex flex-col gap-5">
            <h2 className="text-[var(--color-darky)] font-bold capitalize text-[18px] pb-4 border-b-2 border-[var(--color-darky)]/20">
              Payment Method
            </h2>
            <div className="border-2 border-[var(--color-darky)] rounded-lg p-5 bg-[var(--color-darky)]/5">
              <div className="flex items-center gap-3">
                <input type="radio" checked readOnly className="accent-[var(--color-darky)]" />
                <span className="font-semibold text-[var(--color-darky)]">Cash on Delivery</span>
              </div>
              <p className="mt-2 text-sm text-[#5C5F6A] ml-7">
                Pay in cash when your order arrives.
              </p>
            </div>
          </section>
        </form>

        {/* Order Summary */}
        <aside className="rounded-sm border-2 border-[#F6F6F6] pb-8 px-6 flex flex-col gap-9 h-fit min-w-[300px]">
          <h1 className="w-full text-[var(--color-darky)] font-bold capitalize text-[16px] py-4">
            Order Summary
          </h1>
          <div className="flex flex-col gap-4 pb-6 border-b-2 border-[var(--color-darky)]/20">
            {items.map((i) => (
              <div key={i.variantId} className="flex gap-3 text-sm">
                <img
                  src={i.image}
                  alt=""
                  className="size-14 object-cover bg-gray-100 rounded shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[var(--color-darky)] truncate font-medium">{i.name}</div>
                  <div className="text-[12px] text-[#5C5F6A]">
                    {i.size} · {i.color} · ×{i.qty}
                  </div>
                </div>
                <div className="text-[var(--color-darky)] font-medium">
                  {(i.price * i.qty).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-3 pb-4 border-b-2 border-[var(--color-darky)]/20">
            <div className="flex justify-between text-[14px] font-medium">
              <span className="text-[#5C5F6A]">Subtotal</span>
              <span>{subtotal.toLocaleString()} EGP</span>
            </div>
            <div className="flex justify-between text-[14px] font-medium">
              <span className="text-[#5C5F6A]">Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex justify-between text-[14px] font-medium">
              <span className="text-[#5C5F6A]">Tax</span>
              <span>{tax} EGP</span>
            </div>
          </div>
          <div className="flex justify-between text-[16px] font-bold">
            <span>Total</span>
            <span>{total.toLocaleString()} EGP</span>
          </div>
          <button
            onClick={submit}
            disabled={busy || !addressId}
            className="w-full bg-[var(--color-darky)] text-white px-8 py-3 rounded-lg font-medium hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? "Placing order…" : "Place Order"}
          </button>
        </aside>
      </main>
    </div>
  );
}
