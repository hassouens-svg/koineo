import { useEffect, useSyncExternalStore } from "react";

/** « Page seule » : les sites premium des vendeurs s'affichent sans l'en-tête ni le pied KOINÉO. */
let bare = false;
const subs = new Set<() => void>();
const set = (v: boolean) => { bare = v; subs.forEach((f) => f()); };
export function useBareFlag() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => bare);
}
export function useBarePage(on = true) {
  useEffect(() => { if (!on) return; set(true); return () => set(false); }, [on]);
}
