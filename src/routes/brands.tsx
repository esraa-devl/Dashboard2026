import { createFileRoute, Link } from "@tanstack/react-router";
import { brands, products, loadCatalog, hydrateCatalog } from "@/data/catalog";

export const Route = createFileRoute("/brands")({
  loader: () => loadCatalog(),
  head: () => ({ meta: [{ title: "Brands — LOKIT" }] }),
  component: BrandsPage,
});

function BrandsPage() {
  hydrateCatalog(Route.useLoaderData());
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
      <h1 className="font-display text-5xl md:text-6xl">Brands</h1>
      <div className="mt-12 divide-y divide-border border-y border-border">
        {brands.map((b) => {
          const count = products.filter((p) => p.brandName === b.name).length;
          return (
            <Link key={b.id} to="/search" className="group flex items-center justify-between gap-6 py-8 hover-lift">
              <div className="font-display text-3xl md:text-4xl">{b.name}</div>
              <div className="text-sm text-muted-foreground">{count} pieces →</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
