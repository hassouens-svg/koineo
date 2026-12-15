import type Stripe from "stripe";
import { SITE, HttpError, admin, body, handler, stripe, user } from "./_lib.js";

type Line = { id: string; qty: number };
type Product = { id: string; shop_id: string; title: string; price_cents: number; stock: number | null; photos: string[]; active: boolean; kind: string };
type Shop = { id: string; name: string; status: string; published: boolean; pickup: boolean; delivery: boolean; delivery_cents: number; free_from_cents: number | null; owner_id: string };

/**
 * Crée la commande à partir du panier, en recalculant tous les prix côté serveur,
 * puis ouvre la page de paiement Stripe. Un seul paiement pour tout le panier,
 * même s'il contient des articles de plusieurs boutiques.
 */
export default handler(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "Méthode non autorisée");
  const u = await user(req);
  const { items = [], delivery = {} } = body<{ items: Line[]; delivery: Record<string, "retrait" | "livraison"> }>(req);
  const lines = items.filter((l) => l && typeof l.id === "string" && Number.isInteger(l.qty) && l.qty > 0 && l.qty < 100);
  if (!lines.length) throw new HttpError(400, "Votre panier est vide.");

  const db = admin();
  const { data: settings } = await db.from("marketplace_settings").select("*").eq("id", 1).single();
  if (settings && !settings.enabled) throw new HttpError(503, "Les achats sont momentanément fermés.");
  const feePct = Number(settings?.fee_percent ?? 0);

  const { data: products } = await db.from("products").select("id,shop_id,title,price_cents,stock,photos,active,kind").in("id", lines.map((l) => l.id));
  const byId = new Map((products as Product[] | null ?? []).map((p) => [p.id, p]));
  const shopIds = [...new Set((products as Product[] | null ?? []).map((p) => p.shop_id))];
  const { data: shops } = await db.from("shops").select("*").in("id", shopIds);
  const shopById = new Map((shops as Shop[] | null ?? []).map((s) => [s.id, s]));

  // Regroupement par boutique et contrôles
  const groups = new Map<string, { shop: Shop; lines: { p: Product; qty: number }[] }>();
  for (const l of lines) {
    const p = byId.get(l.id);
    if (!p || !p.active) throw new HttpError(409, "Un article de votre panier n'est plus disponible. Retirez-le puis réessayez.");
    const s = shopById.get(p.shop_id);
    if (!s || s.status !== "active" || !s.published) throw new HttpError(409, `La boutique de « ${p.title} » n'est pas ouverte en ce moment.`);
    if (s.owner_id === u.id) throw new HttpError(409, "Vous ne pouvez pas acheter dans votre propre boutique.");
    if (p.stock !== null && p.stock < l.qty) throw new HttpError(409, p.stock === 0 ? `« ${p.title} » est épuisé.` : `Il ne reste que ${p.stock} « ${p.title} ».`);
    const g = groups.get(s.id) ?? { shop: s, lines: [] };
    g.lines.push({ p, qty: l.qty });
    groups.set(s.id, g);
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  const parts: { shop: Shop; mode: "retrait" | "livraison" | "prestation"; subtotal: number; shipping: number; fee: number; payout: number; lines: { p: Product; qty: number }[] }[] = [];
  let needsAddress = false;
  for (const { shop, lines: gl } of groups.values()) {
    let mode: "retrait" | "livraison" | "prestation" = delivery[shop.id] ?? (shop.pickup ? "retrait" : "livraison");
    if (mode === "retrait" && !shop.pickup) mode = "livraison";
    if (mode === "livraison" && !shop.delivery) mode = "retrait";
    if (gl.every((l) => l.p.kind === "prestation")) mode = "prestation";
    const subtotal = gl.reduce((n, l) => n + l.p.price_cents * l.qty, 0);
    const shipping = mode === "livraison" && !(shop.free_from_cents && subtotal >= shop.free_from_cents) ? shop.delivery_cents : 0;
    const fee = Math.round(((subtotal + shipping) * feePct) / 100);
    parts.push({ shop, mode, subtotal, shipping, fee, payout: subtotal + shipping - fee, lines: gl });
    if (mode === "livraison") needsAddress = true;
    for (const { p, qty } of gl) {
      const img = p.photos?.[0];
      lineItems.push({ quantity: qty, price_data: { currency: "eur", unit_amount: p.price_cents, product_data: { name: p.title, description: `Vendu par ${shop.name}`, ...(img && /^https:\/\//.test(img) ? { images: [img] } : {}) } } });
    }
    if (shipping) lineItems.push({ quantity: 1, price_data: { currency: "eur", unit_amount: shipping, product_data: { name: `Livraison — ${shop.name}` } } });
  }
  const total = parts.reduce((n, p) => n + p.subtotal + p.shipping, 0);
  const totalFee = parts.reduce((n, p) => n + p.fee, 0);

  // Enregistrement de la commande (en attente de paiement)
  const { data: order, error } = await db.from("orders").insert({ buyer_id: u.id, buyer_email: u.email, total_cents: total, fee_cents: totalFee }).select().single();
  if (error || !order) throw new Error(error?.message || "Commande impossible");
  for (const part of parts) {
    const { data: os, error: e2 } = await db.from("order_shops").insert({
      order_id: order.id, shop_id: part.shop.id, subtotal_cents: part.subtotal, shipping_cents: part.shipping, fee_cents: part.fee, payout_cents: part.payout, delivery: part.mode,
    }).select().single();
    if (e2 || !os) throw new Error(e2?.message || "Commande impossible");
    const { error: e3 } = await db.from("order_items").insert(part.lines.map(({ p, qty }) => ({ order_id: order.id, order_shop_id: os.id, product_id: p.id, title: p.title, photo: p.photos?.[0] ?? null, unit_cents: p.price_cents, qty })));
    if (e3) throw new Error(e3.message);
  }

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    locale: "fr",
    customer_email: u.email,
    line_items: lineItems,
    client_reference_id: order.id,
    metadata: { order_id: order.id },
    payment_intent_data: { transfer_group: order.id, metadata: { order_id: order.id } },
    ...(needsAddress ? { shipping_address_collection: { allowed_countries: ["FR", "BE", "CH", "LU", "MC", "DE", "ES", "IT", "NL", "PT", "GB"] } } : {}),
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    success_url: `${SITE}/commande/${order.id}?paiement=ok`,
    cancel_url: `${SITE}/panier?paiement=annule`,
  });
  await db.from("orders").update({ checkout_session_id: session.id }).eq("id", order.id);
  return { url: session.url, order: order.id };
});
