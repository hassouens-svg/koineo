import { safe, sendMail, layout, box, euros, emailOf } from "./_mail.js";
import { SITE, HttpError, admin, body, handler, isStaff, serviceKeyWorks, user } from "./_lib.js";
import Stripe from "stripe";

/**
 * Réservé à l'équipe KOINÉO.
 * action = "status" : état de la configuration Stripe
 *        = "setup"  : crée les deux adresses de réception d'événements (webhooks)
 *        = "retry"  : relance un virement vendeur qui a échoué
 *        = "refund" : rembourse au client la part d'une boutique (articles, livraison, frais de service)
 */
export default handler(async (req) => {
  const u = await user(req);
  if (!(await isStaff(u))) throw new HttpError(403, "Réservé à l'administration.");
  const { action = "status", order_shop_id, reason } = body<{ action?: string; order_shop_id?: string; reason?: string }>(req);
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

  if (action === "refund") {
    if (!order_shop_id) throw new HttpError(400, "Commande manquante.");
    const db = admin();
    const { data: p } = await db.from("order_shops").select("id,order_id,status,subtotal_cents,shipping_cents,service_cents,transfer_id,shops(name,owner_id),orders(id,number,status,payment_intent_id,buyer_id,buyer_email)").eq("id", order_shop_id).single();
    const part = p as unknown as { id: string; order_id: string; status: string; subtotal_cents: number; shipping_cents: number; service_cents: number; transfer_id: string | null; shops: { name: string; owner_id: string }; orders: { id: string; number: number; status: string; payment_intent_id: string | null; buyer_id: string; buyer_email: string | null } } | null;
    if (!part || part.orders.status !== "payee" || !part.orders.payment_intent_id) throw new HttpError(409, "Cette commande n'est pas payée : rien à rembourser.");
    if (part.status === "annulee") throw new HttpError(409, "Cette part est déjà remboursée.");
    if (part.transfer_id) throw new HttpError(409, "Le vendeur a déjà reçu cet argent : remboursez depuis Stripe après accord avec lui.");
    const { data: reqs } = await db.from("payout_requests").select("id,status,parts").eq("shop_id", (await db.from("order_shops").select("shop_id").eq("id", part.id).single()).data?.shop_id);
    if ((reqs ?? []).some((r) => (r.parts as string[]).includes(part.id) && ["demandee", "erreur"].includes(r.status))) throw new HttpError(409, "Cette vente est dans une demande de virement en cours : refusez d'abord la demande.");
    const amount = part.subtotal_cents + part.shipping_cents + (part.service_cents ?? 0);
    await st.refunds.create({ payment_intent: part.orders.payment_intent_id, amount, reason: "requested_by_customer", metadata: { order_shop_id: part.id } }, { idempotencyKey: `refund-${part.id}` });
    await db.from("order_shops").update({ status: "annulee" }).eq("id", part.id);
    const { data: left } = await db.from("order_shops").select("id").eq("order_id", part.order_id).neq("status", "annulee");
    if (!left?.length) await db.from("orders").update({ status: "remboursee" }).eq("id", part.order_id);
    await db.from("admin_log").insert({ admin_id: u.id, action: "remboursement", payload: { commande: part.orders.number, order_shop_id: part.id, amount_cents: amount, reason: reason ?? null } }).then(() => null, () => null);
    const why = reason?.trim() ? [`Motif : « ${reason.trim().slice(0, 300).replace(/[<>&]/g, "")} »`] : [];
    await safe(async () => {
      await sendMail(part.orders.buyer_email || (await emailOf(db, part.orders.buyer_id)), `Remboursement de ${euros(amount)}`, layout("Vous êtes remboursé(e)", [box([["Commande", `n° ${part.orders.number}`], ["Boutique", part.shops.name], ["Montant remboursé", euros(amount)]]), ...why, "L'argent revient sur votre carte sous 5 à 10 jours selon votre banque."], { label: "Voir ma commande", path: `/commande/${part.order_id}` }, { kicker: "Remboursement" }));
      await sendMail(await emailOf(db, part.shops.owner_id), `Commande n° ${part.orders.number} remboursée`, layout("Une commande a été remboursée", [box([["Commande", `n° ${part.orders.number}`], ["Montant remboursé au client", euros(amount)]]), ...why, "Cette vente ne compte plus dans votre solde. Pour toute question, écrivez-nous depuis la page Contact."], { label: "Mes commandes", path: "/ma-boutique?tab=commandes" }, { kicker: "Remboursement" }));
    });
    return { ...server, refunded: amount };
  }

  let connect = false;
  try { await st.accounts.list({ limit: 1 }); connect = true; } catch { connect = false; }
  const hooks = (await st.webhookEndpoints.list({ limit: 100 })).data.filter((w) => w.url === url && w.status === "enabled");
  return { ...server, connect, webhooks: hooks.length };
});
