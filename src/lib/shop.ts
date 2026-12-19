// Boutiques, produits, panier et commandes.
import { useEffect, useState, useSyncExternalStore } from "react";
import { supabase } from "./supabase";

export type Shop = {
  id: string; owner_id: string; name: string; slug: string; tagline: string | null; description: string | null;
  logo_url: string | null; cover_url: string | null; city: string | null;
  pickup: boolean; pickup_info: string | null; delivery: boolean; delivery_cents: number; free_from_cents: number | null;
  stripe_account_id: string | null; charges_enabled: boolean; payouts_enabled: boolean; details_submitted: boolean;
  status: "active" | "suspendue"; created_at: string;
  theme: Theme; highlights: string[]; published: boolean;
  legal_status: LegalStatus; siret: string | null; verification: "aucune" | "en_attente" | "validee" | "refusee"; verification_note: string | null;
  documents: { path: string; name: string; at: string }[];
  fees_payer?: "client" | "vendeur"; availability?: Record<string, string[]>; slot_minutes?: number; booking_mode?: "demande" | "direct"; booking_notice_hours?: number;
  site?: SiteConfig | null;
};

/* ─── Site premium du vendeur ─── */
export type SiteTemplate = "simple" | "elegance" | "atelier" | "gourmand" | "studio" | "boutique" | "conseil" | "sante" | "evenement" | "domicile";
export type SiteSections = { services: boolean; products: boolean; gallery: boolean; about: boolean; reviews: boolean; faq: boolean; steps: boolean; trust: boolean };
export type SiteConfig = {
  template: SiteTemplate; accent?: string; font?: "moderne" | "elegante" | "studio";
  hero?: { title?: string; subtitle?: string; image?: string | null; cta?: string };
  about?: string; about_image?: string | null; hours?: string; gallery?: string[]; faq?: { q: string; a: string }[];
  sections?: Partial<SiteSections>;
};

/* ─── Avis clients ─── */
export type Review = { id: string; order_shop_id: string; shop_id: string; author_id: string; author_name: string | null; rating: number; comment: string | null; reply: string | null; replied_at: string | null; hidden: boolean; created_at: string };
export async function shopReviews(shopId: string): Promise<Review[]> {
  if (!supabase) return [];
  const { data } = await supabase.from("shop_reviews").select("*").eq("shop_id", shopId).order("created_at", { ascending: false }).limit(100);
  return (data ?? []) as Review[];
}
export const avgRating = (l: Review[]) => { const v = l.filter((r) => !r.hidden); return v.length ? v.reduce((n, r) => n + r.rating, 0) / v.length : 0; };

/** Prévient le serveur pour qu'il envoie l'e-mail correspondant (sans jamais bloquer). */
export function notify(type: string, id?: string) { api("notify", { type, id }).catch(() => undefined); }
export type Theme = "nuit" | "bordeaux" | "or" | "ciel";
export type LegalStatus = "particulier" | "micro" | "societe" | "association";
export const LEGAL: Record<LegalStatus, string> = { particulier: "Particulier", micro: "Micro-entrepreneur", societe: "Société (SAS, SARL…)", association: "Association ou église" };
export const THEMES: Record<Theme, { label: string; bg: string; text: string; btn: string; ring: string }> = {
  nuit: { label: "Nuit", bg: "bg-nuit", text: "text-nuit", btn: "bg-nuit text-white hover:bg-nuit-600", ring: "border-nuit" },
  bordeaux: { label: "Bordeaux", bg: "bg-bordeaux", text: "text-bordeaux", btn: "bg-bordeaux text-white hover:opacity-90", ring: "border-bordeaux" },
  or: { label: "Or", bg: "bg-or", text: "text-or-700", btn: "bg-or text-nuit hover:bg-or-400", ring: "border-or" },
  ciel: { label: "Ciel", bg: "bg-ciel", text: "text-ciel-700", btn: "bg-ciel text-white hover:bg-ciel-600", ring: "border-ciel" },
};
export const PLACE: Record<string, string> = { distance: "À distance", sur_place: "Sur place", les_deux: "À distance ou sur place" };

/** Règle de confiance : pas de téléphone, d'e-mail ni de lien de messagerie (même règle que la base). */
export const CONTACT_RULE = "Pour la sécurité de tous, les numéros de téléphone, e-mails et liens de messagerie ne sont pas autorisés. Tout se passe sur KOINÉO.";
export function hasContact(...texts: (string | null | undefined)[]) {
  return texts.some((t) => !!t && (
    /(^|[^0-9])0[1-9]([\s.-]?[0-9]{2}){4}($|[^0-9])/.test(t) ||
    /(^|[^0-9])(\+|00)[0-9]{2,3}[\s.-]?[0-9]([\s.-]?[0-9]){7,}/.test(t) ||
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(t) ||
    /(wa\.me|whatsapp|t\.me\/|telegram|snapchat|signal\.me)/i.test(t)
  ));
}
/** Message lisible pour une erreur de la base. */
export const dbError = (m: string) => (/téléphone|messagerie/.test(m) ? CONTACT_RULE : m);
export type Product = {
  id: string; shop_id: string; title: string; description: string | null; price_cents: number; stock: number | null;
  photos: string[]; category: string | null; active: boolean; created_at: string; kind: "produit" | "prestation"; duration: string | null; place: string | null;
  options?: ProductOption[];
  /** Stock par combinaison d'options : { "Taille : M": 3 }. Absente = stock global. */
  variant_stock?: Record<string, number> | null;
  shops?: Pick<Shop, "name" | "slug" | "city" | "charges_enabled" | "logo_url">;
};
export type ProductOption = { name: string; values: string[] };
/** Clé d'une combinaison (même format que le serveur) : « Taille : M · Couleur : Noir ». */
export const variantKey = (options: ProductOption[], choice: Record<string, string>) => options.map((o) => `${o.name} : ${choice[o.name] ?? ""}`).join(" · ");
/** Stock disponible pour un choix : null = illimité. */
export function stockFor(p: Product, choice?: Record<string, string>) {
  const opts = (p.options ?? []).filter((o) => o.name && o.values?.length);
  if (choice && opts.length && p.variant_stock && opts.every((o) => choice[o.name])) {
    const v = p.variant_stock[variantKey(opts, choice)];
    if (typeof v === "number") return p.stock === null ? v : Math.min(v, p.stock);
  }
  return p.stock;
}
export type OrderItem = { id: string; product_id: string | null; title: string; photo: string | null; unit_cents: number; qty: number; order_shop_id: string; variant?: string | null };
export type OrderShop = {
  id: string; order_id: string; shop_id: string; subtotal_cents: number; shipping_cents: number; fee_cents: number; payout_cents: number; stripe_fee_cents?: number;
  delivery: "retrait" | "livraison" | "prestation"; status: string; tracking: string | null; transfer_id: string | null; transfer_error: string | null; created_at: string;
  shops?: Pick<Shop, "name" | "slug" | "pickup_info" | "city">; order_items?: OrderItem[];
  orders?: Pick<Order, "number" | "buyer_email" | "status" | "shipping_address" | "paid_at" | "created_at">;
};
export type Order = {
  id: string; number: number; buyer_id: string; buyer_email: string | null; status: "en_attente" | "payee" | "annulee" | "remboursee";
  total_cents: number; fee_cents: number; shipping_address: { name?: string; phone?: string; address?: Record<string, string | null> } | null;
  created_at: string; paid_at: string | null; order_shops?: OrderShop[];
};

export const eur = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
export const toCents = (v: string) => Math.round(parseFloat(v.replace(",", ".").replace(/[^\d.]/g, "")) * 100) || 0;
export const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export const ORDER_STATUS: Record<string, string> = { en_attente: "En attente de paiement", payee: "Payée", annulee: "Annulée", remboursee: "Remboursée" };
export const PART_STATUS: Record<string, string> = { en_attente: "En attente de paiement", a_preparer: "À préparer", prete: "Prête à retirer", expediee: "Expédiée", livree: "Livrée / remise", annulee: "Annulée" };
export const partStatus = (s: string, delivery?: string) => (delivery === "prestation" ? ({ a_preparer: "À planifier", prete: "Planifiée", livree: "Réalisée" } as Record<string, string>)[s] : undefined) ?? PART_STATUS[s] ?? s;
export const PAYOUT_STATUS: Record<string, string> = { demandee: "En attente de validation", payee: "Virement envoyé", refusee: "Refusée", erreur: "À reprendre par l'équipe" };

/* ─── Panier (dans le navigateur) ─── */
export type CartLine = { id: string; key?: string; qty: number; title: string; price_cents: number; photo?: string; shop_id: string; shop_name: string; stock: number | null; kind?: "produit" | "prestation"; choice?: Record<string, string>; variant?: string; booking?: string };
export const lineKey = (l: CartLine) => l.key ?? l.id;
const CKEY = "koineo-cart";
const subs = new Set<() => void>();
let cart: CartLine[] = load();
function load(): CartLine[] { try { return JSON.parse(localStorage.getItem(CKEY) || "[]"); } catch { return []; } }
function save(next: CartLine[]) { cart = next; try { localStorage.setItem(CKEY, JSON.stringify(next)); } catch { /* ignore */ } subs.forEach((f) => f()); }
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === CKEY) { cart = load(); subs.forEach((f) => f()); } });

export function useCart() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => cart);
}
export const cartCount = (c: CartLine[]) => c.reduce((n, l) => n + l.qty, 0);
export function addToCart(p: Product, qty = 1, extra: { choice?: Record<string, string>; booking?: string; when?: string } = {}) {
  const lim = extra.booking ? 1 : stockFor(p, extra.choice);
  const max = lim ?? 99;
  const variant = [Object.entries(extra.choice ?? {}).map(([k, v]) => `${k} : ${v}`).join(" · "), extra.when].filter(Boolean).join(" · ") || undefined;
  const key = [p.id, variant ?? "", extra.booking ?? ""].join("|");
  const cur = cart.find((l) => lineKey(l) === key);
  const next = cur
    ? cart.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(l.qty + qty, max) } : l))
    : [...cart, { id: p.id, key, qty: Math.min(qty, max), title: p.title, price_cents: p.price_cents, photo: p.photos[0], shop_id: p.shop_id, shop_name: p.shops?.name ?? "Boutique", stock: lim, kind: p.kind, choice: extra.choice, variant, booking: extra.booking }];
  save(next);
}
export const setQty = (key: string, qty: number) => save(qty <= 0 ? cart.filter((l) => lineKey(l) !== key) : cart.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(qty, l.stock ?? 99) } : l)));
export const clearCart = () => save([]);

/* ─── Appels serveur (paiement, Stripe) ─── */
export async function api<T = Record<string, unknown>>(path: string, payload: unknown = {}): Promise<T> {
  const token = (await supabase?.auth.getSession())?.data.session?.access_token;
  const r = await fetch(`/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(payload) });
  const data = await r.json().catch(() => ({ error: "Le service de paiement ne répond pas. Réessayez dans un instant." }));
  if (!r.ok || data.error) throw new Error(data.error || "Erreur inattendue");
  return data as T;
}

/* ─── Lecture des données ─── */
export async function uploadPhoto(uid: string, file: File): Promise<string | null> {
  if (!supabase) return URL.createObjectURL(file);
  const path = `${uid}/${Date.now()}-${file.name.normalize("NFD").replace(/[^\w.-]/g, "_")}`;
  const { error } = await supabase.storage.from("boutiques").upload(path, file, { contentType: file.type });
  if (error) return null;
  return supabase.storage.from("boutiques").getPublicUrl(path).data.publicUrl;
}

/** Petit utilitaire de chargement : [données, rechargement, en cours]. */
export function useQuery<T>(fn: () => Promise<T>, deps: unknown[] = []): [T | undefined, () => void, boolean] {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true; setLoading(true);
    fn().then((d) => { if (alive) { setData(d); setLoading(false); } }).catch(() => alive && setLoading(false));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n]);
  return [data, () => setN((x) => x + 1), loading];
}

const PRODUCT_COLS = "*, shops!inner(name,slug,city,charges_enabled,logo_url,status,owner_id,published)";
export async function listProducts(opts: { shop?: string; q?: string; limit?: number } = {}): Promise<Product[]> {
  if (!supabase) return [];
  let q = supabase.from("products").select(PRODUCT_COLS).eq("active", true).eq("shops.status", "active").eq("shops.published", true).order("created_at", { ascending: false }).limit(opts.limit ?? 60);
  if (opts.shop) q = q.eq("shop_id", opts.shop);
  if (opts.q) q = q.ilike("title", `%${opts.q}%`);
  const { data } = await q;
  return (data ?? []) as Product[];
}
export async function getProduct(id: string): Promise<Product | null> {
  if (!supabase) return null;
  const { data } = await supabase.from("products").select(PRODUCT_COLS).eq("id", id).maybeSingle();
  return data as Product | null;
}
export async function listShops(): Promise<(Shop & { products: { count: number }[] })[]> {
  if (!supabase) return [];
  const { data } = await supabase.from("shops").select("*, products(count)").eq("status", "active").eq("published", true).order("created_at", { ascending: false });
  return (data ?? []) as (Shop & { products: { count: number }[] })[];
}
export async function getShop(slug: string): Promise<Shop | null> {
  if (!supabase) return null;
  const { data } = await supabase.from("shops").select("*").eq("slug", slug).maybeSingle();
  return data as Shop | null;
}
export async function myShop(uid: string): Promise<Shop | null> {
  if (!supabase) return null;
  const { data } = await supabase.from("shops").select("*").eq("owner_id", uid).maybeSingle();
  return data as Shop | null;
}
export async function myProducts(shopId: string): Promise<Product[]> {
  const { data } = await supabase!.from("products").select("*").eq("shop_id", shopId).order("created_at", { ascending: false });
  return (data ?? []) as Product[];
}
export async function shopOrders(shopId: string): Promise<OrderShop[]> {
  const { data } = await supabase!.from("order_shops").select("*, order_items(*), orders(number,buyer_email,status,shipping_address,paid_at,created_at)").eq("shop_id", shopId).neq("status", "en_attente").order("created_at", { ascending: false }).limit(200);
  return (data ?? []) as OrderShop[];
}
export async function myOrders(uid: string): Promise<Order[]> {
  if (!supabase) return [];
  const { data } = await supabase.from("orders").select("*, order_shops(*, shops(name,slug,pickup_info,city), order_items(*))").eq("buyer_id", uid).order("created_at", { ascending: false }).limit(100);
  return (data ?? []) as Order[];
}
export async function getOrder(id: string): Promise<Order | null> {
  if (!supabase) return null;
  const { data } = await supabase.from("orders").select("*, order_shops(*, shops(name,slug,pickup_info,city), order_items(*))").eq("id", id).maybeSingle();
  return data as Order | null;
}

/* ─── Virements vendeur ─── */
export type PayoutRequest = { id: string; shop_id: string; amount_cents: number; parts: string[]; status: "demandee" | "payee" | "refusee" | "erreur"; note: string | null; created_at: string; decided_at: string | null; shops?: Pick<Shop, "name" | "slug" | "verification" | "legal_status" | "charges_enabled"> };
export type PayoutSummary = {
  available_cents: number; pending_cents: number; requested_cents: number; paid_cents: number;
  limit_cents: number | null; used_cents: number; verified: boolean; rib: boolean; bank?: string | null; payout_fee_cents?: number;
  requests: PayoutRequest[];
};

/* ─── Messages d'une commande ─── */
export type OrderMessage = { id: string; order_shop_id: string; sender_id: string; body: string; created_at: string };
export async function orderMessages(partId: string): Promise<OrderMessage[]> {
  if (!supabase) return [];
  const { data } = await supabase.from("order_messages").select("*").eq("order_shop_id", partId).order("created_at");
  return (data ?? []) as OrderMessage[];
}

/** Lien à partager vers la page publique d'une boutique. */
export const shopLink = (slug: string) => `${location.origin}/s/${slug}`;
export async function share(title: string, url: string) {
  try {
    if (navigator.share) { await navigator.share({ title, url }); return "partage"; }
  } catch { return "annule"; }
  try { await navigator.clipboard.writeText(url); return "copie"; } catch { return "echec"; }
}

/* ─── Rendez-vous ─── */
export type Booking = { id: string; shop_id: string; product_id: string | null; buyer_id: string; title: string; starts_at: string; note: string | null; seller_note: string | null; status: "demandee" | "acceptee" | "refusee" | "annulee" | "payee" | "terminee"; created_at: string; shops?: Pick<Shop, "name" | "slug">; products?: Pick<Product, "price_cents" | "photos" | "id"> | null };
export const BOOKING_STATUS: Record<string, string> = { demandee: "En attente du vendeur", acceptee: "Accepté · à payer", refusee: "Refusé", annulee: "Annulé", payee: "Confirmé et payé", terminee: "Réalisé" };
export const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
export const hasAgenda = (s?: Partial<Shop> | null) => !!s?.availability && Object.values(s.availability).some((r) => r?.length);
/** Créneaux libres d'un jour, d'après les horaires du vendeur. */
export function daySlots(shop: Partial<Shop>, day: Date, taken: Set<number>): Date[] {
  const wd = ((day.getDay() + 6) % 7) + 1; // 1 = lundi
  const ranges = shop.availability?.[String(wd)] ?? [];
  const step = shop.slot_minutes ?? 60;
  const min = Date.now() + (shop.booking_notice_hours ?? 24) * 3600e3;
  const out: Date[] = [];
  for (const r of ranges) {
    const m = /^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/.exec(r);
    if (!m) continue;
    const start = +m[1] * 60 + +m[2], end = +m[3] * 60 + +m[4];
    for (let t = start; t + step <= end; t += step) {
      const d = new Date(day); d.setHours(Math.floor(t / 60), t % 60, 0, 0);
      if (d.getTime() >= min && !taken.has(d.getTime())) out.push(d);
    }
  }
  return out;
}
export async function takenSlots(shopId: string): Promise<Set<number>> {
  if (!supabase) return new Set();
  const { data } = await supabase.rpc("taken_slots", { shop: shopId });
  return new Set(((data ?? []) as string[]).map((x) => new Date(x).getTime()));
}
export const fmtSlot = (d: string | Date) => new Date(d).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/* ─── Frais de service payés par le client (même calcul que le serveur) ─── */
export type FeeSettings = { fee_percent: number; stripe_pct?: number; stripe_fixed_cents?: number };
export function serviceFee(base: number, st?: FeeSettings | null) {
  if (!st || st.stripe_pct === undefined || !base) return 0;
  const p = Number(st.stripe_pct) / 100;
  return Math.ceil((base * (Number(st.fee_percent) / 100 + p) + Number(st.stripe_fixed_cents ?? 25)) / (1 - p));
}
export async function feeSettings(): Promise<FeeSettings | null> {
  if (!supabase) return null;
  const { data } = await supabase.from("marketplace_settings").select("*").eq("id", 1).maybeSingle();
  return data as FeeSettings | null;
}
