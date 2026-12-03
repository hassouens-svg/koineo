// Session de démonstration (remplacée par Supabase Auth une fois les clés configurées).
import { useSyncExternalStore } from "react";
import { ME } from "../data/mock";

export type Role = "membre" | "pro" | "admin";
export type Session = { name: string; first: string; photo: string; city: string; role: Role };
const KEY = "koineo-session";
const listeners = new Set<() => void>();
let cache: Session | null | undefined;

function read(): Session | null {
  if (cache !== undefined) return cache;
  try {
    const q = new URLSearchParams(location.search).get("as");
    if (q) localStorage.setItem(KEY, JSON.stringify({ ...ME, role: q }));
    cache = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch { cache = null; }
  return cache ?? null;
}
function emit() { listeners.forEach((l) => l()); }

export function signIn(role: Role = "membre") {
  cache = { name: ME.name, first: ME.first, photo: ME.photo, city: ME.city, role };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* ignore */ }
  emit();
}
export function signOut() {
  cache = null;
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  emit();
}
export function useSession() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => null);
}
