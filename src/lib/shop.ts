// Boutiques, produits, panier et commandes.
import { useEffect, useState, useSyncExternalStore } from "react";
import { supabase } from "./supabase";

export type Shop = {
  id: string; owner_id: string; name: string; slug: string; tagline: string | null; description: string | null;
  logo_url: string | null; cover_url: string | null; city: string | null;
  pickup: boolean; pickup_info: string | null; delivery: boolean; delivery_cents: number; free_from_cents: number | null;
  stripe_account_id: string | null; charges_enabled: boolean; payouts_enabled: boolean; details_submitted: boolean;
  status: "active" | "suspendue"; created_at: string;
};
export type Product = {
  id: string; shop_id: string; title: string; description: string | null; price_cents: number; stock: number | null;
  photos: string[]; category: string | null; active: boolean; created_at: string; shops?: Pick<Shop, "name" | "slug" | "city" | "charges_enabled" | "logo_url">;
};
export type OrderItem = { id: string; product_id: string | null; title: string; photo: string | null; unit_cents: number; qty: number; order_shop_id: string };
export type OrderShop = {
  id: string; order_id: string; shop_id: string; subtotal_cents: number; shipping_cents: number; fee_cents: number; payout_cents: number;
  delivery: "retrait" | "livraison"; status: string; tracking: string | null; transfer_id: string | null; transfer_error: string | null; created_at: string;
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

/* ─── Panier (dans le navigateur) ─── */
export type CartLine = { id: string; qty: number; title: string; price_cents: number; photo?: string; shop_id: string; shop_name: string; stock: number | null };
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
export function addToCart(p: Product, qty = 1) {
  const max = p.stock ?? 99;
  const cur = cart.find((l) => l.id === p.id);
  const next = cur
    ? cart.map((l) => (l.id === p.id ? { ...l, qty: Math.min(l.qty + qty, max) } : l))
    : [...cart, { id: p.id, qty: Math.min(qty, max), title: p.title, price_cents: p.price_cents, photo: p.photos[0], shop_id: p.shop_id, shop_name: p.shops?.name ?? "Boutique", stock: p.stock }];
  save(next);
}
export const setQty = (id: string, qty: number) => save(qty <= 0 ? cart.filter((l) => l.id !== id) : cart.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, l.stock ?? 99) } : l)));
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

const PRODUCT_COLS = "*, shops!inner(name,slug,city,charges_enabled,logo_url,status,owner_id)";
export async function listProducts(opts: { shop?: string; q?: string; limit?: number } = {}): Promise<Product[]> {
  if (!supabase) return [];
  let q = supabase.from("products").select(PRODUCT_COLS).eq("active", true).eq("shops.status", "active").order("created_at", { ascending: false }).limit(opts.limit ?? 60);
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
  const { data } = await supabase.from("shops").select("*, products(count)").eq("status", "active").order("created_at", { ascending: false });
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
