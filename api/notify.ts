import { HttpError, admin, body, handler, user } from "./_lib.js";
import { emailOf, esc, layout, nameOf, once, safe, sendMail, staffEmails } from "./_mail.js";

/**
 * Le navigateur signale qu'il vient de faire quelque chose (rendez-vous, message, avis…).
 * Le serveur relit tout dans la base, vérifie que la personne y a part, choisit seul
 * le destinataire et n'envoie jamais deux fois le même e-mail.
 */
const when = (d: string) => new Date(d).toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const hour = () => new Date().toISOString().slice(0, 13);

export default handler(async (req) => {
  const u = await user(req);
  const { type, id } = body<{ type?: string; id?: string }>(req);
  if (!type || (!["welcome", "report"].includes(type) && !/^[0-9a-f-]{36}$/i.test(id ?? ""))) throw new HttpError(400, "Demande incomplète.");
  const db = admin();

  if (type === "welcome") {
    if (!(await once(db, `welcome:${u.id}`))) return { sent: false };
    const first = await nameOf(db, u.id);
    await sendMail(u.email, "Bienvenue sur KOINÉO", layout(`Bienvenue${first ? " " + esc(first) : ""} !`, [
      "Votre compte KOINÉO est prêt. Vous pouvez dès maintenant acheter auprès des membres, ouvrir votre boutique, donner ou demander de l'aide.",
      "Rappel : tout se passe sur le site. Les paiements sont protégés et vous échangez dans la messagerie, sans donner votre numéro.",
    ], { label: "Découvrir la Marketplace", path: "/marketplace" }));
    return { sent: true };
  }

  if (type === "booking") {
    const { data: b } = await db.from("bookings").select("*, shops(owner_id,name)").eq("id", id).maybeSingle();
    if (!b) throw new HttpError(404, "Rendez-vous introuvable.");
    const shop = b.shops as { owner_id: string; name: string };
    if (u.id !== b.buyer_id && u.id !== shop.owner_id) throw new HttpError(403, "Accès refusé.");
    if (!(await once(db, `booking:${b.id}:${b.status}`))) return { sent: false };
    const t = `${esc(b.title)}, ${when(b.starts_at)}`;
    if (b.status === "demandee") {
      await sendMail(await emailOf(db, shop.owner_id), "Nouvelle demande de rendez-vous", layout("Vous avez une demande de rendez-vous", [
        `<b>${esc(await nameOf(db, b.buyer_id))}</b> souhaite réserver : <b>${t}</b>.`, b.note ? `Son message : « ${esc(b.note)} »` : "",
        "Acceptez ou refusez la demande depuis votre agenda. Sans réponse, le client ne peut pas payer.",
      ].filter(Boolean), { label: "Ouvrir mon agenda", path: "/ma-boutique?tab=agenda" }));
    } else if (b.status === "acceptee") {
      await sendMail(await emailOf(db, b.buyer_id), "Rendez-vous accepté", layout("Votre rendez-vous est accepté", [
        `${esc(shop.name)} a accepté votre rendez-vous : <b>${t}</b>.`, b.seller_note ? `Message du prestataire : « ${esc(b.seller_note)} »` : "",
        "Il ne reste plus qu'à régler en ligne pour le confirmer.",
      ].filter(Boolean), { label: "Payer et confirmer", path: "/mon-espace?tab=rendez-vous" }));
    } else if (b.status === "refusee" || b.status === "annulee") {
      const toBuyer = u.id === shop.owner_id;
      await sendMail(await emailOf(db, toBuyer ? b.buyer_id : shop.owner_id), "Rendez-vous annulé", layout(b.status === "refusee" ? "Rendez-vous refusé" : "Rendez-vous annulé", [
        `Le rendez-vous <b>${t}</b> ${b.status === "refusee" ? `n'a pas pu être accepté par ${esc(shop.name)}` : `a été annulé par ${toBuyer ? esc(shop.name) : "le client"}`}.`,
        b.seller_note && toBuyer ? `Message : « ${esc(b.seller_note)} »` : "", toBuyer ? "Vous pouvez choisir un autre créneau quand vous voulez." : "",
      ].filter(Boolean), toBuyer ? { label: "Voir la Marketplace", path: "/marketplace" } : { label: "Mon agenda", path: "/ma-boutique?tab=agenda" }));
    }
    return { sent: true };
  }

  if (type === "order_message") {
    const { data: m } = await db.from("order_messages").select("id,sender_id,order_shop_id,order_shops(id,order_id,shops(owner_id,name),orders(buyer_id,number))").eq("id", id).maybeSingle();
    if (!m || m.sender_id !== u.id) throw new HttpError(404, "Message introuvable.");
    const part = m.order_shops as unknown as { order_id: string; shops: { owner_id: string; name: string }; orders: { buyer_id: string; number: number } };
    const toSeller = u.id === part.orders.buyer_id;
    const to = toSeller ? part.shops.owner_id : part.orders.buyer_id;
    if (!(await once(db, `omsg:${m.order_shop_id}:${to}:${hour()}`))) return { sent: false };
    await sendMail(await emailOf(db, to), `Nouveau message sur la commande n° ${part.orders.number}`, layout("Vous avez un nouveau message", [
      `${toSeller ? "Votre client" : esc(part.shops.name)} vous a écrit au sujet de la commande n° ${part.orders.number}.`, "Répondez directement sur KOINÉO.",
    ], { label: "Lire le message", path: toSeller ? "/ma-boutique?tab=commandes" : `/commande/${part.order_id}` }));
    return { sent: true };
  }

  if (type === "thread_message") {
    const { data: m } = await db.from("thread_messages").select("id,sender_id,thread_id,threads(owner_id,member_id,title)").eq("id", id).maybeSingle();
    if (!m || m.sender_id !== u.id) throw new HttpError(404, "Message introuvable.");
    const t = m.threads as unknown as { owner_id: string; member_id: string; title: string };
    const to = u.id === t.owner_id ? t.member_id : t.owner_id;
    if (!(await once(db, `tmsg:${m.thread_id}:${to}:${hour()}`))) return { sent: false };
    await sendMail(await emailOf(db, to), "Nouveau message sur KOINÉO", layout("Vous avez un nouveau message", [
      `${esc(await nameOf(db, u.id))} vous a écrit au sujet de « ${esc(t.title)} ».`, "Répondez directement sur KOINÉO, sans donner votre numéro.",
    ], { label: "Lire le message", path: `/echanges/${m.thread_id}` }));
    return { sent: true };
  }

  if (type === "order_status") {
    const { data: p } = await db.from("order_shops").select("id,status,tracking,order_id,shops(owner_id,name),orders(buyer_id,number)").eq("id", id).maybeSingle();
    if (!p) throw new HttpError(404, "Commande introuvable.");
    const part = p as unknown as { status: string; tracking: string | null; order_id: string; shops: { owner_id: string; name: string }; orders: { buyer_id: string; number: number } };
    if (u.id !== part.shops.owner_id) throw new HttpError(403, "Accès refusé.");
    const text: Record<string, [string, string]> = {
      prete: ["Votre commande est prête", `${esc(part.shops.name)} a préparé votre commande : vous pouvez venir la retirer.`],
      expediee: ["Votre commande est en route", `${esc(part.shops.name)} a expédié votre commande.${part.tracking ? ` Suivi : ${esc(part.tracking)}` : ""}`],
      livree: ["Commande remise : donnez votre avis", `${esc(part.shops.name)} indique que votre commande a été remise. Un souci ? Écrivez-lui dans la messagerie de la commande. Tout va bien ? Laissez un avis, cela aide toute la communauté.`],
    };
    const t = text[part.status];
    if (!t || !(await once(db, `part:${id}:${part.status}`))) return { sent: false };
    await sendMail(await emailOf(db, part.orders.buyer_id), `${t[0]} (n° ${part.orders.number})`, layout(t[0], [t[1]], { label: part.status === "livree" ? "Laisser un avis" : "Voir ma commande", path: `/commande/${part.order_id}` }));
    return { sent: true };
  }

  if (type === "review") {
    const { data: r } = await db.from("shop_reviews").select("id,rating,comment,author_id,shops(owner_id,name,slug)").eq("id", id).maybeSingle();
    if (!r || r.author_id !== u.id) throw new HttpError(404, "Avis introuvable.");
    const shop = r.shops as unknown as { owner_id: string; name: string; slug: string };
    if (!(await once(db, `review:${r.id}`))) return { sent: false };
    await sendMail(await emailOf(db, shop.owner_id), `Nouvel avis : ${"★".repeat(r.rating)}`, layout("Un client a laissé un avis", [
      `Note : <b>${r.rating}/5</b>${r.comment ? `<br>« ${esc(r.comment)} »` : ""}`, "Vous pouvez y répondre publiquement depuis votre page.",
    ], { label: "Voir et répondre", path: `/s/${shop.slug}#avis` }));
    return { sent: true };
  }

  if (type === "report") {
    const { data: r } = await db.from("reports").select("*").eq("reporter_id", u.id).gte("created_at", new Date(Date.now() - 120000).toISOString()).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!r || r.reporter_id !== u.id) return { sent: false };
    if (!(await once(db, `report:${r.id}`))) return { sent: false };
    for (const to of await staffEmails(db)) await safe(() => sendMail(to, "Nouveau signalement à traiter", layout("Nouveau signalement", [
      `Type : <b>${esc(r.target_type)}</b><br>Motif : <b>${esc(r.reason)}</b>${r.details ? `<br>« ${esc(r.details)} »` : ""}`,
    ], { label: "Traiter", path: "/admin/signalements" })));
    return { sent: true };
  }

  throw new HttpError(400, "Type inconnu.");
});

