import { SITE, admin } from "./_lib.js";

type DB = ReturnType<typeof admin>;
const FROM = process.env.MAIL_FROM || "KOINÉO <notification@koineo-connect.com>";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const euros = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

/** Mise en page commune : sobre, lisible sur téléphone, aux couleurs KOINÉO. */
export function layout(title: string, paragraphs: string[], cta?: { label: string; path: string }) {
  const p = paragraphs.map((t) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#3b4a5e">${t}</p>`).join("");
  const btn = cta ? `<p style="margin:24px 0 8px"><a href="${SITE}${cta.path}" style="display:inline-block;background:#182B45;color:#fff;text-decoration:none;padding:13px 22px;font-weight:600;font-size:15px">${esc(cta.label)}</a></p>` : "";
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#F5F3EF;font-family:Poppins,Segoe UI,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3EF;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff">
<tr><td style="background:#182B45;padding:18px 24px;color:#fff;font-size:18px;font-weight:700;letter-spacing:2px">KOINÉO<span style="color:#C7A66A">.</span></td></tr>
<tr><td style="padding:28px 24px 20px"><h1 style="margin:0 0 16px;font-size:21px;line-height:1.3;color:#182B45">${esc(title)}</h1>${p}${btn}</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #ece8e1;font-size:12px;line-height:1.5;color:#8a94a3">Paiements protégés et échanges sur KOINÉO uniquement : nous ne vous demanderons jamais vos coordonnées bancaires par e-mail.<br><a href="${SITE}/mon-espace" style="color:#4E95CF">Mon espace</a> · <a href="${SITE}/aide" style="color:#4E95CF">Aide</a></td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendMail(to: string | null | undefined, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], subject, html }),
    });
    if (!r.ok) console.error("e-mail", r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) { console.error("e-mail", (e as Error).message); return false; }
}

/** Vrai la première fois seulement pour une clé donnée (évite les doublons). */
export async function once(db: DB, key: string) {
  const { error } = await db.from("email_log").insert({ key });
  return !error;
}

export async function emailOf(db: DB, userId: string | null | undefined) {
  if (!userId) return null;
  const { data } = await db.auth.admin.getUserById(userId);
  return data.user?.email ?? null;
}

export async function nameOf(db: DB, userId: string | null | undefined) {
  if (!userId) return "";
  const { data } = await db.from("profiles").select("public_name").eq("id", userId).maybeSingle();
  return String(data?.public_name ?? "").split(" ")[0];
}

export async function staffEmails(db: DB) {
  const { data } = await db.from("profiles").select("id").eq("role", "super_admin").limit(5);
  const out: string[] = [];
  for (const p of data ?? []) { const e = await emailOf(db, p.id); if (e) out.push(e); }
  return out;
}

/** Envoi sans jamais bloquer l'action principale. */
export async function safe(fn: () => Promise<unknown>) {
  try { await fn(); } catch (e) { console.error("notification", (e as Error).message); }
}

/** E-mails après un paiement : client et vendeurs. Appelé par le webhook Stripe. */
export async function mailOrderPaid(db: ReturnType<typeof admin>, orderId: string) {
  await safe(async () => {
    if (!(await once(db, `paid:${orderId}`))) return;
    const { data: o } = await db.from("orders").select("id,number,buyer_id,buyer_email,total_cents").eq("id", orderId).single();
    const { data: parts } = await db.from("order_shops").select("id,payout_cents,delivery,shops(owner_id,name),order_items(title,qty,variant)").eq("order_id", orderId);
    if (!o) return;
    const lines = (parts ?? []).flatMap((p) => ((p.order_items ?? []) as { title: string; qty: number; variant: string | null }[]).map((i) => `• ${esc(i.title)}${i.variant ? ` (${esc(i.variant)})` : ""} × ${i.qty}`));
    await sendMail(o.buyer_email || (await emailOf(db, o.buyer_id)), `Commande n° ${o.number} confirmée`, layout("Merci, votre paiement est confirmé", [
      `Commande n° <b>${o.number}</b> · ${euros(o.total_cents)}`, lines.join("<br>"),
      "Le vendeur est prévenu. Vous échangez avec lui dans la messagerie de la commande. Il n'est payé qu'une fois la commande remise.",
    ], { label: "Suivre ma commande", path: `/commande/${o.id}` }));
    for (const p of parts ?? []) {
      const shop = p.shops as unknown as { owner_id: string; name: string };
      const items = ((p.order_items ?? []) as { title: string; qty: number; variant: string | null }[]).map((i) => `• ${esc(i.title)}${i.variant ? ` (${esc(i.variant)})` : ""} × ${i.qty}`);
      await sendMail(await emailOf(db, shop.owner_id), `Nouvelle commande n° ${o.number}`, layout("Vous avez une nouvelle commande !", [
        items.join("<br>"), `Votre part : <b>${euros(p.payout_cents)}</b> · ${p.delivery === "livraison" ? "à livrer" : "retrait / sur place"}`,
        "Préparez-la, puis indiquez son avancement dans « Commandes ». L'argent devient disponible quand vous la marquez comme remise.",
      ], { label: "Voir la commande", path: "/ma-boutique?tab=commandes" }));
    }
  });
}

/** E-mails autour des virements. */
export async function mailPayout(db: ReturnType<typeof admin>, requestId: string, what: "demandee" | "payee" | "refusee") {
  await safe(async () => {
    if (!(await once(db, `payout:${requestId}:${what}`))) return;
    const { data: r } = await db.from("payout_requests").select("id,amount_cents,note,shops(owner_id,name)").eq("id", requestId).single();
    if (!r) return;
    const shop = r.shops as unknown as { owner_id: string; name: string };
    if (what === "demandee") {
      for (const to of await staffEmails(db)) await sendMail(to, `Virement à valider : ${euros(r.amount_cents)}`, layout("Nouvelle demande de virement", [`${esc(shop.name)} demande un virement de <b>${euros(r.amount_cents)}</b>.`], { label: "Valider", path: "/admin/boutiques" }));
    } else {
      await sendMail(await emailOf(db, shop.owner_id), what === "payee" ? `Virement de ${euros(r.amount_cents)} envoyé` : "Demande de virement refusée", layout(what === "payee" ? "Votre virement est parti" : "Votre demande de virement est refusée", [
        what === "payee" ? `<b>${euros(r.amount_cents)}</b> ont été envoyés. Ils arrivent sur votre compte bancaire sous 2 à 5 jours ouvrés.` : `Message de l'équipe : « ${esc(r.note)} »`,
      ], { label: "Mes paiements", path: "/ma-boutique?tab=paiements" }));
    }
  });
}


export { esc };
