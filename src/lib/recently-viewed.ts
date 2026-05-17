import { useEffect, useState } from "react";

const KEY = "lokit_recent";
const MAX = 8;

export function pushRecent(productId: string) {
  if (typeof window === "undefined") return;
  try {
    const list: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    const next = [productId, ...list.filter((x) => x !== productId)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("lokit-recent"));
  } catch {}
}

export function useRecent() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const read = () => {
      try {
        setIds(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
      } catch {
        setIds([]);
      }
    };
    read();
    window.addEventListener("lokit-recent", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("lokit-recent", read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return ids;
}
