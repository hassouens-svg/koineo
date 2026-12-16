import { createClient } from "@supabase/supabase-js";
import { handler } from "./_lib.js";

/**
 * Appel quotidien (tâche planifiée Vercel, voir vercel.json) : une petite lecture
 * dans la base pour que le projet Supabase gratuit ne soit jamais mis en pause.
 */
export default handler(async () => {
  const sb = createClient(process.env.VITE_SUPABASE_URL || "", process.env.VITE_SUPABASE_ANON_KEY || "", { auth: { persistSession: false } });
  const { error } = await sb.from("marketplace_settings").select("id").eq("id", 1).maybeSingle();
  return { ok: !error, at: new Date().toISOString() };
});
