import { AnimatePresence, motion } from "framer-motion";
import { MyBookings } from "./Agenda";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Bookmark, Briefcase, Calendar, Camera, Check, Download, Eye, FileText, Heart, ImagePlus, MapPin, MessageSquare, Package, Sparkles, Star, Trash2, TrendingUp, Users, } from "lucide-react";
import { Avatar, Stars, Toggle, Verified, ease, spot } from "../components/ui";
import { CATEGORIES, CONVERSATIONS, JOBS, LISTINGS, ME, PROS } from "../data/mock";
import { refreshProfile, signOut, useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import { useExamples } from "../lib/site";
import { api, uploadPhoto } from "../lib/shop";
import { FormDrawer, toast, useDrawer } from "../lib/demo";
import { MyOrdersTab } from "./Shop";

const TABS = [
  ["profil", "Mon profil", Users], ["annonces", "Mes annonces", Package], ["services", "Mes services", Briefcase], ["commandes", "Mes commandes", FileText],
  ["reservations", "Mes réservations", Calendar], ["rendez-vous", "Mes rendez-vous", Calendar], ["candidatures", "Mes candidatures", Bookmark], ["favoris", "Mes favoris", Heart], ["connexions", "Mes connexions", Users],
  ["avis", "Mes avis", Star], ["confidentialite", "Confidentialité", Eye], ["geo", "Préférences géographiques", MapPin],
] as const;

function Row({ cols, children }: { cols: string; children: React.ReactNode }) {
  return <div className={`grid items-center gap-3 border-b border-ligne py-3.5 text-[14px] ${cols}`}>{children}</div>;
}
function Status({ s }: { s: string }) {
  const c = /valid|termin|accept|en ligne|confirm/i.test(s) ? "bg-ciel-50 text-ciel-700" : /attente|cours|envoy/i.test(s) ? "bg-or-50 text-or-700" : /refus|annul/i.test(s) ? "bg-bordeaux-50 text-bordeaux" : "bg-nuit-50 text-nuit-500";
  return <span className={`tag ${c}`}>{s}</span>;
}

/* ───────────── MON ESPACE (§5) ───────────── */
export function MySpace() {
  const s = useSession() ?? { ...ME, role: "membre" as const };
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "profil";
  const [p, setP] = useState({ map: false, approx: true, contact: true, faith: false, emails: true, profile: true });
  const set = (k: keyof typeof p) => (v: boolean) => setP((x) => ({ ...x, [k]: v }));
  const [radius, setRadius] = useState(25);
  const [interests, setInterests] = useState(CATEGORIES.slice(0, 3).map((c) => c.slug));
  const [cancelled, setCancelled] = useState(false);
  const del = useDrawer<boolean>();
  const examples = useExamples();
  const real = !!s.id && !!supabase;
  const tabs = examples ? TABS : TABS.filter(([k]) => ["profil", "commandes", "rendez-vous", "confidentialite"].includes(k));
  const [delOpen, setDelOpen] = useState(false);
  const nav = useNavigate();
  const exportData = () => {
    const data = { profil: { nom: s.name, ville: s.city }, preferences: p, rayon_km: radius, centres_interet: interests, exporte_le: new Date().toISOString() };
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); a.download = "koineo-mes-donnees.json"; a.click();
    toast("Vos données ont été téléchargées");
  };

  return (
    <div className="wrap py-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-ligne pb-6 sm:flex-row sm:items-center">
        <Avatar src={s.photo} name={s.name} size={72} />
        <div className="flex-1"><h1 className="title flex items-center gap-2 text-[26px]">{s.name} <Verified className="!h-5 !w-5" /></h1><div className="text-[14px] text-nuit-400">{examples ? ME.role : (s.email ?? "")}{s.city ? " · " + s.city : ""}</div></div>
        {!examples && <Link to="/ma-boutique" className="btn-ghost btn-sm self-start sm:self-center">Ma boutique et ma page publique <ArrowRight className="h-4 w-4" /></Link>}
        {examples && <div className="grid grid-cols-3 divide-x divide-ligne border border-ligne text-center">{[["86", "Connexions"], ["4,9", "Note"], ["312", "Vues / mois"]].map(([v, l]) => <div key={l} className="px-5 py-2"><div className="text-[18px] font-semibold">{v}</div><div className="text-[11px] text-nuit-300">{l}</div></div>)}</div>}
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr] grid-cols-1 [&>*]:min-w-0">
        <nav className="flex gap-1 overflow-x-auto scrollbar-none lg:flex-col">
          {tabs.map(([k, l, I]) => (
            <button key={k} onClick={() => setParams({ tab: k })} className={`relative flex shrink-0 items-center gap-3 rounded px-3 py-2.5 text-left text-[14px] ${tab === k ? "bg-nuit-50 font-medium text-nuit" : "text-nuit-400 hover:text-nuit"}`}>
              {tab === k && <motion.span layoutId="ms" className="absolute inset-y-1 left-0 hidden w-[3px] bg-bordeaux lg:block" />}
              <I className="h-4 w-4" strokeWidth={1.7} />{l}
            </button>
          ))}
          {examples && <Link to="/espace-pro" className="mt-4 hidden items-center justify-between border border-ligne px-3 py-3 text-[13px] font-medium text-ciel-600 hover:border-ciel lg:flex">Espace professionnel <ArrowRight className="h-4 w-4" /></Link>}
        </nav>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }} className="min-w-0">
            {tab === "profil" && real && <RealProfile />}
            {tab === "profil" && !real && (
              <div className="max-w-2xl">
                <h2 className="mb-5 text-[20px] font-semibold">Mon profil</h2>
                <div className="mb-6 flex items-center gap-4"><Avatar src={s.photo} name={s.name} size={64} /><label className="btn-ghost btn-sm cursor-pointer"><Camera className="h-4 w-4" />Changer la photo<input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) toast("Photo mise à jour"); }} /></label></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="label">Nom public</label><input className="input" defaultValue={s.name} /></div>
                  <div><label className="label">Type de compte</label><select className="input"><option>Particulier</option><option>Professionnel</option><option>Entreprise</option><option>Église ou association</option></select></div>
                  <div><label className="label">Pays</label><input className="input" defaultValue="France" /></div>
                  <div><label className="label">Ville</label><input className="input" defaultValue={s.city} /></div>
                  <div className="sm:col-span-2"><label className="label">Présentation</label><textarea rows={3} className="input resize-none" defaultValue="Consultant marketing, j'accompagne les entrepreneurs et les églises dans leur communication." /></div>
                  <div className="sm:col-span-2"><label className="label">Compétences</label><input className="input" defaultValue="Marketing, Communication, Stratégie digitale" /></div>
                  <div className="sm:col-span-2"><label className="label">Catégories d'intérêt</label><div className="flex flex-wrap gap-2">{CATEGORIES.slice(0, 8).map((c, i) => <button key={c.slug} type="button" onClick={() => setInterests((x) => x.includes(c.slug) ? x.filter((y) => y !== c.slug) : [...x, c.slug])} className={`chip ${interests.includes(c.slug) ? "chip-on" : "chip-off"}`}>{c.short}</button>)}</div></div>
                </div>
                <button onClick={() => toast("Modifications enregistrées")} className="btn-primary mt-6">Enregistrer</button>
              </div>
            )}
            {tab === "annonces" && (
              <><div className="mb-4 flex items-center justify-between"><h2 className="text-[20px] font-semibold">Mes annonces</h2><Link to="/proposer" className="btn-primary btn-sm">Nouvelle annonce</Link></div>
                {LISTINGS.slice(0, 3).map((l, i) => <Row key={l.id} cols="grid-cols-[64px_1fr_auto_auto]"><img src={l.photo} alt="" className="h-12 w-16 rounded object-cover" /><div><div className="font-medium">{l.title}</div><div className="text-[12px] text-nuit-300">{[128, 64, 31][i]} vues · {[6, 2, 1][i]} demandes</div></div><Status s={["En ligne", "En attente de validation", "En ligne"][i]} /><Link to="/proposer" className="text-[13px] text-ciel-600">Modifier</Link></Row>)}</>
            )}
            {tab === "services" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes services</h2>{["Accompagnement marketing", "Audit de communication"].map((t, i) => <Row key={t} cols="grid-cols-[1fr_auto_auto]"><div className="font-medium">{t}</div><span className="text-nuit-400">{["12 demandes", "4 demandes"][i]}</span><Status s="En ligne" /></Row>)}</>)}
            {tab === "commandes" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes achats</h2><MyOrdersTab /></>)}
            {tab === "rendez-vous" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes rendez-vous</h2><MyBookings /></>)}
            {tab === "reservations" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes réservations</h2><Row cols="grid-cols-[1fr_auto_auto]"><div><div className="font-medium">Tresses & soins naturels</div><div className="text-[12px] text-nuit-300">Grâce Beauté · sam. 20 déc. · 10 h</div></div><Status s={cancelled ? "Annulée" : "Confirmée"} />{cancelled ? <span className="text-[13px] text-nuit-300">—</span> : <button onClick={() => { setCancelled(true); toast("Réservation annulée. Le prestataire est prévenu.", "info"); }} className="text-[13px] text-bordeaux">Annuler</button>}</Row></>)}
            {tab === "candidatures" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes candidatures</h2>{JOBS.slice(0, 3).map((j, i) => <Row key={j.id} cols="grid-cols-[1fr_auto]"><div><div className="font-medium">{j.title}</div><div className="text-[12px] text-nuit-300">{j.company} · envoyée {j.posted}</div></div><Status s={["Envoyée", "Entretien proposé", "Refusée"][i]} /></Row>)}</>)}
            {tab === "favoris" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes favoris</h2>{LISTINGS.slice(0, 4).map((l) => <Row key={l.id} cols="grid-cols-[64px_1fr_auto]"><img src={l.photo} alt="" className="h-12 w-16 rounded object-cover" /><Link to={`/annonces/${l.id}`} className="font-medium hover:text-ciel-600">{l.title}</Link><span>{l.price}</span></Row>)}</>)}
            {tab === "connexions" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes connexions <span className="text-nuit-300">· 86</span></h2><div className="grid gap-3 sm:grid-cols-2">{PROS.slice(0, 6).map((x) => <div key={x.id} className="flex items-center gap-3 border border-ligne p-3"><Avatar src={x.photo} name={x.name} size={44} /><div className="min-w-0 flex-1"><div className="font-medium">{x.name}</div><div className="truncate text-[12px] text-nuit-300">{x.role}</div></div><Link to="/messages" className="text-nuit-400 hover:text-nuit" aria-label="Message"><MessageSquare className="h-4 w-4" /></Link></div>)}</div></>)}
            {tab === "avis" && (<><h2 className="mb-4 text-[20px] font-semibold">Mes avis</h2>{[["Ben Lefèvre", "Site livré en avance, très pro."], ["Kai Studio", "Captation parfaite, merci !"]].map(([n, t]) => <Row key={n} cols="grid-cols-[1fr_auto]"><div><div className="font-medium">{n}</div><div className="text-[13px] text-nuit-400">{t}</div></div><Stars value={5} /></Row>)}<p className="mt-4 text-[12px] text-nuit-300">Les avis sont associés à des interactions authentifiées pour limiter les faux commentaires.</p></>)}
            {tab === "confidentialite" && (
              <div className="max-w-2xl">
                <h2 className="text-[20px] font-semibold">Confidentialité</h2>
                <p className="mt-1 text-[14px] text-nuit-400">Rien n'est visible sans votre accord explicite.</p>
                <div className="mt-4 divide-y divide-ligne border-y border-ligne">
                  {([["map", "Apparaître sur KOINÉO MAP", "Désactivable à tout moment. Aucun suivi en arrière-plan."], ["approx", "Localisation approximative uniquement", "Zone géographique, jamais votre adresse personnelle."], ["contact", "Seules mes connexions peuvent m'écrire", "Les autres membres envoient une demande de connexion."], ["faith", "Afficher mon église / ma confession", "Donnée sensible (RGPD, art. 9) : consentement explicite et distinct."], ["profile", "Profil visible dans l'annuaire", "Les moteurs de recherche n'indexent pas votre profil."], ["emails", "Résumé hebdomadaire par e-mail", "Opportunités et événements près de chez vous."]] as const).map(([k, t, d]) => (
                    <div key={k} className="flex items-center gap-4 py-4"><div className="flex-1"><div className="text-[15px] font-medium">{t}</div><div className="text-[13px] text-nuit-400">{d}</div></div><Toggle on={p[k]} onChange={set(k)} /></div>
                  ))}
                </div>
                <h3 className="mt-8 font-semibold">Mes données</h3>
                <div className="mt-3 flex flex-wrap gap-2"><button onClick={exportData} className="btn-ghost"><Download className="h-4 w-4" />Exporter mes données</button><button onClick={() => (real ? setDelOpen(true) : del.show(true))} className="btn-ghost !text-bordeaux"><Trash2 className="h-4 w-4" />Supprimer mon compte</button></div>
              </div>
            )}
            {tab === "geo" && (
              <div className="max-w-2xl">
                <h2 className="text-[20px] font-semibold">Préférences géographiques</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label className="label">Ville de référence</label><input className="input" defaultValue="Dijon" /></div><div><label className="label">Région</label><input className="input" defaultValue="Bourgogne-Franche-Comté" /></div></div>
                <label className="label mt-6">Rayon par défaut</label>
                <div className="flex flex-wrap gap-2">{[1, 5, 10, 25, 50, 100].map((r) => <button key={r} onClick={() => setRadius(r)} className={`chip ${radius === r ? "chip-on" : "chip-off"}`}>{r} km</button>)}<button className="chip chip-off">Toute la ville</button><button className="chip chip-off">Toute la région</button></div>
                <button onClick={() => toast("Modifications enregistrées")} className="btn-primary mt-6">Enregistrer</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <DeleteAccount open={delOpen} onClose={() => setDelOpen(false)} />
      <FormDrawer open={!!del.open} onClose={del.close} title="Supprimer mon compte" intro="Votre profil, vos annonces et vos messages seront supprimés. Cette action est définitive. Pensez à exporter vos données avant." done="Votre compte a été supprimé"
        onDone={() => { signOut(); nav("/"); }} fields={[{ name: "confirm", label: "Tapez SUPPRIMER pour confirmer", required: true, placeholder: "SUPPRIMER" }, { name: "raison", label: "Pourquoi partez-vous ? (facultatif)", type: "textarea" }]} submit="Supprimer définitivement" />
    </div>
  );
}

/* ───────────── ESPACE PROFESSIONNEL ───────────── */
export function ProSpace() {
  const bars = [42, 55, 48, 66, 71, 64, 82, 90, 78, 95, 88, 100];
  const assist = useDrawer<boolean>();
  return (
    <div className="wrap py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-ligne pb-6 sm:flex-row sm:items-end">
        <div><div className="eyebrow">Espace professionnel</div><h1 className="title mt-1 text-[28px]">Lumen Studio</h1><div className="text-[14px] text-nuit-400">Professionnel vérifié · Dijon</div></div>
        <div className="flex flex-wrap gap-2"><Link to="/proposer" className="btn-primary">Publier un service</Link><Link to="/professionnels/p1" className="btn-ghost">Voir ma page publique</Link></div>
      </div>
      <div className="grid gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-2 lg:grid-cols-4">
        {[[Eye, "Vues du profil", "1 284", "+18 %"], [MessageSquare, "Demandes reçues", "37", "+9"], [FileText, "Devis envoyés", "21", "62 % acceptés"], [Users, "Mises en relation", "29", "+7"]].map(([I, l, v, d]) => {
          const Ic = I as typeof Eye;
          return <div key={l as string} onMouseMove={spot} className="spot bg-white p-5"><div className="flex items-center gap-2 text-[13px] text-nuit-400"><Ic className="h-4 w-4" />{l as string}</div><div className="mt-2 text-[28px] font-semibold tracking-tight">{v as string}</div><div className="text-[12px] font-medium text-ciel-600">{d as string}</div></div>;
        })}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0 grid-cols-1 [&>*]:min-w-0">
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Vues du profil — 12 derniers mois</h2><TrendingUp className="h-4 w-4 text-ciel" /></div>
          <div className="mt-6 flex h-44 items-end gap-2">{bars.map((b, i) => <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${b}%` }} viewport={{ once: true }} transition={{ delay: i * 0.04, duration: 0.7, ease }} className={`flex-1 ${i === bars.length - 1 ? "bg-bordeaux" : "bg-ciel-200 hover:bg-ciel"}`} />)}</div>
          <div className="mt-2 flex justify-between text-[11px] text-nuit-300"><span>janv.</span><span>déc.</span></div>
        </section>
        <section className="card p-6">
          <h2 className="font-semibold">Demandes en attente</h2>
          {CONVERSATIONS.slice(0, 3).map((c) => <div key={c.id} className="flex items-center gap-3 border-b border-ligne py-3"><Avatar src={c.photo} name={c.name} size={36} /><div className="min-w-0 flex-1"><div className="text-[14px] font-medium">{c.name}</div><div className="truncate text-[12px] text-nuit-300">{c.last}</div></div><Link to="/messages" className="btn-primary btn-sm">Répondre</Link></div>)}
        </section>
      </div>
      <section className="mt-8">
        <h2 className="mb-3 border-b border-ligne pb-3 font-semibold">Mes prestations</h2>
        {[["Accompagnement marketing", "En ligne", 12, "4,9"], ["Audit de communication", "En ligne", 5, "5,0"], ["Formation réseaux sociaux", "Brouillon", 0, "—"]].map((r) => <Row key={r[0] as string} cols="grid-cols-[1fr_auto_auto_auto]"><span className="font-medium">{r[0]}</span><Status s={r[1] as string} /><span className="text-nuit-400">{r[2]} commandes</span><span className="text-nuit-400">★ {r[3]}</span></Row>)}
      </section>
      <div className="mt-8 flex items-center gap-4 border-l-2 border-ciel bg-ciel-50 px-5 py-4"><Sparkles className="h-5 w-5 text-ciel-600" /><p className="flex-1 text-[14px] text-nuit-500"><b className="text-nuit">Assistant KOINÉO</b> — préparer un devis, rédiger une réponse commerciale, optimiser votre profil.</p><button onClick={() => assist.show(true)} className="btn-ghost btn-sm shrink-0">Ouvrir</button></div>
      <FormDrawer open={!!assist.open} onClose={assist.close} title="Assistant KOINÉO" intro="Dites ce que vous voulez préparer : l'assistant rédige un premier jet que vous relisez avant d'envoyer." done="Brouillon prêt dans vos messages"
        fields={[{ name: "quoi", label: "Je veux", type: "select", options: ["Préparer un devis", "Rédiger une réponse à une demande", "Améliorer la présentation de mon profil", "Décrire un nouveau service"] }, { name: "details", label: "Les éléments à prendre en compte", type: "textarea", required: true }]} submit="Préparer le brouillon" />
    </div>
  );
}

/* ───────────── PROPOSER UN SERVICE ───────────── */
export function Publish() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState("Prestation de service");
  const [cat, setCat] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const steps = ["Type d'offre", "Description", "Photos et détails", "Publication"];
  const write = () => setDesc(`${title || "Ma prestation"} — prestation réalisée avec soin, adaptée aux particuliers, entreprises et églises. Devis gratuit, intervention à ${ME.city} et alentours.`);

  return (
    <div className="wrap max-w-3xl py-10">
      <div className="eyebrow">Proposer un service</div>
      <h1 className="title mt-1 text-[28px]">Publier une annonce</h1>
      <div className="mt-6 grid grid-cols-4 gap-2">{steps.map((s, i) => <div key={s}><div className="h-[3px] bg-nuit-100"><motion.div className="h-full bg-bordeaux" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5, ease }} /></div><div className={`mt-2 text-[12px] ${i === step ? "font-medium text-nuit" : "text-nuit-300"}`}>{i + 1}. {s}</div></div>)}</div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3, ease }} className="mt-8">
          {step === 0 && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">{["Prestation de service", "Vente de produit", "Location de matériel", "Demande de devis"].map((k) => <button key={k} onClick={() => setKind(k)} className={`flex items-center justify-between border p-4 text-left text-[15px] transition ${kind === k ? "border-nuit bg-nuit-50 font-medium" : "border-ligne hover:border-nuit-300"}`}>{k}{kind === k && <Check className="h-4 w-4 text-bordeaux" />}</button>)}</div>
              <label className="label mt-6">Catégorie</label>
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="input"><option value="">Choisir une catégorie</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select>
            </>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <div><label className="label">Titre de l'annonce</label><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="Ex. Captation vidéo de culte en 4K" /></div>
              <div><div className="flex items-end justify-between"><label className="label">Description</label><button onClick={write} className="mb-1.5 flex items-center gap-1 text-[12px] font-medium text-ciel-600"><Sparkles className="h-3.5 w-3.5" />Rédiger avec l'assistant</button></div><textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={6} className="input resize-none" placeholder="Décrivez votre offre, ce qui est inclus, vos délais…" /></div>
              <div className="grid gap-4 sm:grid-cols-2"><div><label className="label">Ville</label><input className="input" defaultValue={ME.city} /></div><div><label className="label">Zone d'intervention</label><select className="input"><option>25 km</option><option>50 km</option><option>Toute la région</option><option>À distance</option></select></div></div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <label key={i} className="grid aspect-[4/3] cursor-pointer place-items-center border border-dashed border-nuit-200 text-nuit-300 hover:border-ciel hover:text-ciel-600"><span className="flex flex-col items-center gap-1 text-[12px]"><ImagePlus className="h-6 w-6" strokeWidth={1.4} />Ajouter</span><input type="file" className="hidden" /></label>)}</div>
              <div className="grid gap-4 sm:grid-cols-2"><div><label className="label">Zone d'intervention</label><input className="input" placeholder="Dijon et 30 km" /></div><div><label className="label">Délai</label><input className="input" placeholder="Sous 7 jours" /></div></div>
              <label className="flex items-center gap-2.5 text-[14px] text-nuit-500"><input type="checkbox" defaultChecked className="h-4 w-4 accent-[#182B45]" />Accepter les demandes de devis</label>
              <label className="flex items-center gap-2.5 text-[14px] text-nuit-500"><input type="checkbox" className="h-4 w-4 accent-[#182B45]" />Ouvert au troc de compétences</label>
            </div>
          )}
          {step === 3 && (
            <div className="border border-ligne p-6">
              <div className="text-[12px] uppercase tracking-wide text-nuit-300">{kind} · {CATEGORIES.find((c) => c.slug === cat)?.label ?? "Catégorie à choisir"}</div>
              <div className="mt-2 text-[20px] font-semibold">{title || "Titre de votre annonce"}</div>
              <p className="mt-2 text-[14px] text-nuit-500">{desc || "Votre description apparaîtra ici."}</p>
              <div className="mt-5 flex items-center gap-2 bg-nuit-50 px-4 py-3 text-[13px] text-nuit-500"><Check className="h-4 w-4 text-ciel" />Votre annonce sera vérifiée par la modération avant publication.</div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex justify-between border-t border-ligne pt-6">
        <button onClick={() => (step ? setStep(step - 1) : nav(-1))} className="btn-ghost">{step ? "Précédent" : "Annuler"}</button>
        <button onClick={() => (step < 3 ? setStep(step + 1) : (toast("Annonce envoyée : elle sera en ligne après vérification"), nav("/mon-espace?tab=annonces")))} className="btn-accent">{step < 3 ? "Continuer" : "Publier l'annonce"}</button>
      </div>
    </div>
  );
}

/* ───────────── Profil réel (Supabase) ───────────── */
type Prof = { public_name: string; account_type: string; city: string; bio: string; skills: string; avatar_url: string | null };
function RealProfile() {
  const s = useSession();
  const [f, setF] = useState<Prof | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!supabase || !s?.id) return;
    void supabase.from("profiles").select("public_name, account_type, city, bio, skills, avatar_url").eq("id", s.id).maybeSingle().then(({ data }) => {
      setF({ public_name: data?.public_name ?? s.name, account_type: data?.account_type ?? "particulier", city: data?.city ?? "", bio: data?.bio ?? "", skills: (data?.skills ?? []).join(", "), avatar_url: data?.avatar_url ?? null });
    });
  }, [s?.id]);
  if (!f) return <div className="text-[14px] text-nuit-400">Chargement du profil…</div>;
  const up = (k: keyof Prof) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const photo = async (file?: File) => {
    if (!file || !s?.id) return;
    const url = await uploadPhoto(s.id, file);
    if (!url) return toast("Envoi de la photo impossible", "error");
    setF({ ...f, avatar_url: url }); toast("Photo prête, cliquez sur Enregistrer");
  };
  const save = async () => {
    if (!supabase || !s?.id) return;
    if (f.public_name.trim().length < 2) return toast("Le nom doit faire au moins 2 caractères", "error");
    setBusy(true);
    const { error } = await supabase.from("profiles").update({
      public_name: f.public_name.trim(), account_type: f.account_type, city: f.city.trim() || null, bio: f.bio.trim() || null,
      skills: f.skills.split(",").map((x) => x.trim()).filter(Boolean), avatar_url: f.avatar_url,
    }).eq("id", s.id);
    setBusy(false);
    if (error) return toast("Enregistrement impossible : " + error.message, "error");
    await refreshProfile();
    toast("Profil enregistré");
  };
  return (
    <div className="max-w-2xl">
      <h2 className="mb-5 text-[20px] font-semibold">Mon profil</h2>
      <div className="mb-6 flex items-center gap-4"><Avatar src={f.avatar_url ?? undefined} name={f.public_name} size={64} /><label className="btn-ghost btn-sm cursor-pointer"><Camera className="h-4 w-4" />Changer la photo<input type="file" accept="image/*" className="hidden" onChange={(e) => photo(e.target.files?.[0])} /></label></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Nom public</label><input className="input" value={f.public_name} onChange={up("public_name")} maxLength={60} /></div>
        <div><label className="label">Type de compte</label><select className="input" value={f.account_type} onChange={up("account_type")}><option value="particulier">Particulier</option><option value="pro">Professionnel</option><option value="entreprise">Entreprise</option><option value="eglise">Église ou association</option></select></div>
        <div className="sm:col-span-2"><label className="label">Ville</label><input className="input" value={f.city} onChange={up("city")} placeholder="Ex. Dijon" /></div>
        <div className="sm:col-span-2"><label className="label">Présentation</label><textarea rows={3} className="input resize-none" value={f.bio} onChange={up("bio")} maxLength={1000} placeholder="Quelques mots sur vous" /></div>
        <div className="sm:col-span-2"><label className="label">Compétences (séparées par des virgules)</label><input className="input" value={f.skills} onChange={up("skills")} placeholder="Ex. Couture, Comptabilité" /></div>
      </div>
      <button onClick={save} disabled={busy} className="btn-primary mt-6">{busy ? "Enregistrement…" : "Enregistrer"}</button>
    </div>
  );
}

function DeleteAccount({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const [v, setV] = useState("");
  const [busy, setBusy] = useState(false);
  if (!open) return null;
  const go = async () => {
    setBusy(true);
    try { await api("account-delete", { confirm: v.trim() }); await signOut(); toast("Votre compte a été supprimé"); nav("/"); }
    catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-nuit/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-[18px] font-semibold">Supprimer mon compte</h3>
        <p className="mt-2 text-[14px] text-nuit-400">Votre profil, votre boutique et vos contenus seront supprimés. C'est définitif. Si vous avez des ventes ou des achats payés, écrivez-nous plutôt depuis la page Contact.</p>
        <label className="label mt-4">Tapez SUPPRIMER pour confirmer</label>
        <input className="input" value={v} onChange={(e) => setV(e.target.value)} placeholder="SUPPRIMER" />
        <div className="mt-5 flex justify-end gap-2"><button onClick={onClose} className="btn-ghost">Annuler</button><button disabled={busy || v.trim() !== "SUPPRIMER"} onClick={go} className="btn-primary !bg-bordeaux disabled:opacity-50">{busy ? "Suppression…" : "Supprimer définitivement"}</button></div>
      </div>
    </div>
  );
}
