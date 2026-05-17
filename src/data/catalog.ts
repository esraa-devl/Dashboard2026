import { Brands as BrandsApi, Products as ProductsApi, type ProductSearchResponse, type BrandResponse } from "@/lib/lokit-api";

export type Product = {
  id: string;
  name: string;
  description: string;
  brandName: string;
  categoryName: string;
  image: string;
  price: number;
};

export type Brand = {
  id: string;
  name: string;
};

export const brands: Brand[] = [];
export const products: Product[] = [];
const byId = new Map<string, Product>();
const brandById = new Map<string, Brand>();

let loaded = false;
let inflight: Promise<void> | null = null;

function normalizeProduct(r: ProductSearchResponse): Product {
  return {
    id: String(r.id),
    name: r.name ?? "",
    description: r.description ?? "",
    brandName: r.brandName ?? "",
    categoryName: r.categoryName ?? "",
    image: r.imageUrl ?? "",
    price: Number(r.minPrice ?? 0),
  };
}
function normalizeBrand(r: BrandResponse): Brand {
  return { id: String(r.id), name: r.name };
}

export type CatalogSnapshot = { products: Product[]; brands: Brand[] };

export function hydrateCatalog(snap: CatalogSnapshot): void {
  if (products.length === 0 && snap.products.length) {
    for (const p of snap.products) {
      products.push(p);
      byId.set(p.id, p);
    }
  }
  if (brands.length === 0 && snap.brands.length) {
    for (const b of snap.brands) {
      brands.push(b);
      brandById.set(b.id, b);
    }
  }
  if (snap.products.length || snap.brands.length) loaded = true;
}

export async function loadCatalog(): Promise<CatalogSnapshot> {
  if (loaded && products.length) return { products: [...products], brands: [...brands] };
  if (inflight) {
    await inflight;
    return { products: [...products], brands: [...brands] };
  }
  inflight = (async () => {
    const [pRes, bRes] = await Promise.all([
      ProductsApi.search().catch(() => [] as ProductSearchResponse[]),
      BrandsApi.list().catch(() => [] as BrandResponse[]),
    ]);
    if (pRes.length) {
      products.length = 0;
      byId.clear();
      for (const r of pRes) {
        const p = normalizeProduct(r);
        products.push(p);
        byId.set(p.id, p);
      }
    }
    if (bRes.length) {
      brands.length = 0;
      brandById.clear();
      for (const r of bRes) {
        const b = normalizeBrand(r);
        brands.push(b);
        brandById.set(b.id, b);
      }
    }
    if (products.length || brands.length) loaded = true;
    inflight = null;
  })();
  await inflight;
  return { products: [...products], brands: [...brands] };
}

export const findProduct = (id: string) => byId.get(id);
export const findBrand = (id: string) => brandById.get(id);
export const findBrandByName = (name: string) =>
  brands.find((b) => b.name.toLowerCase() === name.toLowerCase());
