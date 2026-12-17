import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, Loader2, Trash2, X } from "lucide-react";
import { toast } from "../../lib/demo";
import { supabase } from "../../lib/supabase";
import { useQuery } from "../../lib/shop";
import { DIR, type DirEntry, type DirKind } from "../Annuaire";

/** Modération de l'annuaire : entreprises, églises, offres d'emploi, événements. */
export default function DirectoryAdmin({ kinds, title }: { kinds: DirKind[]; title: string }) {
  const [status, setStatus] = useState<DirEntry["status"]>("en_attente");
  const [kind, setKind] = useState<DirKind | "">("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [list, reload, loading] = useQuery(async () => {
    if (!supabase) return [] as (DirEntry & { profiles?: { public_name: string } })[];
    const { data, error } = await supabase.from("directory").select("*, profiles(public_name)").in("kind", kind ? [kind] : kinds).eq("status", status).order("created_at", { ascending: false }).limit(300);
    if (error) throw error;
    return (data ?? []) as (DirEntry & { profiles?: { public_name: string } })[];
  }, [status, kind, kinds.join()]);
  const [counts] = useQuery(async () => {
    if (!supabase) return 0;
    const { count } = await supabase.from("directory").select("id", { count: "exact", head: true }).in("kind", kinds).eq("status", "en_attente");
    return count ?? 0;
  }, [kinds.join(), list?.length]);
  const act = async (e: DirEntry, next: DirEntry["status"] | "delete") => {
    if (next === "refusee" && !notes[e.id]?.trim()) { toast("Écrivez la raison du refus : l'auteur la verra", "error"); return; }
    if (next === "delete" && !confirm(`Supprimer définitivement « ${e.title} » ?`)) return;
    setBusy(e.id + next);
    const { error } = next === "delete" ? await supabase!.from("directory").delete().eq("id", e.id) : await supabase!.from("directory").update({ status: next, moderation_note: next === "refusee" ? notes[e.id].trim() : null }).eq("id", e.id);
    setBusy("");
    if (error) toast(error.message, "error"); else { toast(next === "publiee" ? "Publiée" : next === "refusee" ? "Refusée, l'auteur voit votre message" : next === "delete" ? "Supprimée" : "C'est fait"); reload(); }
  };
  return (
    <div>
      <h1 className="title text-[26px]">{title}</h1>
      <p className="mt-1 text-[14px] text-nuit-400">Chaque fiche publiée par un membre arrive ici. Vérifiez-la, puis publiez-la ou refusez-la avec un message.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {([["en_attente", `À vérifier${counts ? ` (${counts})` : ""}`], ["publiee", "En ligne"], ["refusee", "Refusées"], ["archivee", "Archivées"]] as const).map(([k, l]) => <button key={k} onClick={() => setStatus(k)} className={`chip ${status === k ? "chip-on" : "chip-off"}`}>{l}</button>)}
        {kinds.length > 1 && <select value={kind} onChange={(e) => setKind(e.target.value as DirKind | "")} className="input !w-auto !py-1.5 text-[13px]"><option value="">Toutes les rubriques</option>{kinds.map((k) => <option key={k} value={k}>{DIR[k].pole}</option>)}</select>}
      </div>
      {loading ? <Loader2 className="mt-6 h-5 w-5 animate-spin text-nuit-300" /> : !list?.length ? <p className="mt-6 text-[14px] text-nuit-400">Rien ici pour l'instant.</p> : (
        <div className="mt-5 grid gap-3">{list.map((e) => (
          <div key={e.id} className="grid gap-4 border border-ligne bg-white p-4 sm:grid-cols-[120px_1fr]">
            <div className="aspect-[4/3] overflow-hidden bg-nuit-50">{e.photo && <img src={e.photo} alt="" className="img-cover" />}</div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-nuit-400"><span className="tag bg-nuit-50 text-nuit-500">{DIR[e.kind].pole}</span>{e.category && <span>{e.category}</span>}<span>· {e.city}</span><span>· par {e.profiles?.public_name ?? "membre"}</span><span>· {new Date(e.created_at).toLocaleDateString("fr-FR")}</span></div>
              <Link to={`${DIR[e.kind].path}/${e.id}`} target="_blank" className="mt-1 inline-flex items-center gap-1 text-[16px] font-semibold">{e.title}<ExternalLink className="h-3.5 w-3.5 text-nuit-300" /></Link>
              {e.summary && <p className="text-[14px] text-nuit-500">{e.summary}</p>}
              {e.description && <p className="mt-1 line-clamp-3 whitespace-pre-line text-[13px] text-nuit-400">{e.description}</p>}
              {e.moderation_note && <p className="mt-1 text-[12px] text-bordeaux">Motif : {e.moderation_note}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {e.status !== "publiee" && <button onClick={() => act(e, "publiee")} disabled={!!busy} className="btn-primary btn-sm">{busy === e.id + "publiee" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Publier</button>}
                {e.status !== "refusee" && <><input value={notes[e.id] ?? ""} onChange={(x) => setNotes({ ...notes, [e.id]: x.target.value })} maxLength={500} className="input !w-auto min-w-[200px] flex-1 !py-1.5 text-[13px]" placeholder="Raison du refus (vue par l'auteur)" /><button onClick={() => act(e, "refusee")} disabled={!!busy} className="btn-ghost btn-sm text-bordeaux"><X className="h-4 w-4" />Refuser</button></>}
                {e.status === "publiee" && <button onClick={() => act(e, "archivee")} disabled={!!busy} className="btn-ghost btn-sm">Retirer du site</button>}
                <button onClick={() => act(e, "delete")} disabled={!!busy} className="btn-ghost btn-sm text-nuit-400" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}</div>
      )}
    </div>
  );
}
