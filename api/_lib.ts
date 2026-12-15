import type { VercelRequest, VercelResponse } from "@vercel/node";
import Stripe from "stripe";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Adresse publique du site (retours Stripe, liens). */
export const SITE = (process.env.SITE_URL || "https://koineo.vercel.app").replace(/\/$/, "");

const SB_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const SB_ANON = process.env.VITE_SUPABASE_ANON_KEY || "";
const SB_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(503, "Les paiements ne sont pas encore activés (clé Stripe manquante).");
  return new Stripe(key, { apiVersion: "2024-12-18.acacia" });
}

/** Client avec tous les droits : à n'utiliser que côté serveur. */
export function admin(): SupabaseClient {
  if (!SB_URL || !SB_SERVICE) throw new HttpError(503, "Configuration serveur incomplète (clé Supabase).");
  return createClient(SB_URL, SB_SERVICE, { auth: { persistSession: false } });
}

/** Membre connecté, d'après le jeton envoyé par le navigateur. */
export async function user(req: VercelRequest) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) throw new HttpError(401, "Connectez-vous pour continuer.");
  const sb = createClient(SB_URL, SB_ANON || SB_SERVICE, { auth: { persistSession: false } });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "Session expirée, reconnectez-vous.");
  return Object.assign(data.user, { token });
}

/** Rôle lu avec la session du membre lui-même (ne dépend pas de la clé service). */
export async function isStaff(u: { id: string; token: string }) {
  const sb = createClient(SB_URL, SB_ANON, { auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${u.token}` } } });
  const { data } = await sb.from("profiles").select("role").eq("id", u.id).single();
  return !!data && ["moderateur", "gestionnaire_pro", "gestionnaire_communaute", "super_admin"].includes(data.role);
}

/** Vérifie que la clé service fonctionne réellement. */
export async function serviceKeyWorks(): Promise<string | null> {
  if (!SB_SERVICE) return "Variable SUPABASE_SERVICE_ROLE_KEY absente";
  try {
    const { error } = await admin().from("orders").select("id").limit(1);
    return error ? `Clé refusée par Supabase : ${error.message}` : null;
  } catch (e) { return (e as Error).message; }
}

export function handler(fn: (req: VercelRequest, res: VercelResponse) => Promise<unknown>) {
  return async (req: VercelRequest, res: VercelResponse) => {
    if (req.method !== "POST" && req.method !== "GET") return res.status(405).json({ error: "Méthode non autorisée" });
    try {
      const out = await fn(req, res);
      if (!res.headersSent) res.status(200).json(out ?? { ok: true });
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      const msg = e instanceof HttpError ? e.message : (e as Error)?.message || "Erreur inattendue";
      if (status === 500) console.error(e);
      if (!res.headersSent) res.status(status).json({ error: msg });
    }
  };
}

export const body = <T>(req: VercelRequest): T => (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}) as T;
