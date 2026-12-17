import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, X } from "lucide-react";
import { useSession } from "../lib/session";

/**
 * Contenus d'exemple : ils se parcourent comme les vrais. Au moment d'acheter, réserver
 * ou écrire, on explique qu'il s'agit d'un exemple et on propose la suite utile.
 */
export function useExampleGate(kind: "offre" | "boutique" | "solidarite" | "annuaire" = "offre") {
  const [open, setOpen] = useState(false);
  const s = useSession();
  const el = open ? (
    <div className="fixed inset-0 z-[950] grid place-items-end bg-nuit-950/50 p-0 sm:place-items-center sm:p-4" onClick={() => setOpen(false)}>
      <div className="w-full max-w-md bg-white p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4"><span className="grid h-11 w-11 place-items-center bg-or-50 text-or-700"><Sparkles className="h-5 w-5" /></span><button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center text-nuit-400" aria-label="Fermer"><X className="h-5 w-5" /></button></div>
        <h2 className="title mt-4 text-[22px]">C'est une annonce d'exemple</h2>
        <p className="mt-2 text-[15px] text-nuit-500">
          {kind === "annuaire" ? "KOINÉO démarre : cette fiche montre comment fonctionne l'annuaire. Elle n'est pas réelle, personne ne recevra votre message." : kind === "solidarite" ? "KOINÉO démarre : cette annonce montre comment fonctionne Solidarité. Elle n'est pas réelle, personne ne recevra votre message." : "KOINÉO démarre : cette offre montre ce que l'on peut proposer sur la Marketplace. Elle n'est pas en vente et aucun paiement n'est possible."}
        </p>
        <p className="mt-2 text-[14px] text-nuit-500">{kind === "annuaire" ? "Inscrivez votre entreprise, votre église, une offre d'emploi ou un événement : c'est gratuit et ce sera bien réel." : kind === "solidarite" ? "Vous pouvez publier la vôtre en deux minutes, elle sera bien réelle." : "Vous proposez ce genre de service ou de produit ? Ouvrez votre boutique gratuitement : vous serez parmi les premiers vendeurs."}</p>
        <div className="mt-6 grid gap-2">
          {kind === "annuaire"
            ? <button onClick={() => { setOpen(false); const u = new URL(window.location.href); u.pathname = u.pathname.replace(/\/ex-[^/]+$/, ""); u.search = "?publier=1"; window.location.href = u.toString(); }} className="btn-primary justify-center">Publier ma fiche</button>
            : kind === "solidarite"
            ? <Link to="/solidarite" className="btn-primary justify-center">Voir les vraies annonces</Link>
            : <Link to={s ? "/ma-boutique" : "/inscription?next=/ma-boutique"} className="btn-primary justify-center">Ouvrir ma boutique</Link>}
          {kind === "annuaire" ? <button onClick={() => setOpen(false)} className="btn-ghost justify-center">Continuer à parcourir</button> : <Link to={kind === "solidarite" ? "/solidarite?publier=1" : "/marketplace?tab=tout"} className="btn-ghost justify-center">{kind === "solidarite" ? "Publier une annonce" : "Voir les autres offres"}</Link>}
        </div>
      </div>
    </div>
  ) : null;
  return [() => setOpen(true), el] as const;
}
