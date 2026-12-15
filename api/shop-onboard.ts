import { SITE, HttpError, admin, body, handler, stripe, user } from "./_lib.js";

/**
 * Le vendeur active les paiements de sa boutique.
 * KOINÉO crée son compte Stripe Connect (Express) puis renvoie le lien du
 * formulaire Stripe où il saisit son identité et son IBAN.
 * action = "onboard" (par défaut) | "status" | "dashboard"
 */
export default handler(async (req) => {
  const u = await user(req);
  const { action = "onboard" } = body<{ action?: string }>(req);
  const db = admin();
  const { data: shop } = await db.from("shops").select("*").eq("owner_id", u.id).single();
  if (!shop) throw new HttpError(404, "Créez d'abord votre boutique.");
  const st = stripe();

  if (action === "status") {
    if (!shop.stripe_account_id) return { charges_enabled: false, payouts_enabled: false, details_submitted: false };
    const acc = await st.accounts.retrieve(shop.stripe_account_id);
    const flags = { charges_enabled: acc.capabilities?.transfers === "active", payouts_enabled: !!acc.payouts_enabled, details_submitted: !!acc.details_submitted };
    await db.from("shops").update(flags).eq("id", shop.id);
    const bank = acc.external_accounts?.data?.find((x) => x.object === "bank_account") as { last4?: string; bank_name?: string | null } | undefined;
    return { ...flags, requirements: acc.requirements?.currently_due ?? [], bank: bank?.last4 ? `${bank.bank_name ? bank.bank_name + " · " : ""}IBAN se terminant par ${bank.last4}` : null };
  }

  if (action === "dashboard") {
    if (!shop.stripe_account_id) throw new HttpError(400, "Activez d'abord les paiements.");
    const link = await st.accounts.createLoginLink(shop.stripe_account_id);
    return { url: link.url };
  }

  let accountId: string = shop.stripe_account_id;
  if (!accountId) {
    const acc = await st.accounts.create({
      type: "express",
      country: "FR",
      email: u.email,
      capabilities: { transfers: { requested: true } },
      business_profile: { name: shop.name, url: `${SITE}/boutiques/${shop.slug}`, mcc: "5399", product_description: shop.tagline || "Vente sur KOINÉO" },
      settings: { payouts: { schedule: { interval: "daily" } } },
      metadata: { shop_id: shop.id, owner_id: u.id },
    });
    accountId = acc.id;
    await db.from("shops").update({ stripe_account_id: accountId }).eq("id", shop.id);
  }
  const link = await st.accountLinks.create({
    account: accountId,
    type: "account_onboarding",
    refresh_url: `${SITE}/ma-boutique?stripe=retry`,
    return_url: `${SITE}/ma-boutique?stripe=retour`,
  });
  return { url: link.url };
});
