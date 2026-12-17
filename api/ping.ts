import { createClient } from "@supabase/supabase-js";
import { admin, handler } from "./_lib.js";
import { box, emailOf, layout, once, safe, sendMail } from "./_mail.js";

/**
 * Appel quotidien (tâche planifiée Vercel, voir vercel.json) :
 * 1. une petite lecture pour que le projet Supabase gratuit ne soit jamais mis en pause ;
 * 2. les rappels de rendez-vous du lendemain (client et vendeur), une seule fois chacun ;
 * 3. le ménage des demandes de rendez-vous dont la date est passée sans réponse.
 * Sans danger si on l'appelle plusieurs fois : chaque rappel n'est envoyé qu'une fois.
 */
export default handler(async () => {
  const sb = createClient(process.env.VITE_SUPABASE_URL || "", process.env.VITE_SUPABASE_ANON_KEY || "", { auth: { persistSession: false } });
  const { error } = await sb.from("marketplace_settings").select("id").eq("id", 1).maybeSingle();
  let reminders = 0, expired = 0;
  await safe(async () => {
    const db = admin();
    const now = Date.now();
    const { data: old } = await db.from("bookings").update({ status: "annulee", seller_note: "Demande expirée : le vendeur n'a pas répondu avant la date." }).in("status", ["demandee"]).lt("starts_at", new Date(now).toISOString()).select("id");
    expired = old?.length ?? 0;
    const { data: list } = await db.from("bookings").select("id,title,starts_at,status,buyer_id,shops(name,owner_id,city)")
      .in("status", ["acceptee", "payee"]).gte("starts_at", new Date(now + 6 * 3600e3).toISOString()).lte("starts_at", new Date(now + 42 * 3600e3).toISOString());
    for (const b of list ?? []) {
      if (!(await once(db, `remind:${b.id}`))) continue;
      const shop = b.shops as unknown as { name: string; owner_id: string; city: string | null };
      const when = new Date(b.starts_at).toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
      const unpaid = b.status === "acceptee";
      await sendMail(await emailOf(db, b.buyer_id), `Rappel : votre rendez-vous ${when}`, layout("C'est bientôt !", [
        box([["Prestation", String(b.title)], ["Quand", when], ["Avec", shop.name]]),
        unpaid ? "Votre rendez-vous est accepté mais <b>pas encore payé</b> : réglez-le depuis votre panier pour le garder." : "Votre rendez-vous est payé. Un empêchement ? Prévenez le vendeur dans la messagerie de la commande.",
      ], { label: unpaid ? "Payer mon rendez-vous" : "Voir mes rendez-vous", path: unpaid ? "/panier" : "/mon-espace" }, { kicker: "Rappel de rendez-vous" }));
      await sendMail(await emailOf(db, shop.owner_id), `Rappel : rendez-vous ${when}`, layout("Rendez-vous à venir", [
        box([["Prestation", String(b.title)], ["Quand", when], ["Statut", unpaid ? "accepté, pas encore payé" : "payé"]]),
        "Retrouvez tous vos rendez-vous dans votre agenda.",
      ], { label: "Ouvrir mon agenda", path: "/ma-boutique?tab=agenda" }, { kicker: "Rappel de rendez-vous" }));
      reminders++;
    }
  });
  return { ok: !error, reminders, expired, at: new Date().toISOString() };
});
