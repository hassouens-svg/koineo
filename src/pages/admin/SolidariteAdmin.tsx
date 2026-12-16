// Modération de Solidarité : collectes, demandes d'aide et missions à valider ; dons publiés.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, Loader2, Trash2, X } from "lucide-react";
import { toast } from "../../lib/demo";
import { useQuery } from "../../lib/shop";
import { supabase } from "../../lib/supabase";
import { CONDITION, HELP_KIND, MOD_STATUS } from "../Dons";

type Row = { id: string; title: string; city: string; status: string; created_at: string; organizer?: string; description?: string | null; kind?: string; condition?: string; needs?: string[]; place?: string | null };
const TABLES = [["drives", "Collectes", "collecte"], ["help_requests", "Demandes d'aide", "aide"], ["missions", "Missions", "mission"]] as const;
const SQL = "Il manque la mise à jour de la base : lancez le fichier 0010_solidarite.sql dans Supabase → SQL Editor.";
const day = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

export default function SolidariteAdmin() {
  const [tab, setTab] = useState<"attente" | "publie" | "dons">("attente");
  const [n, setN] = useState(0);
  const [data, , loading] = useQuery(async () => {
    const out: Record<string, Row[]> = {};
    let missing = false;
    for (const [t] of TABLES) {
      const { data, error } = await supabase!.from(t).select("*").order("created_at", { ascending: false }).limit(200);
      if (error) missing = true;
      out[t] = (data ?? []) as Row[];
    }
    const { data: gifts } = await supabase!.from("gifts").select("*").neq("status", "retire").order("created_at", { ascending: false }).limit(200);
    out.gifts = (gifts ?? []) as Row[];
    return { out, missing };
  }, [n]);
  const set = async (table: string, id: string, status: string, ok: string) => {
    const { error } = await supabase!.from(table).update({ status }).eq("id", id);
    if (error) toast(error.message, "error"); else { toast(ok); setN((x) => x + 1); }
  };
  const pending = TABLES.flatMap(([t, l, k]) => (data?.out[t] ?? []).filter((r) => r.status === "en_attente").map((r) => ({ ...r, t, l, k })));
  const live = TABLES.flatMap(([t, l, k]) => (data?.out[t] ?? []).filter((r) => r.status === "publiee").map((r) => ({ ...r, t, l, k })));
  return (
    <>
      <div className="mb-6"><h1 className="title text-[24px]">Solidarité</h1><p className="mt-0.5 text-[13px] text-nuit-400">Validez les collectes, demandes d'aide et missions avant leur publication.</p></div>
      {data?.missing && <p className="mb-4 bg-bordeaux-50 px-4 py-3 text-[13px] text-bordeaux">{SQL}</p>}
      <div className="mb-4 flex gap-1 border-b border-ligne">
        {([["attente", `À valider (${pending.length})`], ["publie", `En ligne (${live.length})`], ["dons", `Dons (${data?.out.gifts.length ?? 0})`]] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`border-b-2 px-4 py-2.5 text-[14px] font-medium ${tab === k ? "border-bordeaux" : "border-transparent text-nuit-400"}`}>{l}</button>)}
      </div>
      {loading && !data ? <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-nuit-300" /></div> : tab === "dons" ? (
        <List empty="Aucun don en ligne.">{data!.out.gifts.map((g) => (
          <Item key={g.id} title={g.title} meta={`Don · ${g.city} · ${CONDITION[g.condition ?? ""] ?? ""} · ${day(g.created_at)}`} link={`/solidarite/don/${g.id}`}>
            <button onClick={() => confirm(`Retirer « ${g.title} » ?`) && set("gifts", g.id, "retire", "Don retiré")} className="btn-ghost btn-sm"><Trash2 className="h-4 w-4" />Retirer</button>
          </Item>
        ))}</List>
      ) : (
        <List empty={tab === "attente" ? "Rien à valider. Tout est à jour." : "Rien en ligne pour l'instant."}>{(tab === "attente" ? pending : live).map((r) => (
          <Item key={r.id} title={r.title} meta={`${r.l} · ${r.organizer ?? HELP_KIND[r.kind ?? ""] ?? ""} · ${r.city} · ${day(r.created_at)} · ${MOD_STATUS[r.status]}`} link={`/solidarite/${r.k}/${r.id}`} text={r.description ?? (r.needs?.join(", ") || "")}>
            {tab === "attente" ? <>
              <button onClick={() => set(r.t, r.id, "publiee", "Publié")} className="btn-primary btn-sm"><Check className="h-4 w-4" />Publier</button>
              <button onClick={() => set(r.t, r.id, "refusee", "Refusé")} className="btn-ghost btn-sm"><X className="h-4 w-4" />Refuser</button>
            </> : <button onClick={() => set(r.t, r.id, r.t === "help_requests" ? "resolue" : "terminee", "Clôturé")} className="btn-ghost btn-sm">Clôturer</button>}
          </Item>
        ))}</List>
      )}
    </>
  );
}
const List = ({ children, empty }: { children: React.ReactNode[]; empty: string }) => (children.length ? <div className="divide-y divide-ligne border border-ligne bg-white">{children}</div> : <p className="border border-ligne bg-white p-6 text-[14px] text-nuit-400">{empty}</p>);
const Item = ({ title, meta, text, link, children }: { title: string; meta: string; text?: string; link: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
    <div className="min-w-0 flex-1"><div className="text-[14px] font-medium">{title}</div><div className="mt-0.5 text-[12px] text-nuit-400">{meta}</div>{text && <p className="mt-2 line-clamp-3 text-[13px] text-nuit-600">{text}</p>}</div>
    <div className="flex shrink-0 flex-wrap gap-2"><Link to={link} target="_blank" className="btn-ghost btn-sm"><ExternalLink className="h-4 w-4" />Voir</Link>{children}</div>
  </div>
);
