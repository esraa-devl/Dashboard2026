import { Link } from "@tanstack/react-router";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart, cartSubtotal } from "@/lib/cart";

export function CartDrawer() {
  const { open, setOpen, items, setQty, remove } = useCart();
  const subtotal = cartSubtotal(items);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm animate-in fade-in" onClick={() => setOpen(false)} />
      )}
      <aside
        className={`fixed inset-y-0 end-0 z-[70] flex w-full max-w-md flex-col bg-background shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"}`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="font-display text-lg tracking-[0.18em]">YOUR BAG</div>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-accent"><X className="size-4" /></button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-sm text-muted-foreground">Your bag is empty.</p>
            <Link to="/search" onClick={() => setOpen(false)} className="border border-foreground px-5 py-2 text-sm hover:bg-foreground hover:text-background">Start shopping</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {items.map((i) => (
                <div key={i.variantId} className="flex gap-3 p-4">
                  <img src={i.image} alt={i.name} className="size-20 object-cover bg-secondary" />
                  <div className="flex flex-1 flex-col">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{i.brandName}</div>
                    <div className="text-sm">{i.name}</div>
                    <div className="text-xs text-muted-foreground">{i.size} · {i.color}</div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-border">
                        <button onClick={() => setQty(i.variantId, i.qty - 1)} className="p-1.5 hover:bg-accent"><Minus className="size-3" /></button>
                        <span className="min-w-7 text-center text-sm">{i.qty}</span>
                        <button onClick={() => setQty(i.variantId, i.qty + 1)} className="p-1.5 hover:bg-accent"><Plus className="size-3" /></button>
                      </div>
                      <div className="text-sm">{(i.price * i.qty).toLocaleString()} EGP</div>
                    </div>
                  </div>
                  <button onClick={() => remove(i.variantId)} className="self-start rounded-full p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
            <div className="border-t border-border p-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{subtotal.toLocaleString()} EGP</span>
              </div>
              <Link to="/checkout" onClick={() => setOpen(false)} className="mt-4 block w-full bg-foreground py-3 text-center text-sm text-background hover:opacity-90">Checkout</Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
