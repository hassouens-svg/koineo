import { admin } from "./_lib.js";

type DB = ReturnType<typeof admin>;
const FROM = process.env.MAIL_FROM || "KOINÉO <notification@koineo-connect.com>";

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const euros = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

const WEB = "https://www.koineo-connect.com";
const F = "Poppins,'Segoe UI',Helvetica,Arial,sans-serif";

/** Encadré récapitulatif (montant, commande, date…) à glisser dans les paragraphes. */
export function box(rows: [string, string][]) {
  const r = rows.map(([k, v]) => `<tr><td style="padding:7px 0;font-size:13px;color:#6b7686;font-family:${F}">${esc(k)}</td><td align="right" style="padding:7px 0;font-size:14px;font-weight:600;color:#182B45;font-family:${F}">${esc(v)}</td></tr>`).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3EF;border-left:3px solid #C7A66A;padding:8px 16px;margin:4px 0 6px">${r}</table>`;
}

/** Mise en page commune aux couleurs KOINÉO : logo, bandeau nuit, filet or, bouton bordeaux. */
export function layout(title: string, paragraphs: string[], cta?: { label: string; path: string }, opts: { kicker?: string; preheader?: string } = {}) {
  const p = paragraphs.filter(Boolean).map((t) => t.startsWith("<table") ? t : `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#3b4a5e;font-family:${F}">${t}</p>`).join("");
  const btn = cta ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 6px"><tr><td style="background:#762F43"><a href="${WEB}${cta.path}" style="display:inline-block;padding:14px 26px;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;font-family:${F}">${esc(cta.label)} &rarr;</a></td></tr></table>` : "";
  const kicker = opts.kicker ? `<p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;color:#C7A66A;font-family:${F}">${esc(opts.kicker)}</p>` : "";
  const pre = `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(opts.preheader ?? title)}</div>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#F5F3EF">${pre}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3EF;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff">
<tr><td style="background:#182B45;padding:22px 28px">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="padding-right:12px"><img src="${WEB}/mail/logo-white.png" width="40" height="36" alt="" style="display:block;border:0"></td>
    <td style="font-family:${F};font-size:20px;font-weight:700;letter-spacing:3px;color:#ffffff">KOINÉO<span style="color:#C7A66A">.</span><br><span style="font-size:10px;font-weight:500;letter-spacing:1.5px;color:#a9b4c4;text-transform:uppercase">Communauté · Marketplace · Solidarité</span></td>
  </tr></table>
</td></tr>
<tr><td style="height:3px;background:#C7A66A;line-height:3px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:32px 28px 24px">${kicker}<h1 style="margin:0 0 18px;font-size:23px;line-height:1.3;color:#182B45;font-family:${F};font-weight:700">${esc(title)}</h1>${p}${btn}</td></tr>
<tr><td style="padding:0 28px 26px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #ece8e1"><tr><td style="padding-top:16px;font-size:12px;line-height:1.6;color:#8a94a3;font-family:${F}">🔒 Paiements protégés et échanges sur KOINÉO uniquement. Nous ne vous demanderons jamais vos coordonnées bancaires par e-mail.</td></tr></table></td></tr>
<tr><td style="background:#182B45;padding:18px 28px;font-family:${F};font-size:12px;line-height:1.7;color:#a9b4c4" align="center">
  <a href="${WEB}/mon-espace" style="color:#ffffff;text-decoration:none">Mon espace</a> &nbsp;·&nbsp; <a href="${WEB}/marketplace" style="color:#ffffff;text-decoration:none">Marketplace</a> &nbsp;·&nbsp; <a href="${WEB}/aide" style="color:#ffffff;text-decoration:none">Aide</a><br>
  <span style="color:#C7A66A">koineo-connect.com</span> — Ensemble, on avance.
</td></tr>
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
      box([["Commande", `n° ${o.number}`], ["Total payé", euros(o.total_cents)]]), lines.join("<br>"),
      "Le vendeur est prévenu. Vous échangez avec lui dans la messagerie de la commande. Il n'est payé qu'une fois la commande remise.",
    ], { label: "Suivre ma commande", path: `/commande/${o.id}` }, { kicker: "Paiement confirmé" }));
    for (const p of parts ?? []) {
      const shop = p.shops as unknown as { owner_id: string; name: string };
      const items = ((p.order_items ?? []) as { title: string; qty: number; variant: string | null }[]).map((i) => `• ${esc(i.title)}${i.variant ? ` (${esc(i.variant)})` : ""} × ${i.qty}`);
      await sendMail(await emailOf(db, shop.owner_id), `Nouvelle commande n° ${o.number}`, layout("Vous avez une nouvelle commande !", [
        box([["Commande", `n° ${o.number}`], ["Votre part", euros(p.payout_cents)], ["Remise", p.delivery === "livraison" ? "à livrer" : "retrait / sur place"]]), items.join("<br>"),
        "Préparez-la, puis indiquez son avancement dans « Commandes ». L'argent devient disponible quand vous la marquez comme remise.",
      ], { label: "Voir la commande", path: "/ma-boutique?tab=commandes" }, { kicker: "Nouvelle vente" }));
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
      ], { label: "Mes paiements", path: "/ma-boutique?tab=paiements" }, { kicker: "Virement" }));
    }
  });
}


export { esc };
