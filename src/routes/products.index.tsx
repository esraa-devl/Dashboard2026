import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { brands, products, loadCatalog, hydrateCatalog } from "@/data/catalog";
import { ProductCard } from "@/components/product-card";
import { TopSection } from "@/components/top-section";

export const Route = createFileRoute("/products/")({
  loader: () => loadCatalog(),
  head: () => ({
    meta: [{ title: "Shop — LOKIT" }, { name: "description", content: "Shop fashion on LOKIT." }],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  hydrateCatalog(Route.useLoaderData());
  const [brand, setBrand] = useState<string>("all");

  useEffect(() => {
    const saved = sessionStorage.getItem("lokit:scroll:/products");
    if (!saved) return;
    const y = Number(saved);
    let tries = 0;
    const restore = () => {
      window.scrollTo(0, y);
      if (++tries < 6 && Math.abs(window.scrollY - y) > 4) setTimeout(restore, 80);
    };
    restore();
  }, []);

  const filtered = useMemo(
    () => products.filter((p) => brand === "all" || p.brandName === brand),
    [brand],
  );

  return (
    <>
    <TopSection name="Shop" path="products" />
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <div className="flex items-end justify-between font-montserrat">
        <div className="text-[14px] text-[var(--color-text-gray)]">{filtered.length} pieces</div>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <button
          onClick={() => setBrand("all")}
          className={`border px-3 py-1.5 text-xs tracking-wide transition ${brand === "all" ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}
        >
          All brands
        </button>
        {brands.map((b) => (
          <button
            key={b.id}
            onClick={() => setBrand(b.name)}
            className={`border px-3 py-1.5 text-xs tracking-wide transition ${brand === b.name ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}
          >
            {b.name}
          </button>
        ))}
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="py-20 text-center text-muted-foreground">
          No products yet.{" "}
          <Link to="/" className="underline">
            Back home
          </Link>
        </div>
      )}
    </div>
    </>
  );
}
