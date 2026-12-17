import { useState } from "react";
import { Link } from "react-router-dom";
import { Flag, Loader2 } from "lucide-react";
import { Drawer } from "./ui";
import { toast } from "../lib/demo";
import { useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import { notify } from "../lib/shop";

export const REPORT_REASONS: Record<string, string> = {
  arnaque: "Arnaque ou tentative de paiement en dehors de KOINÉO",
  contact: "Demande de numéro, d'e-mail ou de WhatsApp",
  faux: "Fausse annonce ou article qui n'existe pas",
  interdit: "Produit ou service interdit",
  inapproprie: "Contenu choquant, haineux ou inapproprié",
  avis: "Faux avis ou avis injurieux",
  autre: "Autre raison",
};
export const REPORT_KINDS: Record<string, string> = { boutique: "Boutique", produit: "Offre", avis: "Avis", don: "Don", aide: "Demande d'aide", collecte: "Collecte", mission: "Mission", message: "Message", membre: "Membre", entreprise: "Entreprise", eglise: "Église", emploi: "Offre d'emploi", evenement: "Événement" };

/** Petit lien « Signaler » : ouvre un formulaire, envoyé à l'équipe de modération. */
export function ReportButton({ kind, refId, className = "", label = "Signaler" }: { kind: string; refId: string; className?: string; label?: string }) {
  const me = useSession();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) { toast("Choisissez un motif", "error"); return; }
    if (!supabase) { toast("Merci, votre signalement est transmis à l'équipe."); setOpen(false); return; }
    setBusy(true);
    const { error } = await supabase.from("reports").insert({ reporter_id: me!.id, target_type: kind, target_id: refId, reason, details: details.trim() || null, url: location.pathname });
    setBusy(false);
    if (error) { toast("Envoi impossible, réessayez dans un instant", "error"); return; }
    notify("report");
    toast("Merci, l'équipe KOINÉO va regarder rapidement.");
    setOpen(false); setReason(""); setDetails("");
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`inline-flex items-center gap-1.5 text-[12px] text-nuit-400 hover:text-bordeaux ${className}`}><Flag className="h-3.5 w-3.5" />{label}</button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Signaler un problème">
        {!me ? (
          <p className="text-[14px] text-nuit-500">Connectez-vous pour signaler un contenu. <Link to="/connexion" className="text-ciel-600">Me connecter</Link></p>
        ) : (
          <form onSubmit={send} className="grid gap-4">
            <p className="text-[14px] text-nuit-500">Votre signalement est confidentiel : la personne concernée ne saura pas qu'il vient de vous.</p>
            <fieldset className="grid gap-2">
              {Object.entries(REPORT_REASONS).map(([k, l]) => (
                <label key={k} className={`flex cursor-pointer items-start gap-3 border px-3 py-2.5 text-[14px] ${reason === k ? "border-nuit bg-nuit-50" : "border-ligne"}`}>
                  <input type="radio" name="reason" checked={reason === k} onChange={() => setReason(k)} className="mt-1" />{l}
                </label>
              ))}
            </fieldset>
            <div><label className="label">Précisions (facultatif)</label><textarea rows={4} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} className="input resize-none" placeholder="Que s'est-il passé ?" /></div>
            <button disabled={busy} className="btn-primary disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Envoyer le signalement</button>
          </form>
        )}
      </Drawer>
    </>
  );
}
