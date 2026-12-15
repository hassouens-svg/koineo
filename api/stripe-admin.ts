import { SITE, HttpError, admin, body, handler, isStaff, serviceKeyWorks, user } from "./_lib.js";
import Stripe from "stripe";

/**
 * Réservé à l'équipe KOINÉO.
 * action = "status" : état de la configuration Stripe
 *        = "setup"  : crée les deux adresses de réception d'événements (webhooks)
 *        = "retry"  : relance un virement vendeur qui a échoué
 */
export default handler(async (req) => {
  const u = await user(req);
  if (!(await isStaff(u))) throw new HttpError(403, "Réservé à l'administration.");
  const { action = "status", order_shop_id } = body<{ action?: string; order_shop_id?: string }>(req);
  const key = process.env.STRIPE_SECRET_KEY;
  const sbErr = await serviceKeyWorks();
  const server = { supabase: !sbErr, supabase_error: sbErr, stripe: !!key, mode: key ? (key.startsWith("sk_live") ? "réel" : "test") : null };
  if (!key) return { ...server, connect: false, webhooks: 0 };
  const st = new Stripe(key, { apiVersion: "2024-12-18.acacia" });
  const url = `${SITE}/api/stripe-webhook`;

  if (action === "setup") {
    const existing = await st.webhookEndpoints.list({ limit: 100 });
    for (const w of existing.data) if (w.url === url) await st.webhookEndpoints.del(w.id);
    await st.webhookEndpoints.create({ url, description: "KOINÉO — commandes", enabled_events: ["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.async_payment_failed", "checkout.session.expired", "charge.refunded"] });
    await st.webhookEndpoints.create({ url, connect: true, description: "KOINÉO — comptes vendeurs", enabled_events: ["account.updated"] });
  }

  if (action === "retry" && order_shop_id) {
    const db = admin();
    const { data: p } = await db.from("order_shops").select("id,order_id,payout_cents,transfer_id,shops(stripe_account_id),orders(charge_id,status)").eq("id", order_shop_id).single();
    const part = p as unknown as { id: string; order_id: string; payout_cents: number; transfer_id: string | null; shops: { stripe_account_id: string }; orders: { charge_id: string; status: string } } | null;
    if (!part || part.transfer_id || part.orders.status !== "payee") throw new HttpError(400, "Rien à relancer pour cette commande.");
    const tr = await st.transfers.create({ amount: part.payout_cents, currency: "eur", destination: part.shops.stripe_account_id, source_transaction: part.orders.charge_id, transfer_group: part.order_id }, { idempotencyKey: `transfer-${part.id}` });
    await db.from("order_shops").update({ transfer_id: tr.id, transfer_error: null }).eq("id", part.id);
  }

  let connect = false;
  try { await st.accounts.list({ limit: 1 }); connect = true; } catch { connect = false; }
  const hooks = (await st.webhookEndpoints.list({ limit: 100 })).data.filter((w) => w.url === url && w.status === "enabled");
  return { ...server, connect, webhooks: hooks.length };
});
