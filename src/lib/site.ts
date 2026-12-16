// Réglage global « Contenus d'exemple » : affichés pendant la préparation, retirés au lancement.
import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";

const KEY = "koineo-examples";
const subs = new Set<() => void>();
let examples: boolean = (() => { try { return localStorage.getItem(KEY) !== "0"; } catch { return true; } })();
let loaded = false;

function set(v: boolean) {
  examples = v;
  try { localStorage.setItem(KEY, v ? "1" : "0"); } catch { /* ignore */ }
  subs.forEach((f) => f());
}

function load() {
  if (loaded || !supabase) return;
  loaded = true;
  supabase.from("marketplace_settings").select("show_examples").eq("id", 1).single().then(({ data, error }) => {
    if (!error && data && typeof data.show_examples === "boolean") set(data.show_examples);
  });
}

/** true tant que les contenus d'exemple sont affichés (toujours true en mode démo). */
export function useExamples() {
  load();
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => (supabase ? examples : true));
}

/** Réservé à l'équipe : enregistre le choix pour tous les visiteurs. */
export async function saveExamples(v: boolean): Promise<string | null> {
  if (!supabase) return "Base de données non reliée";
  const { error } = await supabase.from("marketplace_settings").update({ show_examples: v, updated_at: new Date().toISOString() }).eq("id", 1);
  if (error) return /show_examples/.test(error.message) ? "colonne" : error.message;
  set(v);
  return null;
}

/* ─── Exemples de vitrine (Marketplace et Solidarité) : auto / on / off ─── */
export type Vitrine = "auto" | "on" | "off";
const vsubs = new Set<() => void>();
let vitrine: Vitrine = "auto";
let vloaded = false;
function vload() {
  if (vloaded || !supabase) return;
  vloaded = true;
  supabase.from("marketplace_settings").select("vitrine").eq("id", 1).single().then(({ data, error }) => {
    if (!error && data && ["auto", "on", "off"].includes(data.vitrine)) { vitrine = data.vitrine; vsubs.forEach((f) => f()); }
  });
}
export function useVitrine(): Vitrine {
  vload();
  return useSyncExternalStore((f) => { vsubs.add(f); return () => vsubs.delete(f); }, () => vitrine);
}
/** Nombre de vraies offres à partir duquel les exemples se retirent (mode auto). */
export const VITRINE_SEUIL = 6;
export const showVitrine = (mode: Vitrine, real: number) => mode === "on" || (mode === "auto" && real < VITRINE_SEUIL);
export async function saveVitrine(v: Vitrine): Promise<string | null> {
  if (!supabase) return "Base de données non reliée";
  const { error } = await supabase.from("marketplace_settings").update({ vitrine: v, updated_at: new Date().toISOString() }).eq("id", 1);
  if (error) return /vitrine/.test(error.message) ? "colonne" : error.message;
  vitrine = v; vsubs.forEach((f) => f());
  return null;
}
