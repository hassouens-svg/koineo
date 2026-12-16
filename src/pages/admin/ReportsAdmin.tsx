// Signalements envoyés par les membres, et avis clients à modérer.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, EyeOff, Eye, ExternalLink, Star, X } from "lucide-react";
import { REPORT_KINDS, REPORT_REASONS } from "../../components/Report";
import { toast } from "../../lib/demo";
import { useQuery, type Review } from "../../lib/shop";
import { supabase } from "../../lib/supabase";

type Rep = { id: number; reporter_id: string | null; target_type: string; target_id: string; reason: string; details: string | null; url: string | null; status: "ouvert" | "traite" | "rejete"; note: string | null; created_at: string };
const day = (d: string) => new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const SQL = "Il manque la mise à jour de la base : lancez le fichier KOINEO_avis_sites.sql dans Supabase → SQL Editor.";

export default function ReportsAdmin() {
  const [tab, setTab] = useState<"ouvert" | "fait" | "avis">("ouvert");
  const [n, setN] = useState(0);
  const [data, , loading] = useQuery(async () => {
    const [r, a] = await Promise.all([
      supabase!.from("reports").select("*").order("created_at", { ascending: false }).limit(300),
      supabase!.from("shop_reviews").select("*, shops(name,slug)").order("created_at", { ascending: false }).limit(300),
    ]);
    return { reports: (r.data ?? []) as Rep[], reviews: (a.data ?? []) as (Review & { shops: { name: string; slug: string } | null })[], missing: !!a.error };
  }, [n]);
  const reports = data?.reports ?? [];
  const open = reports.filter((r) => r.status === "ouvert");
  const done = reports.filter((r) => r.status !== "ouvert");
  const reviewById = new Map((data?.reviews ?? []).map((r) => [r.id, r]));

  const decide = async (r: Rep, status: "traite" | "rejete") => {
    const note = status === "traite" ? prompt("Note interne (facultatif) : ce que vous avez fait") ?? "" : "";
    const { error } = await supabase!.from("reports").update({ status, note: note || null }).eq("id", r.id);
    if (error) toast(error.message, "error"); else { toast(status === "traite" ? "Signalement traité" : "Signalement classé sans suite"); setN((x) => x + 1); }
  };
  const hide = async (id: string, hidden: boolean) => {
    const { error } = await supabase!.from("shop_reviews").update({ hidden }).eq("id", id);
    if (error) toast(error.message, "error"); else { toast(hidden ? "Avis masqué" : "Avis de nouveau visible"); setN((x) => x + 1); }
  };
  const link = (r: Rep) => {
    if (r.target_type === "boutique") return null;
    if (r.target_type === "produit") return `/produits/${r.target_id}`;
    if (["don", "aide", "collecte", "mission"].includes(r.target_type)) return `/solidarite/${r.target_type}/${r.target_id}`;
    return r.url;
  };

  const Item = ({ r }: { r: Rep }) => {
    const rev = r.target_type === "avis" ? reviewById.get(r.target_id) : undefined;
    const to = rev?.shops ? `/s/${rev.shops.slug}#avis` : link(r) || r.url;
    return (
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-2 text-[12px]"><span className="tag bg-nuit-50 text-nuit">{REPORT_KINDS[r.target_type] ?? r.target_type}</span><span className="tag bg-bordeaux-50 text-bordeaux">{REPORT_REASONS[r.reason] ?? r.reason}</span><span className="text-nuit-300">{day(r.created_at)}</span>{r.status !== "ouvert" && <span className="tag bg-ciel-50 text-ciel-700">{r.status === "traite" ? "Traité" : "Sans suite"}</span>}</div>
        {r.details && <p className="mt-2 whitespace-pre-line text-[14px]">« {r.details} »</p>}
        {rev && <div className="mt-2 border-l-2 border-or pl-3 text-[13px] text-nuit-500"><span className="inline-flex items-center gap-1 font-medium"><Star className="h-3.5 w-3.5 fill-or text-or" />{rev.rating}/5 · {rev.shops?.name}</span>{rev.comment && <p className="mt-1">« {rev.comment} »</p>}</div>}
        {r.note && <p className="mt-2 text-[12px] text-nuit-400">Note : {r.note}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {to && <Link to={to} target="_blank" className="btn-ghost btn-sm"><ExternalLink className="h-4 w-4" />Voir</Link>}
          {rev && <button onClick={() => hide(rev.id, !rev.hidden)} className="btn-ghost btn-sm">{rev.hidden ? <><Eye className="h-4 w-4" />Réafficher l'avis</> : <><EyeOff className="h-4 w-4" />Masquer l'avis</>}</button>}
          {r.status === "ouvert" && <><button onClick={() => decide(r, "traite")} className="btn-primary btn-sm"><Check className="h-4 w-4" />Traité</button><button onClick={() => decide(r, "rejete")} className="btn-ghost btn-sm"><X className="h-4 w-4" />Sans suite</button></>}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="mb-6"><h1 className="title text-[24px]">Signalements et avis</h1><p className="mt-0.5 text-[13px] text-nuit-400">Les membres signalent ce qui pose problème. Vous recevez un e-mail à chaque nouveau signalement. Pour suspendre une boutique : Admin → Boutiques.</p></div>
      {data?.missing && <p className="mb-4 bg-bordeaux-50 px-4 py-3 text-[13px] text-bordeaux">{SQL}</p>}
      <div className="mb-4 flex gap-1 border-b border-ligne">
        {([["ouvert", `À traiter (${open.length})`], ["fait", "Traités"], ["avis", `Avis clients (${data?.reviews.length ?? 0})`]] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 px-4 py-2.5 text-[14px] ${tab === k ? "border-nuit font-medium" : "border-transparent text-nuit-400"}`}>{l}</button>)}
      </div>
      {loading && !data ? <p className="text-nuit-300">Chargement…</p> : tab === "avis" ? (
        <div className="grid gap-3">{(data?.reviews ?? []).map((r) => (
          <div key={r.id} className={`card flex flex-wrap items-start gap-4 p-4 ${r.hidden ? "opacity-60" : ""}`}>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-2 text-[13px]"><span className="inline-flex items-center gap-1 font-semibold"><Star className="h-4 w-4 fill-or text-or" />{r.rating}/5</span><Link to={`/s/${r.shops?.slug}#avis`} className="text-ciel-600">{r.shops?.name}</Link><span className="text-nuit-300">{r.author_name} · {day(r.created_at)}</span></div>{r.comment && <p className="mt-1 text-[14px]">« {r.comment} »</p>}{r.reply && <p className="mt-1 text-[13px] text-nuit-400">Réponse : {r.reply}</p>}</div>
            <button onClick={() => hide(r.id, !r.hidden)} className="btn-ghost btn-sm">{r.hidden ? "Réafficher" : "Masquer"}</button>
          </div>
        ))}{!data?.reviews.length && <p className="text-nuit-400">Aucun avis pour l'instant.</p>}</div>
      ) : (
        <div className="grid gap-3">{(tab === "ouvert" ? open : done).map((r) => <Item key={r.id} r={r} />)}{!(tab === "ouvert" ? open : done).length && <p className="text-nuit-400">{tab === "ouvert" ? "Rien à traiter. 🎉" : "Aucun signalement traité pour l'instant."}</p>}</div>
      )}
    </>
  );
}
