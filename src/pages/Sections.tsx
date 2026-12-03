import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Bell, BellRing, Bookmark, Briefcase, Calendar, Check, ChevronRight, Clock, FileText, Gift, Handshake, Heart, Home as HomeIcon, Image as ImageIcon, MapPin, MessageSquare, Paperclip, Plus, Repeat, Search, Send, ShieldAlert, ThumbsUp, Truck, Users } from "lucide-react";
import { Avatar, Empty, PageTop, Reveal, Stars, Verified, rise, spot, stagger } from "../components/ui";
import { ListingCard } from "./Landing";
import { CHURCHES, CONVERSATIONS, EVENTS, GROUPS, JOBS, LISTINGS, NOTIFS, POSTS, PROS, SOLIDARITY, TENDERS, img } from "../data/mock";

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
  return (
    <>
      <PageTop crumbs={[["Business Network"]]} title="Business Network" subtitle="Entreprendre, collaborer et développer son activité." action={<button className="btn-primary"><Plus className="h-4 w-4" />Publier un besoin</button>} />
      <div className="wrap grid gap-10 py-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <Tabs items={["Fil d'actualité", "Appels d'offres", "Partenaires", "Groupes"]} value={tab} onChange={setTab} />
          <div className="pt-6">
            {tab === "Fil d'actualité" && (
              <div className="space-y-4">
                <div className="card flex items-center gap-3 p-4"><Avatar src={img("p-nathan")} name="Nathan" size={40} /><button className="flex-1 border border-ligne px-4 py-2.5 text-left text-[14px] text-nuit-300 hover:border-nuit-300">Partager une actualité, un projet, une réalisation…</button></div>
                {POSTS.map((p) => (
                  <Reveal key={p.id}>
                    <article className="card overflow-hidden">
                      <div className="p-5">
                        <div className="flex items-center gap-3"><Avatar src={p.photo} name={p.author} size={44} /><div><div className="font-medium">{p.author}</div><div className="text-[12px] text-nuit-300">{p.role} · {p.time}</div></div>{p.tender && <span className="tag ml-auto bg-or-50 text-or-700">Appel d'offres</span>}</div>
                        <p className="mt-3 text-[15px] leading-relaxed text-nuit-500">{p.text}</p>
                      </div>
                      {p.image && <img src={p.image} alt="" className="aspect-[16/7] w-full object-cover" />}
                      <div className="flex gap-1 border-t border-ligne px-3 py-2 text-[13px] text-nuit-400">
                        {[[ThumbsUp, `${p.likes}`], [MessageSquare, `${p.comments}`], [Send, "Partager"]].map(([I, t]) => { const Ic = I as typeof ThumbsUp; return <button key={t as string} className="flex items-center gap-1.5 rounded px-3 py-2 hover:bg-nuit-50"><Ic className="h-4 w-4" />{t as string}</button>; })}
                        {p.tender && <button className="btn-primary btn-sm ml-auto">Faire une proposition</button>}
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
            {tab === "Appels d'offres" && (
              <div className="divide-y divide-ligne border-y border-ligne">
                {TENDERS.map((t) => (
                  <div key={t.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div><div className="text-[16px] font-medium">{t.title}</div><div className="text-[13px] text-nuit-400">{t.by} · budget {t.budget} · réponse avant le {t.deadline}</div></div>
                    <div className="flex items-center gap-4"><span className="text-[13px] text-nuit-300">{t.offers} propositions</span><button className="btn-primary btn-sm">Proposer</button></div>
                  </div>
                ))}
                <div className="py-5 text-[14px] text-nuit-400">Une entreprise peut publier un besoin et recevoir des propositions de plusieurs professionnels.</div>
              </div>
            )}
            {tab === "Partenaires" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {PROS.slice(0, 8).map((p) => (
                  <div key={p.id} className="card flex items-center gap-3 p-4"><Avatar src={p.photo} name={p.name} size={48} /><div className="min-w-0 flex-1"><div className="flex items-center gap-1 font-medium">{p.name} {p.verified && <Verified />}</div><div className="truncate text-[13px] text-nuit-400">{p.role} · {p.city}</div></div><button className="btn-ghost btn-sm">Se connecter</button></div>
                ))}
              </div>
            )}
            {tab === "Groupes" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {GROUPS.map((g) => <div key={g.name} onMouseMove={spot} className="spot card p-5"><Users className="h-6 w-6 text-ciel-600" strokeWidth={1.5} /><div className="mt-3 font-medium">{g.name}</div><div className="text-[13px] text-nuit-300">{g.members} membres</div><button className="btn-ghost btn-sm mt-4">Rejoindre</button></div>)}
              </div>
            )}
          </div>
        </div>
        <aside className="space-y-8">
          <div className="card p-5"><div className="text-[15px] font-semibold">Mon profil professionnel</div><p className="mt-1 text-[13px] text-nuit-400">Présentez votre entreprise, vos projets et votre portfolio.</p><Link to="/espace-pro" className="link mt-3">Compléter <ChevronRight className="h-4 w-4" /></Link></div>
          <div><div className="mb-3 text-[13px] font-semibold uppercase tracking-[.12em] text-nuit-300">Recherche de fournisseurs</div>{["Imprimeur", "Expert-comptable", "Développeur", "Traiteur"].map((t) => <Link key={t} to={`/annonces?q=${t}`} className="flex items-center justify-between border-b border-ligne py-2.5 text-[14px] hover:text-ciel-600">{t}<ChevronRight className="h-4 w-4 text-nuit-300" /></Link>)}</div>
          <div><div className="mb-3 text-[13px] font-semibold uppercase tracking-[.12em] text-nuit-300">Groupes thématiques</div>{GROUPS.map((g) => <div key={g.name} className="flex justify-between py-2 text-[14px]"><span>{g.name}</span><span className="text-nuit-300">{g.members}</span></div>)}</div>
        </aside>
      </div>
    </>
  );
}

/* ───────────── EMPLOI ───────────── */
export function Jobs() {
  const [sel, setSel] = useState(JOBS[0]);
  const [type, setType] = useState("Tous");
  const [applied, setApplied] = useState<string[]>([]);
  const list = JOBS.filter((j) => type === "Tous" || j.type === type);
  return (
    <>
      <PageTop crumbs={[["Emploi"]]} title="Career & Jobs" subtitle="Travailler, recruter et évoluer. CDI, CDD, alternance, stages, missions freelance." action={<button className="btn-primary"><Plus className="h-4 w-4" />Publier une offre</button>}>
        <div className="mt-6 grid border border-nuit-200 bg-white sm:grid-cols-[1.3fr_1fr_auto]">
          <label className="flex items-center gap-2 border-b border-ligne px-4 sm:border-b-0 sm:border-r"><Search className="h-4 w-4 text-nuit-300" /><input placeholder="Métier, compétence, entreprise" className="w-full py-3 text-[14px] outline-none" /></label>
          <label className="flex items-center gap-2 px-4"><MapPin className="h-4 w-4 text-nuit-300" /><input placeholder="Ville · distance" className="w-full py-3 text-[14px] outline-none" /></label>
          <button className="bg-bordeaux px-6 py-3 text-[14px] font-medium text-white hover:bg-bordeaux-500">Rechercher</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">{["Tous", "CDI", "CDD", "Alternance", "Stage", "Freelance"].map((t) => <button key={t} onClick={() => setType(t)} className={`chip ${type === t ? "chip-on" : "chip-off"}`}>{t}</button>)}<button className="chip chip-off ml-auto"><BellRing className="h-3.5 w-3.5" />Créer une alerte</button></div>
      </PageTop>
      <div className="wrap grid gap-6 py-8 lg:grid-cols-[400px_1fr]">
        <div className="divide-y divide-ligne border-y border-ligne">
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
              <button onClick={() => setApplied((a) => [...a, sel.id])} disabled={applied.includes(sel.id)} className="btn-accent disabled:bg-ciel">{applied.includes(sel.id) ? <><Check className="h-4 w-4" />Candidature envoyée</> : "Postuler avec mon profil"}</button>
              <button className="btn-ghost"><Bookmark className="h-4 w-4" />Enregistrer</button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="wrap pb-12"><div className="grid gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-3">{[[FileText, "Déposer mon CV", "Créez votre profil candidat."], [Briefcase, "Suivi des candidatures", "Toutes vos démarches au même endroit."], [Users, "Formation et mentorat", "Des membres expérimentés vous accompagnent."]].map(([I, t, d]) => { const Ic = I as typeof FileText; return <div key={t as string} onMouseMove={spot} className="spot bg-white p-6"><Ic className="h-6 w-6 text-ciel-600" strokeWidth={1.5} /><div className="mt-3 font-medium">{t as string}</div><div className="text-[13px] text-nuit-400">{d as string}</div></div>; })}</div></div>
    </>
  );
}

/* ───────────── SOLIDARITÉ ───────────── */
const SOL_ICON: Record<string, typeof Gift> = { Don: Gift, Troc: Repeat, Entraide: Handshake, Logement: HomeIcon, Collecte: Heart, Administratif: FileText, Déménagement: Truck };
export function Solidarity() {
  const [k, setK] = useState("Tout");
  const list = SOLIDARITY.filter((s) => k === "Tout" || s.kind === k);
  return (
    <>
      <PageTop crumbs={[["Solidarité"]]} title="Solidarity" subtitle="Partager, donner et s'entraider." action={<button className="btn-primary"><Plus className="h-4 w-4" />Proposer ou demander</button>}>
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
                <div className="mt-auto pt-5"><button className="btn-ghost btn-sm w-full">{s.kind === "Collecte" ? "Participer" : s.kind === "Don" ? "Je suis intéressé" : "Proposer mon aide"}</button></div>
              </motion.div>
            );
          })}
        </motion.div>
        <div className="mt-12 grid gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-4">{["Dons d'objets et de matériel", "Services gratuits", "Aide au déménagement", "Accompagnement administratif"].map((t) => <div key={t} className="bg-white p-5 text-[14px] font-medium">{t}</div>)}</div>
      </div>
    </>
  );
}

/* ───────────── ÉGLISES ───────────── */
export function Churches() {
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
          <h2 className="mb-4 border-b border-ligne pb-3 text-[20px] font-semibold">Événements à venir</h2>
          <div className="grid gap-3 sm:grid-cols-2">{EVENTS.map((e) => <div key={e.id} className="flex gap-4 border border-ligne p-4"><div className="grid h-14 w-14 shrink-0 place-items-center border border-ligne text-center leading-none"><div><div className="text-[18px] font-semibold">{e.date.split(" ")[1]}</div><div className="text-[10px] uppercase text-bordeaux">{e.date.split(" ")[2]}</div></div></div><div className="min-w-0 flex-1"><div className="font-medium">{e.title}</div><div className="text-[13px] text-nuit-400">{e.time} · {e.place}</div><div className="text-[12px] text-nuit-300">{e.going} participants · {e.by}</div></div><button className="btn-ghost btn-sm self-center">Participer</button></div>)}</div>
        </section>
      </div>
    </>
  );
}

export function ChurchPage() {
  const { id } = useParams();
  const c = CHURCHES.find((x) => x.id === id) ?? CHURCHES[0];
  return (
    <>
      <div className="relative h-56 overflow-hidden bg-nuit sm:h-72"><img src={c.photo} alt="" className="img-cover opacity-80" /><div className="absolute inset-0 bg-gradient-to-t from-nuit-950/85 to-transparent" />
        <div className="wrap absolute inset-x-0 bottom-0 pb-7 text-white"><Link to="/eglises" className="mb-3 inline-flex items-center gap-1 text-[13px] text-white/70 hover:text-white"><ArrowLeft className="h-4 w-4" />Églises et communautés</Link><h1 className="flex items-center gap-2 text-[30px] font-semibold">{c.name} {c.verified && <Verified className="!h-6 !w-6" />}</h1><div className="text-white/75">{c.type} · {c.city} · {c.members} membres</div></div>
      </div>
      <div className="wrap grid gap-10 py-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="text-[18px] font-semibold">Présentation</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-nuit-500">Communauté locale ouverte à tous. Cultes, groupes de jeunes, chorale, aide alimentaire et accompagnement des familles.</p>
          <h2 className="mt-8 text-[18px] font-semibold">Besoins publiés</h2>
          <div className="mt-3 divide-y divide-ligne border-y border-ligne">{[c.need, "Recherche un traiteur pour le repas de fin d'année", "Recherche un graphiste pour l'affiche de Pâques"].map((n) => <div key={n} className="flex items-center justify-between gap-4 py-4"><span className="text-[14px]">{n}</span><button className="btn-primary btn-sm">Proposer mes services</button></div>)}</div>
          <h2 className="mt-8 text-[18px] font-semibold">Activités</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">{["Culte du dimanche · 10 h", "Groupe de jeunes · vendredi", "Aide alimentaire · mercredi"].map((a) => <div key={a} className="border border-ligne p-4 text-[14px]">{a}</div>)}</div>
        </div>
        <aside className="space-y-6">
          <div className="card p-5"><div className="font-semibold">Contact</div><div className="mt-2 space-y-1 text-[14px] text-nuit-500"><div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-nuit-300" />{c.city}</div><div className="flex items-center gap-2"><Clock className="h-4 w-4 text-nuit-300" />Accueil du mardi au samedi</div></div><Link to="/messages" className="btn-primary mt-4 w-full"><MessageSquare className="h-4 w-4" />Écrire à l'église</Link></div>
          <div><div className="mb-2 font-semibold">Prochains événements</div>{EVENTS.slice(0, 3).map((e) => <div key={e.id} className="border-b border-ligne py-2.5"><div className="text-[14px] font-medium">{e.title}</div><div className="text-[12px] text-nuit-300">{e.date} · {e.time}</div></div>)}</div>
        </aside>
      </div>
    </>
  );
}

/* ───────────── MESSAGERIE ───────────── */
export function Messages() {
  const [sel, setSel] = useState(CONVERSATIONS[0]);
  const [msgs, setMsgs] = useState([
    { me: false, t: "Bonjour Nathan, merci pour votre demande. Pouvez-vous me préciser le nombre de pages ?" },
    { me: true, t: "Bonjour Ben ! Environ 5 pages : accueil, services, réalisations, à propos, contact." },
    { me: false, t: "Parfait. Je vous envoie le devis ce soir." },
  ]);
  const [v, setV] = useState("");
  return (
    <div className="wrap py-6">
      <div className="grid h-[calc(100dvh-190px)] min-h-[520px] overflow-hidden rounded border border-ligne md:grid-cols-[320px_1fr]">
        <div className="hidden flex-col border-r border-ligne md:flex">
          <div className="border-b border-ligne p-4"><div className="text-[18px] font-semibold">Messages</div><div className="mt-3 flex items-center gap-2 border border-ligne px-3"><Search className="h-4 w-4 text-nuit-300" /><input placeholder="Rechercher" className="w-full py-2 text-[13px] outline-none" /></div></div>
          <div className="flex-1 overflow-y-auto">
            {CONVERSATIONS.map((c) => (
              <button key={c.id} onClick={() => setSel(c)} className={`relative flex w-full items-center gap-3 px-4 py-3.5 text-left ${sel.id === c.id ? "bg-nuit-50" : "hover:bg-nuit-50/50"}`}>
                {sel.id === c.id && <motion.span layoutId="conv" className="absolute inset-y-0 left-0 w-[3px] bg-bordeaux" />}
                <Avatar src={c.photo} name={c.name} size={44} />
                <div className="min-w-0 flex-1"><div className="flex justify-between"><span className="text-[14px] font-medium">{c.name}</span><span className="text-[11px] text-nuit-300">{c.time}</span></div>{c.context && <div className="truncate text-[11px] font-medium text-ciel-700">{c.context}</div>}<div className="truncate text-[13px] text-nuit-400">{c.last}</div></div>
                {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bordeaux px-1 text-[10px] font-semibold text-white">{c.unread}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-3 border-b border-ligne px-5 py-3"><Avatar src={sel.photo} name={sel.name} size={40} /><div className="flex-1"><div className="font-medium">{sel.name}</div><div className="text-[12px] text-nuit-300">{sel.context ? `À propos de : ${sel.context}` : "Conversation privée"}</div></div><button className="flex items-center gap-1 text-[12px] text-nuit-300 hover:text-bordeaux"><ShieldAlert className="h-4 w-4" />Bloquer · Signaler</button></div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-nuit-50/40 p-5">
            <div className="mx-auto w-fit bg-white px-3 py-1 text-[11px] text-nuit-300">Aujourd'hui</div>
            {msgs.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.me ? "justify-end" : ""}`}>
                <div className={`max-w-[75%] px-4 py-2.5 text-[14px] ${m.me ? "bg-nuit text-white" : "border border-ligne bg-white"}`}>{m.t}</div>
              </motion.div>
            ))}
            <div className="flex"><div className="flex max-w-[75%] items-center gap-3 border border-ligne bg-white px-4 py-3 text-[13px]"><FileText className="h-5 w-5 text-bordeaux" />Devis-site-vitrine.pdf<span className="text-nuit-300">· 124 Ko</span></div></div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (v.trim()) { setMsgs((m) => [...m, { me: true, t: v }]); setV(""); } }} className="flex items-center gap-2 border-t border-ligne p-3">
            <button type="button" className="grid h-10 w-10 place-items-center text-nuit-400 hover:text-nuit" aria-label="Photo"><ImageIcon className="h-5 w-5" /></button>
            <button type="button" className="grid h-10 w-10 place-items-center text-nuit-400 hover:text-nuit" aria-label="Document"><Paperclip className="h-5 w-5" /></button>
            <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Écrire un message…" className="input !py-2.5" />
            <button className="btn-primary !px-4" aria-label="Envoyer"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ───────────── FAVORIS ───────────── */
export function Favorites() {
  return (
    <>
      <PageTop crumbs={[["Favoris"]]} title="Mes favoris" subtitle="Annonces, professionnels et églises enregistrés." />
      <div className="wrap py-8">
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">{LISTINGS.slice(0, 4).map((l) => <ListingCard key={l.id} l={l} />)}</div>
        <h2 className="mb-4 mt-12 border-b border-ligne pb-3 text-[18px] font-semibold">Professionnels suivis</h2>
        <div className="grid gap-3 sm:grid-cols-3">{PROS.slice(0, 3).map((p) => <Link key={p.id} to={`/professionnels/${p.id}`} className="card card-hover flex items-center gap-3 p-4"><Avatar src={p.photo} name={p.name} size={44} /><div><div className="font-medium">{p.name}</div><Stars value={p.rating} /></div></Link>)}</div>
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
