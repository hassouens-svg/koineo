import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Bell, BellRing, Bookmark, Briefcase, Calendar, Check, ChevronRight, Clock, FileText, Gift, Handshake, Heart, Home as HomeIcon, Image as ImageIcon, MapPin, MessageSquare, Paperclip, Plus, Repeat, Search, Send, ShieldAlert, ThumbsUp, Truck, Users } from "lucide-react";
import { Avatar, Empty, PageTop, Reveal, Stars, Verified, rise, spot, stagger } from "../components/ui";
import { ListingCard } from "./Landing";
import { CHURCHES, CONVERSATIONS, EVENTS, GROUPS, JOBS, LISTINGS, NOTIFS, POSTS, PROS, SOLIDARITY, TENDERS, img } from "../data/mock";
import { FormDrawer, toast, useDrawer, useGate, useSet } from "../lib/demo";
import { useSession } from "../lib/session";

const share = () => { try { navigator.clipboard?.writeText(location.href); } catch { /* ignore */ } toast("Lien copié"); };

function Tabs({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-6 overflow-x-auto border-b border-ligne scrollbar-none">
      {items.map((t) => (
        <button key={t} onClick={() => onChange(t)} className={`relative shrink-0 py-3.5 text-[14px] font-medium ${value === t ? "text-nuit" : "text-nuit-300 hover:text-nuit"}`}>{t}{value === t && <motion.span layoutId={`tab-${items[0]}`} className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-bordeaux" />}</button>
      ))}
    </div>
  );
}

/* ───────────── BUSINESS NETWORK ───────────── */
export function Business() {
  const [tab, setTab] = useState("Fil d'actualité");
  const gate = useGate();
  const me = useSession();
  const need = useDrawer<boolean>();
  const post = useDrawer<boolean>();
  const likes = useSet("likes");
  const connect = useSet("connect");
  const groups = useSet("groups");
  const [posts, setPosts] = useState(POSTS);
  const [comment, setComment] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, number>>({});
  return (
    <>
      <PageTop crumbs={[["Business Network"]]} title="Business Network" subtitle="Entreprendre, collaborer et développer son activité." action={<button onClick={() => gate(() => need.show(true))} className="btn-primary"><Plus className="h-4 w-4" />Publier un besoin</button>} />
      <div className="wrap grid gap-10 py-8 lg:grid-cols-[1fr_320px] grid-cols-1 [&>*]:min-w-0">
        <div className="min-w-0">
          <Tabs items={["Fil d'actualité", "Appels d'offres", "Partenaires", "Groupes"]} value={tab} onChange={setTab} />
          <div className="pt-6">
            {tab === "Fil d'actualité" && (
              <div className="space-y-4">
                <div className="card flex items-center gap-3 p-4"><Avatar src={img("p-nathan")} name="Nathan" size={40} /><button onClick={() => gate(() => post.show(true))} className="flex-1 border border-ligne px-4 py-2.5 text-left text-[14px] text-nuit-300 hover:border-nuit-300">Partager une actualité, un projet, une réalisation…</button></div>
                {posts.map((p) => (
                  <Reveal key={p.id}>
                    <article className="card overflow-hidden">
                      <div className="p-5">
                        <div className="flex items-center gap-3"><Avatar src={p.photo} name={p.author} size={44} /><div><div className="font-medium">{p.author}</div><div className="text-[12px] text-nuit-300">{p.role} · {p.time}</div></div>{p.tender && <span className="tag ml-auto bg-or-50 text-or-700">Appel d'offres</span>}</div>
                        <p className="mt-3 text-[15px] leading-relaxed text-nuit-500">{p.text}</p>
                      </div>
                      {p.image && <img src={p.image} alt="" className="aspect-[16/7] w-full object-cover" />}
                      <div className="flex gap-1 border-t border-ligne px-3 py-2 text-[13px] text-nuit-400">
                        <button onClick={() => gate(() => likes.toggle(p.id))} className={`flex items-center gap-1.5 rounded px-3 py-2 hover:bg-nuit-50 ${likes.has(p.id) ? "text-ciel-600" : ""}`}><ThumbsUp className="h-4 w-4" />{p.likes + (likes.has(p.id) ? 1 : 0)}</button>
                        <button onClick={() => gate(() => setComment(comment === p.id ? null : p.id))} className="flex items-center gap-1.5 rounded px-3 py-2 hover:bg-nuit-50"><MessageSquare className="h-4 w-4" />{p.comments + (comments[p.id] ?? 0)}</button>
                        <button onClick={share} className="flex items-center gap-1.5 rounded px-3 py-2 hover:bg-nuit-50"><Send className="h-4 w-4" />Partager</button>
                        {p.tender && <Link to="/appels-offres/t1" className="btn-primary btn-sm ml-auto">Faire une proposition</Link>}
                      </div>
                      {comment === p.id && (
                        <form onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; if (!(f.elements.namedItem("c") as HTMLInputElement).value.trim()) return; setComments((c) => ({ ...c, [p.id]: (c[p.id] ?? 0) + 1 })); f.reset(); setComment(null); toast("Commentaire publié"); }} className="flex gap-2 border-t border-ligne p-3">
                          <input name="c" autoFocus placeholder="Écrire un commentaire…" className="input !py-2" /><button className="btn-primary btn-sm">Publier</button>
                        </form>
                      )}
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
            {tab === "Appels d'offres" && (
              <div className="divide-y divide-ligne border-y border-ligne">
                {TENDERS.map((t) => (
                  <div key={t.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-center grid-cols-1 [&>*]:min-w-0">
                    <div><Link to={`/appels-offres/${t.id}`} className="text-[16px] font-medium hover:text-ciel-600">{t.title}</Link><div className="text-[13px] text-nuit-400">{t.by} · réponse avant le {t.deadline}</div></div>
                    <div className="flex items-center gap-4"><span className="text-[13px] text-nuit-300">{t.offers} propositions</span><Link to={`/appels-offres/${t.id}`} className="btn-primary btn-sm">Proposer</Link></div>
                  </div>
                ))}
                <div className="py-5 text-[14px] text-nuit-400">Une entreprise peut publier un besoin et recevoir des propositions de plusieurs professionnels.</div>
              </div>
            )}
            {tab === "Partenaires" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {PROS.slice(0, 8).map((p) => (
                  <div key={p.id} className="card flex items-center gap-3 p-4"><Avatar src={p.photo} name={p.name} size={48} /><div className="min-w-0 flex-1"><div className="flex items-center gap-1 font-medium">{p.name} {p.verified && <Verified />}</div><div className="truncate text-[13px] text-nuit-400">{p.role} · {p.city}</div></div><button onClick={() => gate(() => toast(connect.toggle(p.id) ? `Demande de connexion envoyée à ${p.name}` : "Demande annulée", "info"))} className={`${connect.has(p.id) ? "btn-soft" : "btn-ghost"} btn-sm`}>{connect.has(p.id) ? "Demande envoyée" : "Se connecter"}</button></div>
                ))}
              </div>
            )}
            {tab === "Groupes" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {GROUPS.map((g) => <div key={g.name} onMouseMove={spot} className="spot card p-5"><Users className="h-6 w-6 text-ciel-600" strokeWidth={1.5} /><div className="mt-3 font-medium">{g.name}</div><div className="text-[13px] text-nuit-300">{g.members} membres</div><button onClick={() => gate(() => toast(groups.toggle(g.name) ? `Vous avez rejoint « ${g.name} »` : "Vous avez quitté le groupe", "info"))} className={`${groups.has(g.name) ? "btn-soft" : "btn-ghost"} btn-sm mt-4`}>{groups.has(g.name) ? <><Check className="h-4 w-4" />Membre</> : "Rejoindre"}</button></div>)}
              </div>
            )}
          </div>
        </div>
        <aside className="space-y-8">
          <Link to="/tremplin" className="group relative block overflow-hidden bg-nuit p-5 text-white">
            <img src="/img/pj-board.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 transition duration-700 group-hover:scale-105" />
            <div className="relative"><div className="text-[11px] font-semibold uppercase tracking-[.12em] text-or">KOINÉO Tremplin</div><div className="mt-1 text-[18px] font-semibold leading-tight">Des projets à accompagner</div><p className="mt-1.5 text-[13px] text-white/70">8 projets attendent une compétence, un conseil, un réseau, un lieu ou un soutien financier.</p>
            <div className="mt-4 flex items-center gap-2"><div className="flex -space-x-2">{["prisca", "samuel", "priscille", "hugo"].map((n) => <img key={n} src={`/img/p-${n}.jpg`} alt="" className="h-8 w-8 rounded-full border-2 border-nuit object-cover" />)}</div><span className="ml-auto text-[13px] font-medium">Voir les projets →</span></div></div>
          </Link>
          <Link to="/entreprises" onMouseMove={spot} className="spot card card-hover block p-5"><div className="text-[15px] font-semibold">Annuaire des entreprises</div><p className="mt-1 text-[13px] text-nuit-400">Les entreprises de la communauté, leurs offres et leurs appels d'offres.</p><span className="link mt-3">Voir les entreprises <ChevronRight className="h-4 w-4" /></span></Link>
          <div className="card p-5"><div className="text-[15px] font-semibold">Mon profil professionnel</div><p className="mt-1 text-[13px] text-nuit-400">Présentez votre entreprise, vos projets et votre portfolio.</p><Link to="/espace-pro" className="link mt-3">Compléter <ChevronRight className="h-4 w-4" /></Link></div>
          <div><div className="mb-3 text-[13px] font-semibold uppercase tracking-[.12em] text-nuit-300">Recherche de fournisseurs</div>{["Imprimeur", "Expert-comptable", "Développeur", "Traiteur"].map((t) => <Link key={t} to={`/annonces?q=${t}`} className="flex items-center justify-between border-b border-ligne py-2.5 text-[14px] hover:text-ciel-600">{t}<ChevronRight className="h-4 w-4 text-nuit-300" /></Link>)}</div>
          <div><div className="mb-3 text-[13px] font-semibold uppercase tracking-[.12em] text-nuit-300">Groupes thématiques</div>{GROUPS.map((g) => <div key={g.name} className="flex justify-between py-2 text-[14px]"><span>{g.name}</span><span className="text-nuit-300">{g.members}</span></div>)}</div>
        </aside>
      </div>
      <FormDrawer open={!!need.open} onClose={need.close} title="Publier un besoin" intro="Décrivez ce que vous cherchez : les professionnels de la communauté vous envoient leurs propositions." done="Besoin publié : il sera visible après vérification"
        fields={[{ name: "titre", label: "Titre", required: true, placeholder: "Ex. Sonorisation pour un concert" }, { name: "cat", label: "Catégorie", type: "select", options: ["Numérique", "Graphisme", "Événementiel", "Audiovisuel", "Formation", "Bâtiment", "Autre"] }, { name: "desc", label: "Description", type: "textarea", required: true }, { name: "date", label: "Réponse souhaitée avant le", type: "date" }]} submit="Publier" />
      <FormDrawer open={!!post.open} onClose={post.close} title="Partager une actualité" done="Publication partagée"
        onDone={(v) => setPosts((ps) => [{ ...POSTS[0], id: "n" + Date.now(), author: me?.name ?? "Moi", photo: me?.photo ?? POSTS[0].photo, role: "Membre", time: "à l'instant", text: v.texte, image: undefined, likes: 0, comments: 0, tender: false } as (typeof POSTS)[number], ...ps])}
        fields={[{ name: "texte", label: "Votre message", type: "textarea", required: true, placeholder: "Un projet, une réalisation, une bonne nouvelle…" }, { name: "photo", label: "Photo (facultatif)", type: "file" }]} submit="Publier" />
    </>
  );
}

/* ───────────── EMPLOI ───────────── */
export function Jobs() {
  const [sel, setSel] = useState(JOBS[0]);
  const [type, setType] = useState("Tous");
  const applied = useSet("applied");
  const saved = useSet("fav-jobs");
  const gate = useGate();
  const pub = useDrawer<boolean>();
  const alert = useDrawer<boolean>();
  const [q, setQ] = useState("");
  const [qq, setQq] = useState("");
  const list = JOBS.filter((j) => (type === "Tous" || j.type === type) && (j.title + j.company + j.city).toLowerCase().includes(qq.toLowerCase()));
  return (
    <>
      <PageTop crumbs={[["Emploi"]]} title="Career & Jobs" subtitle="Travailler, recruter et évoluer. CDI, CDD, alternance, stages, missions freelance." action={<button onClick={() => gate(() => pub.show(true))} className="btn-primary"><Plus className="h-4 w-4" />Publier une offre</button>}>
        <form onSubmit={(e) => { e.preventDefault(); setQq(q); }} className="mt-6 grid border border-nuit-200 bg-white sm:grid-cols-[1.3fr_1fr_auto] grid-cols-1 [&>*]:min-w-0">
          <label className="flex items-center gap-2 border-b border-ligne px-4 sm:border-b-0 sm:border-r"><Search className="h-4 w-4 text-nuit-300" /><input value={q} onChange={(e) => { setQ(e.target.value); if (!e.target.value) setQq(""); }} placeholder="Métier, compétence, entreprise" className="w-full py-3 text-[14px] outline-none" /></label>
          <label className="flex items-center gap-2 px-4"><MapPin className="h-4 w-4 text-nuit-300" /><input placeholder="Ville · distance" className="w-full py-3 text-[14px] outline-none" /></label>
          <button className="bg-bordeaux px-6 py-3 text-[14px] font-medium text-white hover:bg-bordeaux-500">Rechercher</button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">{["Tous", "CDI", "CDD", "Alternance", "Stage", "Freelance"].map((t) => <button key={t} onClick={() => setType(t)} className={`chip ${type === t ? "chip-on" : "chip-off"}`}>{t}</button>)}<button onClick={() => gate(() => alert.show(true))} className="chip chip-off ml-auto"><BellRing className="h-3.5 w-3.5" />Créer une alerte</button></div>
      </PageTop>
      <div className="wrap grid gap-6 py-8 lg:grid-cols-[400px_1fr] grid-cols-1 [&>*]:min-w-0">
        <div className="divide-y divide-ligne border-y border-ligne">
          {!list.length && <div className="py-10 text-center text-[14px] text-nuit-400">Aucune offre ne correspond.</div>}
          {list.map((j) => (
            <button key={j.id} onClick={() => setSel(j)} className={`relative block w-full px-4 py-4 text-left transition ${sel.id === j.id ? "bg-nuit-50" : "hover:bg-nuit-50/50"}`}>
              {sel.id === j.id && <motion.span layoutId="job-sel" className="absolute inset-y-0 left-0 w-[3px] bg-bordeaux" />}
              <div className="flex items-start justify-between gap-3"><div className="font-medium">{j.title}</div><span className="tag shrink-0 bg-ciel-50 text-ciel-700">{j.type}</span></div>
              <div className="mt-1 text-[13px] text-nuit-400">{j.company} · {j.city}</div>
              <div className="mt-1 flex gap-3 text-[12px] text-nuit-300"><span>{j.salary}</span><span>{j.posted}</span></div>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={sel.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="card self-start p-6 sm:p-8">
            <div className="flex items-start gap-4"><img src={sel.photo} alt="" className="h-14 w-14 rounded object-cover" /><div><h2 className="text-[22px] font-semibold">{sel.title}</h2><div className="text-nuit-400">{sel.company} · {sel.city}</div></div></div>
            <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-4">{[["Contrat", sel.type], ["Salaire", sel.salary], ["Distance", sel.distance], ["Publiée", sel.posted]].map(([k, v]) => <div key={k} className="bg-white p-3"><div className="text-[11px] uppercase tracking-wide text-nuit-300">{k}</div><div className="text-[14px] font-medium">{v}</div></div>)}</div>
            <h3 className="mt-6 font-semibold">Missions</h3>
            <ul className="mt-2 space-y-1.5">{["Accueil et suivi des demandes", "Organisation et coordination", "Relation avec les partenaires", "Reporting hebdomadaire"].map((x) => <li key={x} className="flex items-center gap-2 text-[14px] text-nuit-500"><Check className="h-4 w-4 text-ciel" />{x}</li>)}</ul>
            <h3 className="mt-6 font-semibold">Profil recherché</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-nuit-500">Rigueur, sens du service et goût du travail en équipe. Première expérience appréciée, débutants acceptés pour l'alternance et les stages.</p>
            <div className="mt-7 flex flex-wrap gap-2">
              <button onClick={() => gate(() => { applied.add(sel.id); toast(`Candidature envoyée à ${sel.company}`); })} disabled={applied.has(sel.id)} className="btn-accent disabled:bg-ciel">{applied.has(sel.id) ? <><Check className="h-4 w-4" />Candidature envoyée</> : "Postuler avec mon profil"}</button>
              <button onClick={() => gate(() => toast(saved.toggle(sel.id) ? "Offre enregistrée" : "Offre retirée", "info"))} className={saved.has(sel.id) ? "btn-soft" : "btn-ghost"}><Bookmark className="h-4 w-4" />{saved.has(sel.id) ? "Enregistrée" : "Enregistrer"}</button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="wrap pb-12"><div className="grid gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-3">{[[FileText, "Déposer mon CV", "Créez votre profil candidat.", "/mon-espace"], [Briefcase, "Suivi des candidatures", "Toutes vos démarches au même endroit.", "/mon-espace?tab=candidatures"], [Users, "Formation et mentorat", "Des membres expérimentés vous accompagnent.", "/annonces?cat=formation"]].map(([I, t, d, to]) => { const Ic = I as typeof FileText; return <Link to={to as string} key={t as string} onMouseMove={spot} className="spot block bg-white p-6 hover:bg-nuit-50/40"><Ic className="h-6 w-6 text-ciel-600" strokeWidth={1.5} /><div className="mt-3 font-medium">{t as string}</div><div className="text-[13px] text-nuit-400">{d as string}</div></Link>; })}</div></div>
      <FormDrawer open={!!pub.open} onClose={pub.close} title="Publier une offre" done="Offre publiée : elle sera visible après vérification"
        fields={[{ name: "titre", label: "Intitulé du poste", required: true }, { name: "type", label: "Contrat", type: "select", options: ["CDI", "CDD", "Alternance", "Stage", "Freelance"] }, { name: "ville", label: "Ville", required: true, value: "Dijon" }, { name: "desc", label: "Missions et profil", type: "textarea", required: true }]} submit="Publier l'offre" />
      <FormDrawer open={!!alert.open} onClose={alert.close} title="Créer une alerte" intro="Recevez une notification dès qu'une offre correspond." done="Alerte créée"
        fields={[{ name: "q", label: "Métier ou mot-clé", required: true, value: q }, { name: "type", label: "Contrat", type: "select", options: ["Tous", "CDI", "CDD", "Alternance", "Stage", "Freelance"] }, { name: "ville", label: "Ville", value: "Dijon" }]} submit="Créer l'alerte" />
    </>
  );
}

/* ───────────── SOLIDARITÉ ───────────── */
const SOL_ICON: Record<string, typeof Gift> = { Don: Gift, Troc: Repeat, Entraide: Handshake, Logement: HomeIcon, Collecte: Heart, Administratif: FileText, Déménagement: Truck };
export function Solidarity() {
  const [k, setK] = useState("Tout");
  const list = SOLIDARITY.filter((s) => k === "Tout" || s.kind === k);
  const gate = useGate();
  const help = useSet("solidarity");
  const pub = useDrawer<boolean>();
  return (
    <>
      <PageTop crumbs={[["Solidarité"]]} title="Solidarity" subtitle="Partager, donner et s'entraider." action={<button onClick={() => gate(() => pub.show(true))} className="btn-primary"><Plus className="h-4 w-4" />Proposer ou demander</button>}>
        <div className="mt-6 flex flex-wrap gap-2">{["Tout", "Don", "Troc", "Entraide", "Logement", "Collecte", "Administratif"].map((t) => <button key={t} onClick={() => setK(t)} className={`chip ${k === t ? "chip-on" : "chip-off"}`}>{t}</button>)}</div>
      </PageTop>
      <div className="wrap py-8">
        <div className="mb-8 border-l-2 border-or bg-or-50 px-5 py-4 text-[14px] text-nuit-500"><b className="font-semibold text-nuit">Troc de services</b> — un graphiste peut proposer ses compétences en échange d'une prestation photographique.</div>
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => {
            const I = SOL_ICON[s.kind] ?? Gift;
            return (
              <motion.div variants={rise} key={s.id} onMouseMove={spot} className="spot card card-hover flex flex-col p-5">
                <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-ciel-700"><I className="h-4 w-4" />{s.kind}</span><span className="text-[12px] text-nuit-300">{s.city}</span></div>
                <div className="mt-3 text-[16px] font-medium">{s.title}</div>
                <div className="mt-1 text-[13px] text-nuit-400">par {s.who}</div>
                {"progress" in s && s.progress !== undefined && (
                  <div className="mt-4"><div className="h-1.5 bg-nuit-50"><motion.div initial={{ width: 0 }} whileInView={{ width: `${s.progress}%` }} viewport={{ once: true }} transition={{ duration: 1.2 }} className="h-full bg-bordeaux" /></div><div className="mt-1 text-[12px] text-nuit-400">{s.progress} % de l'objectif</div></div>
                )}
                <div className="mt-auto pt-5"><button onClick={() => gate(() => toast(help.toggle(s.id) ? `Message envoyé à ${s.who}` : "Proposition retirée", "info"))} className={`${help.has(s.id) ? "btn-soft" : "btn-ghost"} btn-sm w-full`}>{help.has(s.id) ? <><Check className="h-4 w-4" />Proposition envoyée</> : s.kind === "Collecte" ? "Participer" : s.kind === "Don" ? "Je suis intéressé" : "Proposer mon aide"}</button></div>
              </motion.div>
            );
          })}
        </motion.div>
        <div className="mt-12 grid gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-4">{["Dons d'objets et de matériel", "Services gratuits", "Aide au déménagement", "Accompagnement administratif"].map((t) => <div key={t} className="bg-white p-5 text-[14px] font-medium">{t}</div>)}</div>
      </div>
      <FormDrawer open={!!pub.open} onClose={pub.close} title="Proposer ou demander" intro="Un don, un échange de services, un coup de main : la communauté répond." done="Publication enregistrée : elle sera visible après vérification"
        fields={[{ name: "type", label: "Type", type: "select", options: ["Je propose", "Je demande"] }, { name: "kind", label: "Catégorie", type: "select", options: ["Don", "Troc", "Entraide", "Logement", "Collecte", "Administratif", "Déménagement"] }, { name: "titre", label: "Titre", required: true }, { name: "desc", label: "Description", type: "textarea" }, { name: "ville", label: "Ville", value: "Dijon" }]} submit="Publier" />
    </>
  );
}

/* ───────────── ÉGLISES ───────────── */
export function Churches() {
  const going = useSet("events");
  const gate = useGate();
  return (
    <>
      <PageTop crumbs={[["Églises et communautés"]]} title="Church & Community" subtitle="Connecter les églises, les associations et leurs membres." action={<Link to="/inscription" className="btn-primary"><Plus className="h-4 w-4" />Créer une page officielle</Link>} />
      <div className="wrap py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHURCHES.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 0.05}>
              <Link to={`/eglises/${c.id}`} data-cursor="Voir" className="group block overflow-hidden rounded border border-ligne transition hover:shadow-lift">
                <div className="aspect-[16/8] overflow-hidden"><img src={c.photo} alt="" className="img-cover transition-transform duration-[1.1s] group-hover:scale-105" /></div>
                <div className="p-5">
                  <div className="flex items-center gap-1 font-semibold">{c.name} {c.verified && <Verified />}</div>
                  <div className="text-[13px] text-nuit-400">{c.type} · {c.city} · {c.members} membres</div>
                  <div className="mt-3 border-t border-ligne pt-3 text-[13px] text-nuit-500"><span className="font-medium text-bordeaux">Besoin · </span>{c.need}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <section id="evenements" className="mt-14">
          <div className="mb-4 flex items-end justify-between border-b border-ligne pb-3"><h2 className="text-[20px] font-semibold">Événements à venir</h2><Link to="/evenements" className="link">Tous les événements <ChevronRight className="h-4 w-4" /></Link></div>
          <div className="grid gap-3 sm:grid-cols-2">{EVENTS.map((e) => <div key={e.id} className="flex gap-4 border border-ligne p-4"><div className="grid h-14 w-14 shrink-0 place-items-center border border-ligne text-center leading-none"><div><div className="text-[18px] font-semibold">{e.date.split(" ")[1]}</div><div className="text-[10px] uppercase text-bordeaux">{e.date.split(" ")[2]}</div></div></div><div className="min-w-0 flex-1"><Link to={`/evenements/${e.id}`} className="font-medium hover:text-ciel-600">{e.title}</Link><div className="text-[13px] text-nuit-400">{e.time} · {e.place}</div><div className="text-[12px] text-nuit-300">{e.going + (going.has(e.id) ? 1 : 0)} participants · {e.by}</div></div><button onClick={() => gate(() => toast(going.toggle(e.id) ? "Participation enregistrée" : "Participation annulée", "info"))} className={`${going.has(e.id) ? "btn-soft" : "btn-ghost"} btn-sm self-center`}>{going.has(e.id) ? "Inscrit" : "Participer"}</button></div>)}</div>
        </section>
      </div>
    </>
  );
}

export function ChurchPage() {
  const { id } = useParams();
  const c = CHURCHES.find((x) => x.id === id) ?? CHURCHES[0];
  const gate = useGate();
  const prop = useDrawer<string>();
  const sent = useSet("church-needs");
  return (
    <>
      <div className="relative h-56 overflow-hidden bg-nuit sm:h-72"><img src={c.photo} alt="" className="img-cover opacity-80" /><div className="absolute inset-0 bg-gradient-to-t from-nuit-950/85 to-transparent" />
        <div className="wrap absolute inset-x-0 bottom-0 pb-7 text-white"><Link to="/eglises" className="mb-3 inline-flex items-center gap-1 text-[13px] text-white/70 hover:text-white"><ArrowLeft className="h-4 w-4" />Églises et communautés</Link><h1 className="flex items-center gap-2 text-[30px] font-semibold">{c.name} {c.verified && <Verified className="!h-6 !w-6" />}</h1><div className="text-white/75">{c.type} · {c.city} · {c.members} membres</div></div>
      </div>
      <div className="wrap grid gap-10 py-8 lg:grid-cols-[1fr_320px] grid-cols-1 [&>*]:min-w-0">
        <div>
          <h2 className="text-[18px] font-semibold">Présentation</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-nuit-500">Communauté locale ouverte à tous. Cultes, groupes de jeunes, chorale, aide alimentaire et accompagnement des familles.</p>
          <h2 className="mt-8 text-[18px] font-semibold">Besoins publiés</h2>
          <div className="mt-3 divide-y divide-ligne border-y border-ligne">{[c.need, "Recherche un traiteur pour le repas de fin d'année", "Recherche un graphiste pour l'affiche de Pâques"].map((n) => <div key={n} className="flex items-center justify-between gap-4 py-4"><span className="text-[14px]">{n}</span>{sent.has(c.id + n) ? <span className="flex shrink-0 items-center gap-1 text-[13px] text-ciel-700"><Check className="h-4 w-4" />Proposition envoyée</span> : <button onClick={() => gate(() => prop.show(n))} className="btn-primary btn-sm shrink-0">Proposer mes services</button>}</div>)}</div>
          <h2 className="mt-8 text-[18px] font-semibold">Activités</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">{["Culte du dimanche · 10 h", "Groupe de jeunes · vendredi", "Aide alimentaire · mercredi"].map((a) => <div key={a} className="border border-ligne p-4 text-[14px]">{a}</div>)}</div>
        </div>
        <aside className="space-y-6">
          <div className="card p-5"><div className="font-semibold">Contact</div><div className="mt-2 space-y-1 text-[14px] text-nuit-500"><div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-nuit-300" />{c.city}</div><div className="flex items-center gap-2"><Clock className="h-4 w-4 text-nuit-300" />Accueil du mardi au samedi</div></div><Link to="/messages" className="btn-primary mt-4 w-full"><MessageSquare className="h-4 w-4" />Écrire à l'église</Link></div>
          <div><div className="mb-2 font-semibold">Prochains événements</div>{EVENTS.slice(0, 3).map((e) => <Link to={`/evenements/${e.id}`} key={e.id} className="block border-b border-ligne py-2.5 hover:text-ciel-600"><div className="text-[14px] font-medium">{e.title}</div><div className="text-[12px] text-nuit-300">{e.date} · {e.time}</div></Link>)}</div>
        </aside>
      </div>
      <FormDrawer open={!!prop.open} onClose={prop.close} title="Proposer mes services" intro={<>À <b className="text-nuit">{c.name}</b> : {prop.open}</>} done={`Proposition envoyée à ${c.name}`} onDone={() => sent.add(c.id + prop.open)}
        fields={[{ name: "msg", label: "Votre message", type: "textarea", required: true, placeholder: "Présentez-vous et ce que vous proposez…" }, { name: "dispo", label: "Disponibilités", placeholder: "Ex. les dimanches matin" }, { name: "lien", label: "Lien vers vos réalisations (facultatif)" }]} submit="Envoyer" />
    </>
  );
}

/* ───────────── MESSAGERIE ───────────── */
export function Messages() {
  const [sel, setSel] = useState(CONVERSATIONS[0]);
  const [msgs, setMsgs] = useState<{ me: boolean; t: string; file?: string }[]>([
    { me: false, t: "Bonjour Nathan, merci pour votre demande. Pouvez-vous me préciser le nombre de pages ?" },
    { me: true, t: "Bonjour Ben ! Environ 5 pages : accueil, services, réalisations, à propos, contact." },
    { me: false, t: "Parfait. Je vous envoie le devis ce soir." },
  ]);
  const [v, setV] = useState("");
  const [mobileList, setMobileList] = useState(true);
  const [filter, setFilter] = useState("");
  const report = useDrawer<boolean>();
  const blocked = useSet("blocked");
  const attach = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) { setMsgs((m) => [...m, { me: true, t: "", file: `${f.name} · ${Math.max(1, Math.round(f.size / 1024))} Ko` }]); toast("Pièce jointe envoyée"); } e.target.value = ""; };
  const isBlocked = blocked.has(sel.id);
  return (
    <div className="wrap py-6">
      <div className="grid h-[calc(100dvh-190px)] min-h-[520px] overflow-hidden rounded border border-ligne md:grid-cols-[320px_1fr] grid-cols-1 [&>*]:min-w-0">
        <div className={`${mobileList ? "flex" : "hidden"} min-h-0 flex-col border-r border-ligne md:flex`}>
          <div className="border-b border-ligne p-4"><div className="text-[18px] font-semibold">Messages</div><div className="mt-3 flex items-center gap-2 border border-ligne px-3"><Search className="h-4 w-4 text-nuit-300" /><input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Rechercher" className="w-full py-2 text-[13px] outline-none" /></div></div>
          <div className="flex-1 overflow-y-auto">
            {CONVERSATIONS.filter((c) => (c.name + (c.context ?? "")).toLowerCase().includes(filter.toLowerCase())).map((c) => (
              <button key={c.id} onClick={() => { setSel(c); setMobileList(false); }} className={`relative flex w-full items-center gap-3 px-4 py-3.5 text-left ${sel.id === c.id ? "bg-nuit-50" : "hover:bg-nuit-50/50"}`}>
                {sel.id === c.id && <motion.span layoutId="conv" className="absolute inset-y-0 left-0 w-[3px] bg-bordeaux" />}
                <Avatar src={c.photo} name={c.name} size={44} />
                <div className="min-w-0 flex-1"><div className="flex justify-between"><span className="text-[14px] font-medium">{c.name}</span><span className="text-[11px] text-nuit-300">{c.time}</span></div>{c.context && <div className="truncate text-[11px] font-medium text-ciel-700">{c.context}</div>}<div className="truncate text-[13px] text-nuit-400">{c.last}</div></div>
                {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bordeaux px-1 text-[10px] font-semibold text-white">{c.unread}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className={`${mobileList ? "hidden" : "flex"} min-h-0 min-w-0 flex-col md:flex`}>
          <div className="flex items-center gap-3 border-b border-ligne px-3 py-3 sm:px-5"><button onClick={() => setMobileList(true)} className="grid h-9 w-9 place-items-center md:hidden" aria-label="Retour"><ArrowLeft className="h-5 w-5" /></button><Avatar src={sel.photo} name={sel.name} size={40} /><div className="min-w-0 flex-1"><div className="font-medium">{sel.name}</div><div className="truncate text-[12px] text-nuit-300">{sel.context ? `À propos de : ${sel.context}` : "Conversation privée"}</div></div><button onClick={() => report.show(true)} className="flex shrink-0 items-center gap-1 text-[12px] text-nuit-300 hover:text-bordeaux"><ShieldAlert className="h-4 w-4" /><span className="hidden sm:inline">Bloquer · Signaler</span></button></div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-nuit-50/40 p-5">
            <div className="mx-auto w-fit bg-white px-3 py-1 text-[11px] text-nuit-300">Aujourd'hui</div>
            {msgs.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.me ? "justify-end" : ""}`}>
                {"file" in m && m.file ? <div className="flex max-w-[75%] items-center gap-3 border border-ligne bg-white px-4 py-3 text-[13px]"><FileText className="h-5 w-5 text-bordeaux" />{m.file}</div> : <div className={`max-w-[75%] px-4 py-2.5 text-[14px] ${m.me ? "bg-nuit text-white" : "border border-ligne bg-white"}`}>{m.t}</div>}
              </motion.div>
            ))}
            <div className="flex"><div className="flex max-w-[75%] items-center gap-3 border border-ligne bg-white px-4 py-3 text-[13px]"><FileText className="h-5 w-5 text-bordeaux" />Devis-site-vitrine.pdf<span className="text-nuit-300">· 124 Ko</span></div></div>
          </div>
          {isBlocked ? <div className="flex items-center justify-between gap-3 border-t border-ligne p-4 text-[14px] text-nuit-400">Vous avez bloqué ce membre.<button onClick={() => { blocked.toggle(sel.id); toast("Membre débloqué", "info"); }} className="link">Débloquer</button></div> :
          <form onSubmit={(e) => { e.preventDefault(); if (v.trim()) { setMsgs((m) => [...m, { me: true, t: v }]); setV(""); } }} className="flex items-center gap-1 border-t border-ligne p-3 sm:gap-2">
            <label className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center text-nuit-400 hover:text-nuit" aria-label="Photo"><ImageIcon className="h-5 w-5" /><input type="file" accept="image/*" onChange={attach} className="hidden" /></label>
            <label className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center text-nuit-400 hover:text-nuit" aria-label="Document"><Paperclip className="h-5 w-5" /><input type="file" onChange={attach} className="hidden" /></label>
            <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Écrire un message…" className="input !py-2.5" />
            <button className="btn-primary shrink-0 !px-4" aria-label="Envoyer"><Send className="h-4 w-4" /></button>
          </form>}
        </div>
      </div>
      <FormDrawer open={!!report.open} onClose={report.close} title={`Bloquer ou signaler ${sel.name}`} intro="Le signalement est confidentiel et traité par l'équipe de modération." done="Merci, votre signalement a été transmis"
        onDone={(v) => { if (v.action !== "Signaler seulement") blocked.add(sel.id); }}
        fields={[{ name: "action", label: "Action", type: "select", options: ["Bloquer et signaler", "Bloquer seulement", "Signaler seulement"] }, { name: "motif", label: "Motif", type: "select", options: ["Spam ou publicité", "Arnaque", "Propos inappropriés", "Usurpation d'identité", "Autre"] }, { name: "details", label: "Détails (facultatif)", type: "textarea" }]} submit="Valider" />
    </div>
  );
}

/* ───────────── FAVORIS ───────────── */
export function Favorites() {
  const fav = useSet("fav");
  const pros = useSet("follow-pro");
  const events = useSet("events");
  const jobs = useSet("fav-jobs");
  const ls = LISTINGS.filter((l) => fav.has(l.id));
  const ps = PROS.filter((p) => pros.has(p.id));
  const es = EVENTS.filter((e) => events.has(e.id));
  const js = JOBS.filter((j) => jobs.has(j.id));
  const empty = !ls.length && !ps.length && !es.length && !js.length;
  return (
    <>
      <PageTop crumbs={[["Favoris"]]} title="Mes favoris" subtitle="Annonces, professionnels, événements et offres que vous avez enregistrés." />
      <div className="wrap space-y-12 py-8">
        {empty && <Empty title="Aucun favori pour l'instant">Touchez le cœur sur une annonce, suivez un professionnel ou inscrivez-vous à un événement : tout se retrouve ici. <Link to="/annonces" className="link">Parcourir les annonces</Link></Empty>}
        {!!ls.length && <section><h2 className="mb-4 border-b border-ligne pb-3 text-[18px] font-semibold">Annonces <span className="text-nuit-300">· {ls.length}</span></h2><div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{ls.map((l) => <ListingCard key={l.id} l={l} />)}</div></section>}
        {!!ps.length && <section><h2 className="mb-4 border-b border-ligne pb-3 text-[18px] font-semibold">Professionnels suivis <span className="text-nuit-300">· {ps.length}</span></h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{ps.map((p) => <Link key={p.id} to={`/professionnels/${p.id}`} className="card card-hover flex items-center gap-3 p-4"><Avatar src={p.photo} name={p.name} size={44} /><div><div className="font-medium">{p.name}</div><Stars value={p.rating} /></div></Link>)}</div></section>}
        {!!es.length && <section><h2 className="mb-4 border-b border-ligne pb-3 text-[18px] font-semibold">Événements <span className="text-nuit-300">· {es.length}</span></h2><div className="grid gap-3 sm:grid-cols-2">{es.map((e) => <Link key={e.id} to={`/evenements/${e.id}`} className="flex items-center justify-between border border-ligne p-4 hover:shadow-lift"><div><div className="font-medium">{e.title}</div><div className="text-[13px] text-nuit-400">{e.date} · {e.time} · {e.place}</div></div><ChevronRight className="h-4 w-4 text-nuit-300" /></Link>)}</div></section>}
        {!!js.length && <section><h2 className="mb-4 border-b border-ligne pb-3 text-[18px] font-semibold">Offres d'emploi <span className="text-nuit-300">· {js.length}</span></h2>{js.map((j) => <Link key={j.id} to="/emploi" className="flex items-center justify-between border-b border-ligne py-3 hover:text-ciel-600"><div><div className="font-medium">{j.title}</div><div className="text-[13px] text-nuit-400">{j.company} · {j.type} · {j.city}</div></div><ChevronRight className="h-4 w-4 text-nuit-300" /></Link>)}</section>}
      </div>
    </>
  );
}

/* ───────────── NOTIFICATIONS ───────────── */
export function Notifications() {
  const [items, setItems] = useState(NOTIFS);
  return (
    <>
      <PageTop crumbs={[["Notifications"]]} title="Notifications" action={<button onClick={() => setItems((n) => n.map((x) => ({ ...x, unread: false })))} className="btn-ghost btn-sm">Tout marquer comme lu</button>} />
      <div className="wrap max-w-3xl py-8">
        {items.length ? (
          <div className="divide-y divide-ligne border-y border-ligne">
            {items.map((n, i) => (
              <div key={i} className={`flex items-center gap-4 px-2 py-4 ${n.unread ? "bg-ciel-50/50" : ""}`}>
                <span className="icon-box h-10 w-10">{n.kind === "evenement" ? <Calendar className="h-4 w-4" /> : n.kind === "emploi" ? <Briefcase className="h-4 w-4" /> : n.kind === "connexion" ? <Users className="h-4 w-4" /> : <Bell className="h-4 w-4" />}</span>
                <div className="flex-1"><div className="text-[14px]">{n.t}</div><div className="text-[12px] text-nuit-300">{n.time}</div></div>
                {n.unread && <span className="h-2 w-2 rounded-full bg-bordeaux" />}
              </div>
            ))}
          </div>
        ) : <Empty title="Aucune notification" />}
      </div>
    </>
  );
}
