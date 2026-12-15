import { HttpError, admin, body, handler, user } from "./_lib.js";

/** Le membre supprime définitivement son compte. */
export default handler(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "Méthode non autorisée");
  const u = await user(req);
  const { confirm } = body<{ confirm?: string }>(req);
  if ((confirm || "").trim().toUpperCase() !== "SUPPRIMER") throw new HttpError(400, "Tapez SUPPRIMER pour confirmer.");
  const db = admin();
  const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("buyer_id", u.id).eq("status", "payee");
  const { data: shop } = await db.from("shops").select("id").eq("owner_id", u.id).maybeSingle();
  const sold = shop ? (await db.from("order_shops").select("id", { count: "exact", head: true }).eq("shop_id", shop.id).neq("status", "en_attente")).count : 0;
  if ((count ?? 0) > 0 || (sold ?? 0) > 0) throw new HttpError(409, "Votre compte a des commandes que nous devons conserver (obligation comptable). Écrivez-nous depuis la page Contact : nous anonymisons votre compte.");
  // Commandes jamais payées : on les retire pour pouvoir supprimer le profil.
  await db.from("orders").delete().eq("buyer_id", u.id).neq("status", "payee");
  const { error } = await db.auth.admin.deleteUser(u.id);
  if (error) throw new Error(error.message);
  return { deleted: true };
});
