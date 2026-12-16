import { HttpError, admin, body, handler, isStaff, stripe, user } from "./_lib.js";
import { mailPayout } from "./_mail.js";

/**
 * Virements des vendeurs.
 * Vendeur : action = "summary" (solde et historique) | "request" (demander un virement).
 * Équipe  : action = "approve" (valider et virer) | "refuse" (refuser, avec un message).
 *
 * L'argent d'une vente devient disponible quand la commande est marquée
 * « remise » ou « réalisée ». Sans justificatif validé, le vendeur peut
 * encaisser jusqu'au plafond réglé dans l'administration.
 */
type Part = { id: string; payout_cents: number; status: string; transfer_id: string | null; created_at: string; orders: { status: string; charge_id: string | null; paid_at: string | null } };
type Req = { id: string; shop_id: string; amount_cents: number; parts: string[]; status: string; note: string | null; created_at: string; decided_at: string | null };
const LOCKING = ["demandee", "payee", "erreur"];
const euros = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

async function state(db: ReturnType<typeof admin>, shopId: string) {
  const [{ data: parts }, { data: reqs }, { data: settings }] = await Promise.all([
    db.from("order_shops").select("id,payout_cents,status,transfer_id,created_at,orders!inner(status,charge_id,paid_at)").eq("shop_id", shopId).eq("orders.status", "payee"),
    db.from("payout_requests").select("*").eq("shop_id", shopId).order("created_at", { ascending: false }),
    db.from("marketplace_settings").select("*").eq("id", 1).single(),
  ]);
  const all = ((parts ?? []) as unknown as Part[]).filter((p) => p.status !== "annulee");
  const requests = (reqs ?? []) as Req[];
  const locked = new Set(requests.filter((r) => LOCKING.includes(r.status)).flatMap((r) => r.parts));
  const free = all.filter((p) => !p.transfer_id && !locked.has(p.id));
  const available = free.filter((p) => p.status === "livree").sort((a, b) => +new Date(a.orders.paid_at ?? a.created_at) - +new Date(b.orders.paid_at ?? b.created_at));
  const sum = (l: { payout_cents?: number; amount_cents?: number }[]) => l.reduce((n, x) => n + (x.payout_cents ?? x.amount_cents ?? 0), 0);
  const used = sum(all.filter((p) => p.transfer_id || locked.has(p.id)));
  return {
    all, requests, available,
    available_cents: sum(available),
    pending_cents: sum(free.filter((p) => p.status !== "livree")),
    requested_cents: sum(requests.filter((r) => r.status === "demandee" || r.status === "erreur")),
    paid_cents: sum(all.filter((p) => p.transfer_id)),
    used_cents: used,
    limit: Number(settings?.payout_limit_cents ?? 200000),
    payoutFee: Number(settings?.payout_fee_cents ?? 0),
  };
}

export default handler(async (req) => {
  const u = await user(req);
  const { action = "summary", request_id, note } = body<{ action?: string; request_id?: string; note?: string }>(req);
  const db = admin();

  if (action === "approve" || action === "refuse") {
    if (!(await isStaff(u))) throw new HttpError(403, "Réservé à l'administration.");
    const { data: r } = await db.from("payout_requests").select("*").eq("id", request_id ?? "").single();
    const pr = r as Req | null;
    if (!pr || !["demandee", "erreur"].includes(pr.status)) throw new HttpError(409, "Cette demande a déjà été traitée.");
    if (action === "refuse") {
      await db.from("payout_requests").update({ status: "refusee", note: (note || "Demande refusée par l'équipe KOINÉO.").slice(0, 500), decided_at: new Date().toISOString() }).eq("id", pr.id);
      await mailPayout(db, pr.id, "refusee");
      return { ok: true };
    }
    const { data: shop } = await db.from("shops").select("stripe_account_id,charges_enabled").eq("id", pr.shop_id).single();
    if (!shop?.stripe_account_id || !shop.charges_enabled) throw new HttpError(409, "Le vendeur n'a pas encore enregistré son RIB (paiements Stripe non activés).");
    const st = stripe();
    const { data: parts } = await db.from("order_shops").select("id,order_id,payout_cents,transfer_id,orders(charge_id,status)").in("id", pr.parts);
    let error = "";
    // Frais de virement : retenus sur la plus grosse part de la demande.
    const list = ((parts ?? []) as unknown as { id: string; order_id: string; payout_cents: number; transfer_id: string | null; orders: { charge_id: string | null; status: string } }[]).sort((a, b) => b.payout_cents - a.payout_cents);
    const feeOn = list[0]?.id;
    const reqFee = Number((pr as Req & { fee_cents?: number }).fee_cents ?? 0);
    for (const p of list) {
      const amount = p.payout_cents - (p.id === feeOn ? reqFee : 0);
      if (p.transfer_id || amount <= 0) continue;
      try {
        if (p.orders.status !== "payee" || !p.orders.charge_id) throw new Error("commande non payée");
        const tr = await st.transfers.create(
          { amount, currency: "eur", destination: shop.stripe_account_id, source_transaction: p.orders.charge_id, transfer_group: p.order_id, metadata: { order_shop_id: p.id, payout_request: pr.id } },
          { idempotencyKey: `transfer-${p.id}` },
        );
        await db.from("order_shops").update({ transfer_id: tr.id, transfer_error: null }).eq("id", p.id);
      } catch (e) {
        error = (e as Error).message?.slice(0, 300) || "erreur";
        await db.from("order_shops").update({ transfer_error: error }).eq("id", p.id);
      }
    }
    await db.from("payout_requests").update(error
      ? { status: "erreur", note: `Virement interrompu : ${error}` }
      : { status: "payee", note: (note || `Virement de ${euros(pr.amount_cents)} envoyé. Il arrive sur votre compte bancaire sous 2 à 5 jours ouvrés.`).slice(0, 500), decided_at: new Date().toISOString() }).eq("id", pr.id);
    if (error) throw new HttpError(502, `Virement interrompu : ${error}`);
    await mailPayout(db, pr.id, "payee");
    return { ok: true };
  }

  // Côté vendeur
  const { data: shop } = await db.from("shops").select("id,verification,charges_enabled,stripe_account_id").eq("owner_id", u.id).single();
  if (!shop) throw new HttpError(404, "Créez d'abord votre boutique.");
  const s = await state(db, shop.id);
  const verified = shop.verification === "validee";

  if (action === "request") {
    if (!shop.stripe_account_id || !shop.charges_enabled) throw new HttpError(409, "Enregistrez d'abord votre RIB (bouton « Enregistrer mon RIB »).");
    if (!s.available.length) throw new HttpError(409, "Aucune somme disponible. L'argent d'une vente devient disponible quand vous marquez la commande comme remise ou réalisée.");
    let room = verified ? Infinity : s.limit - s.used_cents;
    const take: Part[] = [];
    for (const p of s.available) if (p.payout_cents <= room) { take.push(p); room -= p.payout_cents; }
    if (!take.length) throw new HttpError(409, `Vous avez atteint le plafond de ${euros(s.limit)} sans justificatif. Déposez vos justificatifs dans « Mon statut » : l'équipe les vérifie et débloque vos virements.`);
    const gross = take.reduce((n, p) => n + p.payout_cents, 0);
    const maxPart = Math.max(...take.map((p) => p.payout_cents));
    const fee = s.payoutFee > 0 && maxPart > s.payoutFee ? s.payoutFee : 0;
    const amount = gross - fee;
    const { data: created, error } = await db.from("payout_requests").insert({ shop_id: shop.id, amount_cents: amount, parts: take.map((p) => p.id), ...(fee ? { fee_cents: fee } : {}) }).select("id").single();
    if (error) throw new Error(error.message);
    if (created) await mailPayout(db, created.id, "demandee");
    const left = s.available.length - take.length;
    return { ok: true, amount_cents: amount, message: left ? `Demande de ${euros(amount)} envoyée${fee ? ` (${euros(fee)} de frais de virement déduits)` : ""}. Le reste dépasse votre plafond sans justificatif.` : `Demande de ${euros(amount)} envoyée${fee ? ` (${euros(fee)} de frais de virement déduits)` : ""}. L'équipe la valide en général sous 48 h.` };
  }

  let bank: string | null = null;
  if (shop.stripe_account_id) {
    try {
      const acc = await stripe().accounts.retrieve(shop.stripe_account_id);
      const b = acc.external_accounts?.data?.find((x) => x.object === "bank_account") as { last4?: string; bank_name?: string | null } | undefined;
      if (b?.last4) bank = `${b.bank_name ? b.bank_name + " · " : ""}IBAN se terminant par ${b.last4}`;
    } catch { /* ignore */ }
  }
  return {
    available_cents: s.available_cents, pending_cents: s.pending_cents, requested_cents: s.requested_cents, paid_cents: s.paid_cents,
    limit_cents: verified ? null : s.limit, used_cents: s.used_cents, payout_fee_cents: s.payoutFee, verified, rib: !!shop.charges_enabled, bank, requests: s.requests,
  };
});
