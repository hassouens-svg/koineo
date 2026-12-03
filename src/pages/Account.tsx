import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Briefcase, Calendar, Check, Download, FileText, Flag, Heart, MapPin, MessageCircle, Package, PenLine, ShieldCheck, Star, Trash2, Users } from "lucide-react";
import { Avatar, PageHeader, Verified, rise, stagger } from "../components/ui";
import { ME, img } from "../data/mock";

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} className={`relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-nuit" : "bg-nuit/15"}`} role="switch" aria-checked={on}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={`absolute top-[3px] h-6 w-6 rounded-full bg-white shadow ${on ? "right-[3px]" : "left-[3px]"}`} />
    </button>
  );
}

/* ───────────── MON ESPACE ───────────── */
export function Me() {
  const [p, setP] = useState({ map: false, approx: true, contact: true, faith: false, emails: true });
  const set = (k: keyof typeof p) => (v: boolean) => setP((s) => ({ ...s, [k]: v }));
  const tiles = [
    { i: Package, l: "Annonces", n: 3 }, { i: Briefcase, l: "Services", n: 2 }, { i: FileText, l: "Commandes", n: 1 },
    { i: Calendar, l: "Réservations", n: 0 }, { i: Bookmark, l: "Candidatures", n: 2 }, { i: Heart, l: "Favoris", n: 12 },
    { i: Users, l: "Connexions", n: 86 }, { i: MessageCircle, l: "Messages", n: 4 }, { i: Star, l: "Avis", n: 9 },
  ];
  return (
    <>
      <div className="card overflow-hidden">
        <div className="relative h-40 sm:h-52"><img src={img("community-sunset")} alt="" className="img-cover" /><div className="absolute inset-0 bg-gradient-to-t from-nuit-950/40 to-transparent" /></div>
        <div className="relative px-6 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col gap-4 sm:flex-row sm:items-end">
            <Avatar src={ME.photo} name={ME.name} size={112} ring className="!ring-[5px]" />
            <div className="flex-1 sm:pb-2">
              <div className="flex items-center gap-2 text-[28px] font-bold tracking-tight">{ME.name} <Verified className="!h-6 !w-6" /></div>
              <div className="text-nuit-300">{ME.role}</div>
              <div className="mt-1 flex items-center gap-1 text-[14px] text-nuit-300"><MapPin className="h-4 w-4" /> {ME.city}, France</div>
            </div>
            <div className="flex gap-2 sm:pb-2"><button className="btn-ghost !py-2.5"><PenLine className="h-4 w-4" /> Modifier</button></div>
          </div>
          <div className="mt-6 grid grid-cols-3 divide-x divide-nuit/[.07] rounded-2xl bg-ivoire py-4 text-center">
            {[["86", "Connexions"], ["4,9", "Note moyenne"], ["312", "Vues / mois"]].map(([v, l]) => <div key={l}><div className="text-[22px] font-bold">{v}</div><div className="text-[12px] text-nuit-300">{l}</div></div>)}
          </div>
        </div>
      </div>

      <motion.div variants={stagger} initial="hidden" animate="show" className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
        {tiles.map(({ i: I, l, n }) => (
          <motion.button variants={rise} key={l} className="card card-hover group flex flex-col items-center gap-2 p-4 text-center">
            <span className="icon-tile relative h-11 w-11 transition group-hover:bg-nuit group-hover:text-white"><I className="h-5 w-5" strokeWidth={1.8} />{n > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-bordeaux px-1 text-[10px] font-bold text-white">{n}</span>}</span>
            <span className="text-[12px] font-semibold">{l}</span>
          </motion.button>
        ))}
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-6 sm:p-7">
          <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-bordeaux" strokeWidth={1.8} /><h2 className="text-[19px] font-bold">Confidentialité & KOINÉO Map</h2></div>
          <p className="mt-1 text-[14px] text-nuit-300">Rien n'est visible sans votre accord explicite.</p>
          <div className="mt-4 divide-y divide-nuit/[.06]">
            {[
              { k: "map" as const, t: "Apparaître sur KOINÉO Map", d: "Désactivable à tout moment. Aucun suivi en arrière-plan." },
              { k: "approx" as const, t: "Position approximative uniquement", d: "Zone d'environ 500 m — jamais votre adresse." },
              { k: "contact" as const, t: "Seules mes connexions peuvent m'écrire", d: "Les autres membres envoient une demande." },
              { k: "faith" as const, t: "Afficher mon église / ma confession", d: "Donnée sensible (RGPD art. 9) — consentement distinct." },
              { k: "emails" as const, t: "Résumé hebdomadaire par e-mail", d: "Opportunités et événements près de chez vous." },
            ].map((r) => (
              <div key={r.k} className="flex items-center gap-4 py-4">
                <div className="flex-1"><div className="text-[15px] font-semibold">{r.t}</div><div className="text-[13px] text-nuit-300">{r.d}</div></div>
                <Toggle on={p[r.k]} onChange={set(r.k)} />
              </div>
            ))}
          </div>
        </section>
        <section className="space-y-6">
          <div className="card p-6 sm:p-7">
            <h2 className="text-[19px] font-bold">Niveaux de confiance</h2>
            {[["Profil créé", true], ["Identité vérifiée", true], ["Professionnel vérifié", true], ["Entreprise vérifiée", false]].map(([l, ok]) => (
              <div key={l as string} className="mt-4 flex items-center gap-3">
                <span className={`grid h-7 w-7 place-items-center rounded-full ${ok ? "bg-nuit text-white" : "bg-ivoire text-nuit-300"}`}><Check className="h-4 w-4" /></span>
                <span className={`flex-1 text-[15px] font-semibold ${ok ? "" : "text-nuit-300"}`}>{l as string}</span>
                {!ok && <button className="btn-link !text-[13px]">Vérifier</button>}
              </div>
            ))}
          </div>
          <div className="card p-6 sm:p-7">
            <h2 className="text-[19px] font-bold">Mes données</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button className="btn-ghost"><Download className="h-4 w-4" /> Exporter (RGPD)</button>
              <button className="btn-ghost !text-bordeaux"><Trash2 className="h-4 w-4" /> Supprimer mon compte</button>
            </div>
            <Link to="/app/admin" className="mt-5 block text-center text-[13px] font-medium text-nuit-300 hover:text-nuit">Accès back-office (administrateurs)</Link>
          </div>
        </section>
      </div>
    </>
  );
}

/* ───────────── BACK-OFFICE ───────────── */
export function Admin() {
  const kpis = [["2 431", "Membres inscrits", "+12 %"], ["318", "Profils pro actifs", "+8 %"], ["47", "Églises référencées", "+5"], ["1 204", "Mises en relation", "+21 %"]];
  const bars = [32, 45, 38, 56, 61, 58, 72, 80, 76, 88, 94, 100];
  const reports = [
    { t: "Annonce « Location sono » — prix suspect", w: "Signalé par 2 membres", s: "À traiter", p: img("cat-event") },
    { t: "Profil « Pasteur J. » — usurpation possible", w: "Vérification d'identité", s: "Urgent", p: img("p-david") },
    { t: "Commentaire injurieux sur un post Business", w: "Signalé par Ava Mensah", s: "À traiter", p: img("p-ava") },
  ];
  return (
    <>
      <PageHeader eyebrow="Back-office" title="Administration." subtitle="Super administrateur · modérateur · gestionnaire pro · gestionnaire de communauté." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(([v, l, d]) => <div key={l} className="card p-5"><div className="text-[13px] font-medium text-nuit-300">{l}</div><div className="mt-1 text-[32px] font-bold tracking-tight">{v}</div><div className="text-[12px] font-semibold text-bordeaux">{d} ce mois</div></div>)}
      </div>
      <div className="card mt-5 p-6">
        <div className="flex items-center justify-between"><h2 className="font-bold">Inscriptions — 12 derniers mois</h2><span className="chip chip-off">2026</span></div>
        <div className="mt-6 flex h-40 items-end gap-2">{bars.map((b, i) => <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${b}%` }} transition={{ delay: i * 0.04, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }} className={`flex-1 rounded-t-lg ${i === bars.length - 1 ? "bg-bordeaux" : "bg-nuit/15"}`} />)}</div>
      </div>
      <div className="card mt-5 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-nuit/[.06] p-5"><Flag className="h-5 w-5 text-bordeaux" strokeWidth={1.8} /><h2 className="font-bold">File de modération</h2></div>
        {reports.map((r) => (
          <div key={r.t} className="flex flex-col gap-3 border-b border-nuit/[.06] p-5 last:border-0 sm:flex-row sm:items-center">
            <Avatar src={r.p} name="" size={44} />
            <div className="flex-1"><div className="font-semibold">{r.t}</div><div className="text-[13px] text-nuit-300">{r.w}</div></div>
            <span className={`chip ${r.s === "Urgent" ? "bg-bordeaux text-white" : "chip-off"}`}>{r.s}</span>
            <div className="flex gap-2"><button className="btn-ghost !py-2">Ignorer</button><button className="btn-primary !py-2">Traiter</button></div>
          </div>
        ))}
      </div>
    </>
  );
}
