// Lokit REST API client. All requests go through a same-origin TanStack server
// route (/api/lokit-proxy) which forwards to the Spring Boot backend and reads
// the JWT from an httpOnly cookie. The browser keeps a non-sensitive copy in
// localStorage purely for client-side gating (knowing if the user is signed in).

export const LOKIT_API_URL =
  (import.meta.env.VITE_LOKIT_API_URL as string | undefined) ??
  "https://lokit-production.up.railway.app";

const PROXY_BASE = "/api/lokit-proxy";
const TOKEN_KEY = "lokit_jwt";

async function syncTokenCookie(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      await fetch("/api/lokit-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
        credentials: "same-origin",
      });
    } else {
      await fetch("/api/lokit-auth", { method: "DELETE", credentials: "same-origin" });
    }
  } catch {
    // best-effort; the next API call will simply 401
  }
}

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  async set(v: string | null) {
    if (typeof window === "undefined") return;
    if (v) localStorage.setItem(TOKEN_KEY, v);
    else localStorage.removeItem(TOKEN_KEY);
    await syncTokenCookie(v);
    window.dispatchEvent(new Event("lokit-auth-change"));
  },
  onChange(cb: () => void) {
    if (typeof window === "undefined") return () => {};
    const fn = () => cb();
    window.addEventListener("lokit-auth-change", fn);
    window.addEventListener("storage", (e) => {
      if (e.key === TOKEN_KEY) cb();
    });
    return () => window.removeEventListener("lokit-auth-change", fn);
  },
};

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

type Opts = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean; // accepted for backward compat; ignored — server reads cookie
};

export async function api<T = unknown>(path: string, opts: Opts = {}): Promise<T> {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const base =
    typeof window === "undefined"
      ? // SSR: hit the upstream directly (no cookie/auth from this path).
        LOKIT_API_URL + normalized
      : PROXY_BASE + normalized;
  const url = new URL(base, typeof window === "undefined" ? undefined : window.location.origin);
  if (opts.query) {
    for (const [k, v] of Object.entries(opts.query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(url.toString(), {
    method: opts.method ?? (opts.body !== undefined ? "POST" : "GET"),
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    credentials: typeof window === "undefined" ? undefined : "same-origin",
  });

  const text = await res.text();
  let data: unknown = undefined;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!res.ok) {
    const obj = (data && typeof data === "object") ? (data as Record<string, unknown>) : null;
    const msg =
      (obj && typeof obj.description === "string" && obj.description) ||
      (obj && typeof obj.message === "string" && obj.message) ||
      (typeof data === "string" && data) ||
      `Request failed (${res.status})`;
    throw new ApiError(res.status, String(msg), data);
  }
  return data as T;
}

// ---------------- Types (matching backend DTOs) ----------------

export type AuthResponse = { token: string; message?: string };
export type LoginRequest = { email: string; password: string };
export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
};
export type ForgotPasswordRequest = { email: string };
export type VerifyResetCodeRequest = { email: string; code: string };
export type ResetPasswordRequest = {
  email: string;
  code: string;
  newPassword: string;
  confirmNewPassword: string;
};
export type ChangePasswordRequest = {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};
export type SimpleMessageResponse = { message: string };

export type AccountResponse = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};
export type UpdateAccountRequest = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

export type AddressResponse = {
  id: number;
  country: string;
  city: string;
  street: string;
  zipCode: string;
  governorate: string;
};
export type AddressRequest = {
  country: string;
  city: string;
  street: string;
  zipCode: string;
  governorate: string;
};

export type BrandResponse = { id: number; name: string };
export type CategoryResponse = { id: number; name: string };
export type DepartmentResponse = { id: number; name: string };
export type MaterialResponse = { id: number; name: string };

export type ProductSearchResponse = {
  id: number;
  name: string;
  description: string;
  brandName: string;
  categoryName: string;
  imageUrl: string;
  minPrice: number;
};

export type ProductImageResponse = {
  id: number;
  productId: number;
  productName: string;
  imageUrl: string;
  isMain: boolean;
};

export type ProductVariantDetails = {
  id: number;
  sizeId: number;
  sizeName: string;
  colorId: number;
  colorName: string;
  sku: string;
  price: number;
  stock: number;
  discount?: number;
};

export type ProductDetailsResponse = {
  id: number;
  name: string;
  description: string;
  brandId: number;
  brandName: string;
  categoryId: number;
  categoryName: string;
  departmentId: number;
  departmentName: string;
  materialId: number;
  materialName: string;
  active: boolean;
  images: ProductImageResponse[];
  variants: ProductVariantDetails[];
  createdAt: string;
  updatedAt: string;
};

export type CartItemResponse = {
  id: number;
  variantId: number;
  productName: string;
  sizeName: string;
  colorName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};
export type CartResponse = {
  cartId: number;
  items: CartItemResponse[];
  total: number;
};
export type CartItemRequest = { variantId: number; quantity: number };
export type UpdateCartItemRequest = { quantity: number };

export type WishlistResponse = {
  id: number;
  productId: number;
  productName: string;
  brandName: string;
  categoryName: string;
  createdAt: string;
};
export type WishlistRequest = { productId: number };

export type CheckoutRequest = { addressId: number; notes?: string };

export type OrderItemResponse = {
  id: number;
  productId: number;
  productName: string;
  variantId: number;
  colorName: string;
  sizeName: string;
  imageUrl: string;
  price: number;
  quantity: number;
  lineTotal: number;
};
export type OrderResponse = {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressId: number;
  street: string;
  city: string;
  governorate: string;
  country: string;
  zipCode: string;
  items: OrderItemResponse[];
  status: string;
  paymentMethod: string;
  subtotal: number;
  tax: number;
  shipping: number;
  totalPrice: number;
  notes: string;
  createdAt: string;
  deliveredAt: string | null;
  cancelledAt: string | null;
};

// ---------------- Endpoints ----------------

export const Auth = {
  login: (b: LoginRequest) => api<AuthResponse>("/auth/login", { body: b, auth: false }),
  register: (b: RegisterRequest) => api<AuthResponse>("/auth/register", { body: b, auth: false }),
  forgot: (b: ForgotPasswordRequest) =>
    api<SimpleMessageResponse>("/auth/forgot-password", { body: b, auth: false }),
  verifyCode: (b: VerifyResetCodeRequest) =>
    api<SimpleMessageResponse>("/auth/verify-reset-code", { body: b, auth: false }),
  reset: (b: ResetPasswordRequest) =>
    api<SimpleMessageResponse>("/auth/reset-password", { body: b, auth: false }),
};

export const Account = {
  me: () => api<AccountResponse>("/account"),
  update: (b: UpdateAccountRequest) => api<AccountResponse>("/account", { method: "PUT", body: b }),
  changePassword: (b: ChangePasswordRequest) =>
    api<void>("/account/password", { method: "PATCH", body: b }),
};

export const Addresses = {
  list: () => api<AddressResponse[]>("/addresses"),
  create: (b: AddressRequest) => api<AddressResponse>("/addresses", { body: b }),
  update: (id: number, b: AddressRequest) =>
    api<AddressResponse>(`/addresses/${id}`, { method: "PUT", body: b }),
  remove: (id: number) => api<void>(`/addresses/${id}`, { method: "DELETE" }),
};

export const Brands = {
  list: () => api<BrandResponse[]>("/brand"),
  create: (name: string) => api<BrandResponse>("/brand", { body: { name } }),
  update: (id: number, name: string) =>
    api<BrandResponse>(`/brand/${id}`, { method: "PUT", body: { name } }),
  remove: (id: number) => api<void>(`/brand/${id}`, { method: "DELETE" }),
};

export const Departments = {
  list: () => api<DepartmentResponse[]>("/department"),
  create: (name: string) => api<DepartmentResponse>("/department", { body: { name } }),
  update: (id: number, name: string) =>
    api<DepartmentResponse>(`/department/${id}`, { method: "PUT", body: { name } }),
  remove: (id: number) => api<void>(`/department/${id}`, { method: "DELETE" }),
};

export const Categories = {
  list: () => api<CategoryResponse[]>("/category"),
  create: (name: string) => api<CategoryResponse>("/category", { body: { name } }),
  update: (id: number, name: string) =>
    api<CategoryResponse>(`/category/${id}`, { method: "PUT", body: { name } }),
  remove: (id: number) => api<void>(`/category/${id}`, { method: "DELETE" }),
};

export const Materials = {
  list: () => api<MaterialResponse[]>("/material"),
  create: (name: string) => api<MaterialResponse>("/material", { body: { name } }),
  update: (id: number, name: string) =>
    api<MaterialResponse>(`/material/${id}`, { method: "PUT", body: { name } }),
  remove: (id: number) => api<void>(`/material/${id}`, { method: "DELETE" }),
};

// Sizes & colors aren't exposed via REST — seeded by Liquibase (021/022).
export const SIZES: { id: number; name: string }[] = [
  { id: 1, name: "XXS" }, { id: 2, name: "XS" }, { id: 3, name: "S" },
  { id: 4, name: "M" }, { id: 5, name: "L" }, { id: 6, name: "XL" }, { id: 7, name: "XXL" },
];
export const COLORS: { id: number; name: string }[] = [
  { id: 1, name: "Black" }, { id: 2, name: "White" }, { id: 3, name: "Red" },
  { id: 4, name: "Blue" }, { id: 5, name: "Green" }, { id: 6, name: "Yellow" },
  { id: 7, name: "Gray" }, { id: 8, name: "Orange" }, { id: 9, name: "Purple" },
  { id: 10, name: "Pink" }, { id: 11, name: "Brown" }, { id: 12, name: "Beige" },
  { id: 13, name: "Navy" },
];

export type ProductCreateRequest = {
  name: string;
  description: string;
  brandId: number;
  categoryId: number;
  materialId: number;
  departmentId: number;
};

export type ProductResponse = {
  id: number;
  name: string;
  description: string;
  brandName: string;
  categoryName: string;
  departmentName: string;
  materialName: string;
};

export const AdminProducts = {
  create: (b: ProductCreateRequest) => api<ProductResponse>("/product", { body: b }),
  update: (id: number, b: ProductCreateRequest) =>
    api<ProductResponse>(`/product/${id}`, { method: "PUT", body: b }),
  remove: (id: number) => api<void>(`/product/${id}`, { method: "DELETE" }),
};

export type ProductVariantRequest = {
  productId: number;
  sizeId: number;
  colorId: number;
  sku: string;
  price: number;
  stock: number;
  discount?: number;
};
export type ProductImageCreateRequest = {
  productId: number;
  imageUrl: string;
  isMain: boolean;
};

export const Variants = {
  byProduct: (productId: number) =>
    api<ProductVariantDetails[]>(`/variants/product/${productId}`),
  create: (b: ProductVariantRequest) => api<ProductVariantDetails>("/variants", { body: b }),
  updateStock: (id: number, stock: number) =>
    api<ProductVariantDetails>(`/variants/${id}/stock`, { method: "PATCH", body: { stock } }),
  remove: (id: number) => api<void>(`/variants/${id}`, { method: "DELETE" }),
};

export const ProductImages = {
  byProduct: (productId: number) =>
    api<ProductImageResponse[]>(`/product-images/product/${productId}`),
  create: (b: ProductImageCreateRequest) => api<ProductImageResponse>("/product-images", { body: b }),
  setMain: (id: number) =>
    api<ProductImageResponse>(`/product-images/${id}/main`, { method: "PATCH" }),
  remove: (id: number) => api<void>(`/product-images/${id}`, { method: "DELETE" }),
};

export type ProductSearchParams = {
  q?: string;
  brandId?: number;
  categoryId?: number;
  departmentId?: number;
  materialId?: number;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
};

export const Products = {
  search: (p: ProductSearchParams = {}) =>
    api<ProductSearchResponse[]>("/products/search", { query: p as Record<string, any> }),
  newArrivals: () => api<ProductSearchResponse[]>("/products/new-arrivals"),
  latest: () => api<ProductSearchResponse[]>("/products/latest"),
  byDepartment: (id: number) =>
    api<ProductSearchResponse[]>(`/products/department/${id}`),
  details: (id: number | string) =>
    api<ProductDetailsResponse>(`/product/${id}/details`),
};

export const Cart = {
  get: () => api<CartResponse>("/cart"),
  add: (b: CartItemRequest) => api<CartResponse>("/cart/items", { body: b }),
  update: (itemId: number, b: UpdateCartItemRequest) =>
    api<CartResponse>(`/cart/items/${itemId}`, { method: "PUT", body: b }),
  remove: (itemId: number) =>
    api<CartResponse>(`/cart/items/${itemId}`, { method: "DELETE" }),
};

export const Wishlist = {
  list: () => api<WishlistResponse[]>("/wishlist"),
  add: (productId: number) => api<WishlistResponse>("/wishlist", { body: { productId } }),
  remove: (productId: number) =>
    api<void>(`/wishlist/${productId}`, { method: "DELETE" }),
};

export const Orders = {
  list: () => api<OrderResponse[]>("/orders"),
  get: (id: number | string) => api<OrderResponse>(`/orders/${id}`),
  cancel: (id: number | string) =>
    api<OrderResponse>(`/orders/${id}/cancel`, { method: "PATCH" }),
};

export const Checkout = {
  place: (b: CheckoutRequest) => api<OrderResponse>("/checkout", { body: b }),
};

export type TryOnResponse = {
  // Backend may return any of these shapes — we accept all and surface the first non-empty one.
  imageUrl?: string;
  resultImageUrl?: string;
  resultImage?: string;
  image?: string;
  url?: string;
  message?: string;
};

export const TryOn = {
  async run(userImage: File, productId: number | string): Promise<TryOnResponse> {
    if (typeof window === "undefined") {
      throw new Error("Try-on must run in the browser");
    }
    const fd = new FormData();
    fd.append("userImage", userImage);
    const url = `${PROXY_BASE}/ai/try-on?productId=${encodeURIComponent(String(productId))}`;
    const res = await fetch(url, {
      method: "POST",
      body: fd,
      credentials: "same-origin",
    });
    const text = await res.text();
    let data: any = undefined;
    if (text) { try { data = JSON.parse(text); } catch { data = text; } }
    if (!res.ok) {
      const msg =
        (data && typeof data === "object" && data.message) ||
        (typeof data === "string" && data) ||
        `Try-on failed (${res.status})`;
      throw new ApiError(res.status, String(msg), data);
    }
    return (data ?? {}) as TryOnResponse;
  },
};

export const AdminOrders = {
  updateStatus: (id: number | string, status: string) =>
    api<OrderResponse>(`/admin/orders/${id}/status`, { method: "PATCH", body: { status } }),
};

// ---------------- JWT helper ----------------

export type JwtClaims = {
  sub?: string;
  email?: string;
  role?: string;
  roles?: string[];
  authorities?: string[];
  exp?: number;
  iat?: number;
  [k: string]: unknown;
};

export function decodeJwt(token: string): JwtClaims | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "===".slice((b64.length + 3) % 4);
    const json =
      typeof atob !== "undefined"
        ? decodeURIComponent(escape(atob(padded)))
        : Buffer.from(padded, "base64").toString("utf-8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isExpired(claims: JwtClaims | null): boolean {
  if (!claims?.exp) return false;
  return claims.exp * 1000 < Date.now();
}
