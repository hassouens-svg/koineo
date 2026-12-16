import type Stripe from "stripe";
import { admin, body, handler, stripe } from "./_lib.js";

/**
 * Événements Stripe. Pour ne jamais faire confiance au contenu reçu, on relit
 * l'événement directement chez Stripe à partir de son identifiant.
 */
export default handler(async (req) => {
  const sent = body<{ id?: string; account?: string }>(req);
  if (!sent.id || !/^evt_/.test(sent.id)) return { ignored: true };
  const st = stripe();
  const event = await st.events.retrieve(sent.id, sent.account ? { stripeAccount: sent.account } : undefined);
  const db = admin();

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.payment_status !== "paid") return { pending: true };
      await markPaid(st, db, s);
      break;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const s = event.data.object as Stripe.Checkout.Session;
      const id = s.metadata?.order_id;
      if (id) {
        await db.from("orders").update({ status: "annulee" }).eq("id", id).eq("status", "en_attente");
        await db.from("order_shops").update({ status: "annulee" }).eq("order_id", id).eq("status", "en_attente");
      }
      break;
    }
    case "charge.refunded": {
      const c = event.data.object as Stripe.Charge;
      if (c.refunded) await db.from("orders").update({ status: "remboursee" }).eq("charge_id", c.id);
      break;
    }
    case "account.updated": {
      const a = event.data.object as Stripe.Account;
      await db.from("shops").update({ charges_enabled: a.capabilities?.transfers === "active", payouts_enabled: !!a.payouts_enabled, details_submitted: !!a.details_submitted }).eq("stripe_account_id", a.id);
      break;
    }
  }
  return { received: true };
});

async function markPaid(st: Stripe, db: ReturnType<typeof admin>, s: Stripe.Checkout.Session) {
  const id = s.metadata?.order_id;
  if (!id) return;
  // Passage « en attente » → « payée » une seule fois, même si Stripe renvoie l'événement.
  const pi = typeof s.payment_intent === "string" ? await st.paymentIntents.retrieve(s.payment_intent) : s.payment_intent;
  const charge = pi && (typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id);
  const { data: order } = await db.from("orders")
    .update({ status: "payee", paid_at: new Date().toISOString(), payment_intent_id: pi?.id, charge_id: charge, shipping_address: s.shipping_details ?? s.customer_details ?? null })
    .eq("id", id).eq("status", "en_attente").select().single();
  if (!order) return;

  const { data: items } = await db.from("order_items").select("product_id,qty,booking_id").eq("order_id", id);
  for (const it of items ?? []) if (it.product_id) await db.rpc("take_stock", { p: it.product_id, n: it.qty });
  const bookings = (items ?? []).map((it) => it.booking_id).filter(Boolean);
  if (bookings.length) await db.from("bookings").update({ status: "payee" }).in("id", bookings).eq("status", "acceptee");

  // La part de chaque vendeur reste sur le compte KOINÉO : il demande son virement,
  // l'équipe le valide (voir api/payout.ts).
  await db.from("order_shops").update({ status: "a_preparer" }).eq("order_id", id).eq("status", "en_attente");
}
