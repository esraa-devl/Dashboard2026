import { useCallback, useSyncExternalStore } from "react";
import { Wishlist } from "./lokit-api";
import { useAuth } from "./auth";

// Module-level shared store (avoids one fetch per ProductCard)
let ids = new Set<string>();
let loading = false;
let loaded = false;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function snapshot() {
  return ids;
}

async function fetchOnce(force = false) {
  if (inflight) return inflight;
  if (loaded && !force) return;
  loading = true;
  emit();
  inflight = (async () => {
    try {
      const items = await Wishlist.list();
      ids = new Set(items.map((r) => String(r.productId)));
    } catch {
      ids = new Set();
    } finally {
      loaded = true;
      loading = false;
      inflight = null;
      emit();
    }
  })();
  return inflight;
}

export function resetWishlistCache() {
  ids = new Set();
  loaded = false;
  inflight = null;
  emit();
}

export function useWishlist() {
  const { isAuthenticated } = useAuth();
  const current = useSyncExternalStore(subscribe, snapshot, snapshot);

  // Trigger a single shared fetch when authenticated
  if (isAuthenticated && !loaded && !inflight) {
    fetchOnce();
  }
  if (!isAuthenticated && loaded) {
    // clear local state when logging out
    resetWishlistCache();
  }

  const toggle = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) return { needsAuth: true };
      const pid = Number(productId);
      if (ids.has(productId)) {
        await Wishlist.remove(pid);
        ids = new Set(ids);
        ids.delete(productId);
      } else {
        await Wishlist.add(pid);
        ids = new Set(ids);
        ids.add(productId);
      }
      emit();
      return { needsAuth: false };
    },
    [isAuthenticated],
  );

  const refresh = useCallback(() => fetchOnce(true), []);

  return {
    ids: current,
    has: (id: string) => current.has(id),
    toggle,
    loading,
    refresh,
  };
}
