import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Eye, EyeOff, Loader2, Mail, Rocket } from "lucide-react";
import { toast } from "../../lib/demo";
import { saveExamples, saveVitrine, useExamples, useVitrine, VITRINE_SEUIL, type Vitrine } from "../../lib/site";
import { useQuery } from "../../lib/shop";
import { supabase } from "../../lib/supabase";

type Msg = { id: string; name: string; email: string; subject: string; message: string; status: string; created_at: string };
const SQL_HINT = "Il manque une mise à jour de la base : lancez le fichier 0008_lancement.sql dans Supabase → SQL Editor.";

export default function LaunchAdmin() {
  const examples = useExamples();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const toggle = async (v: boolean) => {
    setBusy(true);
    const err = await saveExamples(v);
    setBusy(false); setConfirm(false);
    if (err) toast(err === "colonne" ? SQL_HINT : "Enregistrement impossible : " + err, "error");
    else toast(v ? "Les exemples sont de nouveau affichés" : "Tous les contenus fictifs sont retirés du site");
  };
  return (
    <>
      <div className="mb-6"><h1 className="title text-[24px]">Lancement</h1><p className="mt-0.5 text-[13px] text-nuit-400">Préparer KOINÉO pour les premiers membres.</p></div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="border border-ligne bg-white">
          <div className="border-b border-ligne px-5 py-3.5"><h2 className="text-[14px] font-semibold">Contenus d'exemple</h2></div>
          <div className="p-5">
            <div className="flex items-start gap-3">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded ${examples ? "bg-or-50 text-or-700" : "bg-ciel-50 text-ciel-700"}`}>{examples ? <Eye className="h-5 w-5" /> : <Check className="h-5 w-5" />}</span>
              <div>
                <div className="text-[15px] font-semibold">{examples ? "Le site affiche encore des exemples" : "Le site n'affiche que des contenus réels"}</div>
                <p className="mt-1 text-[13px] text-nuit-400">{examples
                  ? "Annonces, professionnels, églises, offres d'emploi, messages, projets et mentors d'exemple sont visibles. Retirez-les avant d'inviter les premiers membres."
                  : "Les rubriques qui n'ont pas encore de vrais contenus affichent « Bientôt ». Restent ouverts : boutiques, Tremplin (vrais projets), espace membre, aide et contact."}</p>
              </div>
            </div>
            {examples ? (
              confirm ? (
                <div className="mt-5 bg-bordeaux-50 p-4 text-[13px] text-bordeaux">
                  Tous les contenus fictifs vont disparaître du site pour tous les visiteurs. Les vraies données (comptes, boutiques, commandes, projets, pop-ups) ne sont pas touchées. Vous pourrez revenir en arrière.
                  <div className="mt-3 flex gap-2"><button onClick={() => toggle(false)} disabled={busy} className="btn-accent btn-sm">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Oui, tout retirer</button><button onClick={() => setConfirm(false)} className="btn-ghost btn-sm">Annuler</button></div>
                </div>
              ) : <button onClick={() => setConfirm(true)} className="btn-accent mt-5"><EyeOff className="h-4 w-4" />Retirer tous les contenus fictifs</button>
            ) : <button onClick={() => toggle(true)} disabled={busy} className="btn-ghost mt-5">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}Réafficher les exemples</button>}
          </div>
        </section>

        <VitrineBox />

        <section className="border border-ligne bg-white">
          <div className="border-b border-ligne px-5 py-3.5"><h2 className="flex items-center gap-2 text-[14px] font-semibold"><Rocket className="h-4 w-4 text-bordeaux" />Avant d'ouvrir</h2></div>
          <ol className="grid gap-3 p-5 text-[13px]">
            {([
              ["Paiements prêts (4 coches vertes)", "/admin/boutiques"],
              ["Faire un achat test avec la carte 4242 4242 4242 4242", "/marketplace"],
              ["Retirer les contenus fictifs (ci-contre)", null],
              ["Relire l'aide et la foire aux questions", "/aide"],
              ["Compléter les mentions légales (SIRET) et les CGV", "/legal"],
              ["Passer Stripe en mode réel (clé sk_live)", null],
              ["Changer le mot de passe administrateur", "/mot-de-passe"],
            ] as [string, string | null][]).map(([t, to], i) => (
              <li key={t} className="flex items-center gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-nuit-50 text-[12px] font-semibold">{i + 1}</span>{to ? <Link to={to} className="text-ciel-600 hover:underline">{t}</Link> : <span>{t}</span>}</li>
            ))}
          </ol>
        </section>
      </div>
      <Messages />
    </>
  );
}

function Messages() {
  const [list, reload, loading] = useQuery(async () => {
    if (!supabase) return null;
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200);
    return error ? null : (data as Msg[]);
  }, []);
  const set = async (m: Msg, status: string) => { await supabase!.from("contact_messages").update({ status }).eq("id", m.id); reload(); };
  return (
    <section className="mt-6 border border-ligne bg-white">
      <div className="flex items-center justify-between border-b border-ligne px-5 py-3.5"><h2 className="flex items-center gap-2 text-[14px] font-semibold"><Mail className="h-4 w-4 text-ciel-600" />Messages de contact et newsletter</h2><span className="text-[12px] text-nuit-400">{list?.filter((m) => m.status === "nouveau").length ?? 0} nouveau(x)</span></div>
      {loading ? <div className="p-5"><Loader2 className="h-5 w-5 animate-spin text-nuit-300" /></div> : list === null ? <p className="p-5 text-[13px] text-bordeaux">{SQL_HINT}</p> : !list?.length ? <p className="p-5 text-[13px] text-nuit-400">Aucun message pour l'instant.</p> : (
        <div className="divide-y divide-ligne">
          {list.map((m) => (
            <div key={m.id} className={`p-5 ${m.status === "nouveau" ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[14px] font-semibold">{m.subject} · {m.name}</div><div className="text-[12px] text-nuit-400">{new Date(m.created_at).toLocaleString("fr-FR")}</div></div>
              <a href={`mailto:${m.email}?subject=${encodeURIComponent("KOINÉO — " + m.subject)}`} className="text-[13px] text-ciel-600">{m.email}</a>
              {m.message && <p className="mt-2 whitespace-pre-line text-[14px] text-nuit-500">{m.message}</p>}
              <div className="mt-3 flex gap-2">{m.status === "nouveau" ? <button onClick={() => set(m, "traite")} className="btn-ghost btn-sm"><Check className="h-4 w-4" />Marquer traité</button> : <button onClick={() => set(m, "nouveau")} className="btn-ghost btn-sm">Remettre à traiter</button>}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function VitrineBox() {
  const v = useVitrine();
  const [busy, setBusy] = useState(false);
  const pick = async (x: Vitrine) => {
    setBusy(true);
    const err = await saveVitrine(x);
    setBusy(false);
    if (err) toast(err === "colonne" ? "Il manque la mise à jour de la base : lancez le fichier 0010_solidarite.sql dans Supabase → SQL Editor." : "Enregistrement impossible : " + err, "error");
    else toast("Réglage enregistré pour tous les visiteurs");
  };
  const opts: [Vitrine, string, string][] = [
    ["auto", "Automatique (conseillé)", `Les exemples s'affichent tant qu'une recherche compte moins de ${VITRINE_SEUIL} vraies offres, puis disparaissent d'eux-mêmes.`],
    ["on", "Toujours afficher", "Les exemples restent visibles, même quand les vraies offres sont nombreuses."],
    ["off", "Ne jamais afficher", "Seules les vraies offres, boutiques, dons et missions sont visibles."],
  ];
  return (
    <section className="border border-ligne bg-white">
      <div className="border-b border-ligne px-5 py-3.5"><h2 className="text-[14px] font-semibold">Exemples de la Marketplace et de Solidarité</h2></div>
      <div className="grid gap-2 p-5">
        <p className="mb-2 text-[13px] text-nuit-400">Des offres, boutiques, dons, collectes et missions d'exemple montrent aux visiteurs ce qu'ils peuvent faire. Ils portent toujours l'étiquette « Exemple » et ne peuvent être ni achetés ni contactés.</p>
        {opts.map(([k, l, d]) => (
          <button key={k} disabled={busy} onClick={() => pick(k)} className={`flex items-start gap-3 border p-3 text-left ${v === k ? "border-nuit bg-nuit-50" : "border-ligne hover:border-nuit-200"}`}>
            <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${v === k ? "border-nuit" : "border-nuit-200"}`}>{v === k && <span className="h-2 w-2 rounded-full bg-nuit" />}</span>
            <span><span className="block text-[14px] font-medium">{l}</span><span className="block text-[12px] text-nuit-400">{d}</span></span>
          </button>
        ))}
      </div>
    </section>
  );
}
