import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Orders, type OrderResponse } from "@/lib/lokit-api";
import { orderStatusLabel, orderStatusToneClass } from "@/lib/order-status";
import { Package } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[] | null>(null);

  useEffect(() => {
    Orders.list().then(setOrders).catch(() => setOrders([]));
  }, []);

  if (orders === null) return <p className="text-sm text-[var(--color-text-gray)] font-montserrat">Loading…</p>;
  if (orders.length === 0)
    return (
      <div className="rounded-[14px] border border-dashed border-[#212A2F33] p-12 text-center font-montserrat">
        <Package className="size-10 mx-auto text-[var(--color-text-gray)] mb-3" />
        <p className="text-[14px] text-[var(--color-text-gray)]">No orders yet.</p>
        <Link to="/search" className="mt-5 inline-block bg-[var(--color-darky)] text-white rounded-[10px] px-5 py-2.5 text-[13px] font-medium hover:opacity-90 transition">
          Start Shopping
        </Link>
      </div>
    );

  return (
    <div className="space-y-4 font-montserrat">
      <h2 className="font-cormorant text-[28px] text-[var(--color-darky)]">My Orders</h2>
      {orders.map((o) => (
        <div key={o.id} className="rounded-[14px] border border-[#212A2F1F] p-5 hover:shadow-[--shadow-home-brand] transition">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[var(--color-text-gray)]">Order #{o.id}</div>
              <div className="mt-1 text-[14px] text-[var(--color-darky)]">{new Date(o.createdAt).toLocaleDateString()}</div>
            </div>
            <span className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-wider font-medium ${orderStatusToneClass(o.status)}`}>
              {orderStatusLabel(o.status)}
            </span>
            <div className="text-[15px] font-semibold text-[var(--color-darky)]">{Number(o.totalPrice).toLocaleString()} EGP</div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {o.items?.slice(0, 5).map((i) => (
              <div key={i.id} className="flex items-center gap-2 text-[12px]">
                {i.imageUrl && <img src={i.imageUrl} alt="" className="size-12 rounded-md object-cover bg-[var(--color-light-gray)]" />}
                <span className="text-[var(--color-text-gray)]">{i.productName} × {i.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
