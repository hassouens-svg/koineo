import { HttpError, admin, body, handler, isStaff, user } from "./_lib.js";

/**
 * Gestion des membres par l'équipe (liste avec e-mails, rôle, suspension).
 * Seul un super administrateur change les rôles ; toute action est notée au journal.
 */
const ROLES = ["membre", "moderateur", "gestionnaire_pro", "gestionnaire_communaute", "super_admin"];

export default handler(async (req) => {
  const u = await user(req);
  if (!(await isStaff(u))) throw new HttpError(403, "Réservé à l'administration.");
  const db = admin();
  const { action = "list", id, role } = body<{ action?: string; id?: string; role?: string }>(req);
  const { data: me } = await db.from("profiles").select("role").eq("id", u.id).single();
  const log = (what: string, payload: unknown) => db.from("admin_log").insert({ admin_id: u.id, action: what, payload });

  if (action === "list") {
    const users: { id: string; email?: string; created_at: string; last_sign_in_at?: string | null; banned_until?: string | null; app_metadata?: { provider?: string } }[] = [];
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error(error.message);
      users.push(...(data.users as typeof users));
      if (data.users.length < 1000) break;
    }
    const { data: profiles } = await db.from("profiles").select("*");
    const { data: shops } = await db.from("shops").select("owner_id,name,slug,published");
    const pm = new Map((profiles ?? []).map((p) => [p.id, p]));
    const sm = new Map((shops ?? []).map((s) => [s.owner_id, s]));
    return {
      me: me?.role,
      users: users.map((x) => ({
        id: x.id, email: x.email ?? "", created_at: x.created_at, last_sign_in_at: x.last_sign_in_at ?? null,
        banned: !!x.banned_until && new Date(x.banned_until) > new Date(), provider: x.app_metadata?.provider ?? "email",
        profile: pm.get(x.id) ?? null, shop: sm.get(x.id) ?? null,
      })).sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)),
    };
  }

  if (!id) throw new HttpError(400, "Membre manquant.");
  if (id === u.id) throw new HttpError(400, "Vous ne pouvez pas modifier votre propre compte ici.");

  if (action === "role") {
    if (me?.role !== "super_admin") throw new HttpError(403, "Seul un super administrateur change les rôles.");
    if (!role || !ROLES.includes(role)) throw new HttpError(400, "Rôle inconnu.");
    const { error } = await db.from("profiles").update({ role }).eq("id", id);
    if (error) throw new Error(error.message);
    await log("Rôle modifié", { id, role });
    return { ok: true };
  }
  if (action === "ban" || action === "unban") {
    const { data: target } = await db.from("profiles").select("role").eq("id", id).single();
    if (target?.role === "super_admin") throw new HttpError(403, "Impossible de suspendre un super administrateur.");
    const { error } = await db.auth.admin.updateUserById(id, { ban_duration: action === "ban" ? "87600h" : "none" });
    if (error) throw new Error(error.message);
    if (action === "ban") await db.from("shops").update({ status: "suspendue" }).eq("owner_id", id);
    await log(action === "ban" ? "Compte suspendu" : "Compte réactivé", { id });
    return { ok: true };
  }
  throw new HttpError(400, "Action inconnue.");
});
