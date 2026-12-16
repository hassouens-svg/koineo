// Session : Supabase Auth quand les clés sont configurées, sinon session de démonstration.
import { useSyncExternalStore } from "react";
import { ME } from "../data/mock";
import { isDemo, supabase } from "./supabase";

export type Role = "membre" | "pro" | "admin";
export type Session = { id?: string; email?: string; name: string; first: string; photo?: string; city: string; role: Role; demo?: boolean; needsWelcome?: boolean };
const KEY = "koineo-session";
const listeners = new Set<() => void>();
let cache: Session | null | undefined;
const emit = () => listeners.forEach((l) => l());

const demoSession = (role: Role): Session => ({ name: ME.name, first: ME.first, photo: ME.photo, city: ME.city, role, demo: true });

type Meta = { full_name?: string; city?: string; avatar_url?: string };
function fromUser(u: { id: string; email?: string; user_metadata?: Meta }, profile?: { public_name?: string; avatar_url?: string | null; city?: string | null; role?: string; account_type?: string; onboarded_at?: string | null } | null): Session {
  const name = profile?.public_name || u.user_metadata?.full_name || (u.email ?? "").split("@")[0] || "Membre";
  let role: Role = ["super_admin", "moderateur", "gestionnaire_pro", "gestionnaire_communaute"].includes(profile?.role ?? "") ? "admin" : profile?.account_type === "pro" ? "pro" : "membre";
  // Rôle mémorisé : évite d'afficher « accès réservé » le temps que le profil se charge
  try { if (profile) localStorage.setItem("koineo-role-" + u.id, role); else role = (localStorage.getItem("koineo-role-" + u.id) as Role) || role; } catch { /* ignore */ }
  return { id: u.id, email: u.email, name, first: name.split(" ")[0], photo: profile?.avatar_url || u.user_metadata?.avatar_url || undefined, city: profile?.city || u.user_metadata?.city || "", role, needsWelcome: !!profile && profile.onboarded_at === null };
}

/** Lecture immédiate de la session Supabase mémorisée, pour éviter un passage par « déconnecté » au rechargement. */
function storedSupabaseUser() {
  try {
    const k = Object.keys(localStorage).find((x) => x.startsWith("sb-") && x.endsWith("-auth-token"));
    const raw = k && JSON.parse(localStorage.getItem(k) || "null");
    return raw?.user ?? null;
  } catch { return null; }
}

function read(): Session | null {
  if (cache !== undefined) return cache;
  try {
    // Mode démo : ?as=membre|pro|admin ou session de démonstration mémorisée
    const q = new URLSearchParams(location.search).get("as") as Role | null;
    if (q && (isDemo || q === "membre")) localStorage.setItem(KEY, JSON.stringify(demoSession(q)));
    const demo = JSON.parse(localStorage.getItem(KEY) || "null") as Session | null;
    if (demo) { cache = demo; return cache; }
    const u = !isDemo && storedSupabaseUser();
    cache = u ? fromUser(u) : null;
  } catch { cache = null; }
  return cache ?? null;
}

async function loadProfile(u: { id: string; email?: string; user_metadata?: Meta }) {
  if (!supabase) return;
  const { data } = await supabase.from("profiles").select("*").eq("id", u.id).maybeSingle();
  try { if (localStorage.getItem(KEY)) return; } catch { /* ignore */ }
  cache = fromUser(u, data);
  emit();
}

if (supabase) {
  supabase.auth.onAuthStateChange((_e, s) => {
    try { if (localStorage.getItem(KEY)) return; } catch { /* ignore */ }
    if (s?.user) { cache = fromUser(s.user); emit(); void loadProfile(s.user); }
    else { cache = null; emit(); }
  });
}

/** Ouvre une session de démonstration (bouton « Découvrir en mode démo », ou mode démo complet). */
export function signIn(role: Role = "membre") {
  cache = demoSession(role);
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* ignore */ }
  emit();
}
export async function signOut() {
  const wasDemo = !!cache?.demo;
  cache = null;
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  emit();
  if (supabase && !wasDemo) await supabase.auth.signOut();
}
export async function refreshProfile() {
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  if (data.user) await loadProfile(data.user);
}
export function useSession() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read, () => null);
}
