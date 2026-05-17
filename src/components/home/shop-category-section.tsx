import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/data/catalog";

function ShopHead() {
  return (
    <div className="w-full pb-8 text-center relative border-b-2 border-[var(--color-darky)]/10 font-cormorant text-[var(--color-darky)]">
      <h2 className="font-cormorant text-[var(--color-darky)] text-4xl md:text-5xl lg:text-6xl tracking-tight">
        Shop by Category
      </h2>
      <div className="absolute -bottom-[9px] left-0 flex gap-1.5 items-center pr-4">
        {[14, 12, 10, 8, 6].map((size, i) => (
          <div
            key={i}
            className="rounded-full bg-[var(--color-darky)]"
            style={{ width: size, height: size }}
          />
        ))}
      </div>
    </div>
  );
}

export function ShopCategorySection({ products }: { products: Product[] }) {
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.categoryName)))],
    [products],
  );
  const [active, setActive] = useState("All");

  const filtered = useMemo(
    () => (active === "All" ? products : products.filter((p) => p.categoryName === active)),
    [active, products],
  );

  return (
    <section className="w-full flex justify-center items-center">
      <div className="container flex flex-col gap-12 p-5 md:p-10 lg:p-15 justify-center">
        <ShopHead />

        <div className="w-full flex justify-center">
          <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-full p-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={`whitespace-nowrap px-6 py-2.5 rounded-full transition-all duration-300 font-montserrat text-sm cursor-pointer
                  ${
                    active === cat
                      ? "bg-[var(--color-darky)] text-white shadow-[--shadow-btn-active] scale-105"
                      : "bg-[var(--color-light-gray)] text-[var(--color-text-gray)] hover:text-[var(--color-darky)]"
                  }`}
              >
                {cat === "All" ? "All Products" : cat}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8 p-4 bg-[var(--color-zinc-brand)]"
          >
            {filtered.slice(0, 12).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        </AnimatePresence>

        <div className="w-full flex justify-center mt-4">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-[var(--color-darky)] text-white px-8 py-3.5 rounded-full font-montserrat text-sm font-semibold hover:opacity-90 transition shadow-[--shadow-btn-active]"
          >
            View All Products
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
