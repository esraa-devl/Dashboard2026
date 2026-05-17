import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  products,
  loadCatalog,
  hydrateCatalog,
  type CatalogSnapshot,
} from "@/data/catalog";
import { HeroSection } from "@/components/home/hero-section";
import { BrandsStrip } from "@/components/home/brands-strip";
import { ShopCategorySection } from "@/components/home/shop-category-section";
import { AboutSection } from "@/components/home/about-section";
import { CustomersSection } from "@/components/home/customers-section";

export const Route = createFileRoute("/")({
  loader: (): Promise<CatalogSnapshot> => loadCatalog(),
  component: Index,
  head: () => ({
    meta: [
      { title: "Lokit — Effortless modern fashion" },
      {
        name: "description",
        content:
          "Discover Lokit's curated collections — premium fashion, fair prices, and a seamless shopping experience.",
      },
    ],
  }),
});

function Index() {
  hydrateCatalog(Route.useLoaderData());

  // Restore scroll when returning from a product page.
  useEffect(() => {
    const KEY = "lokit:scroll:/";
    const saved = sessionStorage.getItem(KEY);
    if (saved) {
      const y = Number(saved);
      let tries = 0;
      const restore = () => {
        window.scrollTo(0, y);
        if (++tries < 6 && Math.abs(window.scrollY - y) > 4) {
          setTimeout(restore, 80);
        }
      };
      restore();
    }
  }, []);

  return (
    <>
      <HeroSection />
      <BrandsStrip />
      <ShopCategorySection products={products} />
      <AboutSection />
      <CustomersSection />
    </>
  );
}
