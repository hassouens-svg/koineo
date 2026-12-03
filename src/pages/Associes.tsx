/* « Qui veut être mon associé ? » — mise en relation entre porteurs de projet et membres prêts à s'associer.
   Principe : on ne voit les détails sensibles d'un projet et on ne peut discuter qu'après un intérêt réciproque. */
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, Coffee, Compass, FileSignature, Handshake, Heart, Lock, MapPin, MessageCircle, Plus, Scale, Share2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Avatar, Reveal, Verified, rise, stagger } from "../components/ui";
import { ASSET_SKILLS, COMMITMENTS, MENTORS, PROJECTS, STAGES, TALENTS, compat, type Project } from "../data/associes";
import { FormDrawer, toast, useDrawer, useGate, useSet } from "../lib/demo";
import { Drawer } from "../components/ui";

const first = (n: string) => n.split(" ")[0];
const share = () => { try { navigator.clipboard?.writeText(location.href); } catch { /* ignore */ } toast("Lien copié"); };

/** Anneau de compatibilité */
export function Score({ value, size = 52, light = false }: { value: number; size?: number; light?: boolean }) {
  const r = size / 2 - 4, c = 2 * Math.PI * r;
  const col = value >= 75 ? "#4E95CF" : value >= 55 ? "#C7A66A" : "#9AA6B8";
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} title="Compatibilité avec votre profil">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={light ? "rgba(255,255,255,.18)" : "#E8ECF2"} strokeWidth={3.5} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} />
      </svg>
      <span className={`absolute text-[13px] font-semibold ${light ? "text-white" : "text-nuit"}`} style={{ fontSize: size * 0.25 }}>{value}<span className="text-[0.6em]">%</span></span>
    </div>
  );
}

/** État de la mise en relation pour un projet + action « Je suis intéressé·e ». */
function useInterest() {
  const sent = useSet("assoc-interest");
  const match = useSet("assoc-match");
  const gate = useGate();
  const drawer = useDrawer<Project>();
  const state = (id: string) => (match.has(id) ? "match" : sent.has(id) ? "sent" : "none");
  const ask = (p: Project) => gate(() => drawer.show(p));
  const form = (
    <FormDrawer
      open={!!drawer.open} onClose={drawer.close} title={drawer.open ? `Écrire à ${first(drawer.open.founder.name)}` : ""}
      intro={drawer.open && <>Votre message est envoyé à <b>{drawer.open.founder.name}</b>. Si l'intérêt est réciproque, les détails confidentiels du projet s'ouvrent et une conversation démarre.</>}
      fields={[
        { name: "msg", label: "Votre message", type: "textarea", required: true, value: drawer.open ? `Bonjour ${first(drawer.open.founder.name)}, votre projet ${drawer.open.name} me parle. Je pense pouvoir vous aider sur ${drawer.open.wants.slice(0, 2).join(" et ").toLowerCase()}. Seriez-vous d'accord pour un premier échange ?` : "" },
        { name: "dispo", label: "Ma disponibilité", type: "select", options: [...COMMITMENTS] },
        { name: "cv", label: "Lien vers un profil ou un CV (facultatif)", placeholder: "https://…" },
      ]}
      submit="Envoyer ma demande" done="Demande envoyée"
      onDone={() => {
        const p = drawer.open!;
        sent.add(p.id);
        setTimeout(() => { match.add(p.id); toast(`${first(p.founder.name)} a accepté : la conversation est ouverte`); }, 2600);
      }}
    />
  );
  return { state, ask, form };
}

function InterestButton({ p, state, ask, full = false }: { p: Project; state: string; ask: (p: Project) => void; full?: boolean }) {
  const cls = full ? "w-full" : "";
  if (state === "match") return <Link to="/messages" className={`btn-primary btn-sm ${cls}`}><MessageCircle className="h-4 w-4" />Ouvrir la conversation</Link>;
  if (state === "sent") return <span className={`btn-soft btn-sm cursor-default ${cls}`}><Clock className="h-4 w-4" />En attente de {first(p.founder.name)}</span>;
  return <button onClick={() => ask(p)} className={`btn-primary btn-sm ${cls}`}><Handshake className="h-4 w-4" />Je suis intéressé·e</button>;
}

export function ProjectCard({ p, mine, state, ask }: { p: Project; mine: string[]; state: string; ask: (p: Project) => void }) {
  const c = compat(p, mine);
  return (
    <motion.article variants={rise} className="group flex flex-col border border-ligne bg-white transition hover:shadow-lift">
      <Link to={`/associes/${p.id}`} data-cursor="Voir" className="relative block aspect-[16/9] overflow-hidden bg-nuit-50">
        <img src={p.photo} alt="" loading="lazy" className="img-cover transition-transform duration-[1.1s] group-hover:scale-105" />
        <span className="tag absolute left-0 top-3 bg-white text-nuit">{p.stage}</span>
        {state === "match" && <span className="tag absolute right-0 top-3 bg-ciel text-white"><Check className="h-3 w-3" />Mise en relation</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[12px] text-nuit-300">{p.sector} · {p.city}{p.remote ? " · à distance possible" : ""}</div>
            <Link to={`/associes/${p.id}`} className="mt-0.5 block text-[18px] font-semibold leading-tight hover:text-ciel-600">{p.name}</Link>
          </div>
          <Score value={c.score} size={48} />
        </div>
        <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-nuit-500">{p.pitch}</p>
        <div className="mt-4 border-l-2 border-bordeaux pl-3">
          <div className="text-[11px] font-semibold uppercase tracking-[.08em] text-bordeaux">Cherche</div>
          <div className="text-[14px] font-medium">{p.seeking}</div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">{p.wants.map((w) => <span key={w} className={`tag normal-case tracking-normal ${c.hits.includes(w) ? "bg-ciel-50 text-ciel-700" : "bg-nuit-50 text-nuit-500"}`}>{c.hits.includes(w) && <Check className="h-3 w-3" />}{w}</span>)}</div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-nuit-400"><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.commitment}</span><span className="flex items-center gap-1"><Scale className="h-3.5 w-3.5" />{p.deal}</span></div>
        <div className="min-h-5 flex-1" /><div className="flex items-center gap-3 border-t border-ligne pt-4">
          <Avatar src={p.founder.photo} name={p.founder.name} size={34} />
          <div className="min-w-0 flex-1 text-[13px]"><div className="flex items-center gap-1 font-medium">{p.founder.name}{p.founder.verified && <Verified className="!h-3.5 !w-3.5" />}</div><div className="truncate text-[12px] text-nuit-300">{p.interested + (state !== "none" ? 1 : 0)} intéressé·e·s · {p.posted}</div></div>
          <InterestButton p={p} state={state} ask={ask} />
        </div>
      </div>
    </motion.article>
  );
}

const STEPS = [
  { icon: Compass, t: "Décrivez", d: "Votre projet et le profil qui vous manque, ou ce que vous pouvez apporter à un projet." },
  { icon: Sparkles, t: "Comparez", d: "Un score de compatibilité met en avant les compétences complémentaires, la disponibilité et la distance." },
  { icon: Handshake, t: "Intérêt mutuel", d: "Les chiffres et les besoins du projet ne s'ouvrent qu'après accord des deux côtés. La conversation démarre alors." },
  { icon: Coffee, t: "Se tester", d: "Un café, puis une mission test de 30 jours avant de signer un pacte d'associés avec l'aide d'un mentor." },
];

const GUIDES = [
  { id: "pacte", icon: FileSignature, t: "Le pacte d'associés en 7 points", d: "Ce qu'il faut écrire avant de commencer.", body: ["Qui décide de quoi : les décisions courantes et les décisions importantes.", "La répartition des parts et ce qui la justifie (argent, temps, savoir-faire).", "L'acquisition progressive des parts (vesting) sur 3 ou 4 ans.", "Ce qui se passe si l'un part : rachat des parts, prix, délai.", "La clause de non-concurrence, limitée et raisonnable.", "La façon de régler un désaccord : médiation avant tout recours.", "Les valeurs communes, écrites noir sur blanc."] },
  { id: "parts", icon: Scale, t: "Répartir les parts sans se fâcher", d: "Méthode simple et exemples chiffrés.", body: ["Listez ce que chacun apporte : argent, temps, réseau, idée, savoir-faire.", "Donnez une valeur au temps passé sur les 24 prochains mois, pas aux années passées.", "Prévoyez une part réservée aux futurs associés ou salariés clés.", "Faites relire la répartition par un tiers de confiance."] },
  { id: "discerner", icon: Heart, t: "Discerner ensemble", d: "Vision, valeurs et confiance avant la signature.", body: ["Partagez votre histoire et ce qui vous pousse à entreprendre.", "Parlez argent tôt et franchement : salaire, apport, risques acceptés.", "Prenez le temps de prier ou de réfléchir chacun de votre côté, puis ensemble.", "Rencontrez les proches de votre futur associé : l'entreprise touchera aussi les familles."] },
  { id: "test", icon: Coffee, t: "La mission test de 30 jours", d: "Travailler ensemble avant de s'engager.", body: ["Choisissez un objectif concret et mesurable (une vente, un prototype, un dossier).", "Fixez un point chaque semaine.", "À la fin, chacun dit librement s'il veut continuer.", "Si oui, passez au pacte d'associés avec un mentor ou un juriste."] },
];

export default function Associes() {
  const [tab, setTab] = useState<"projets" | "profils" | "relations">("projets");
  const [stage, setStage] = useState("Tous");
  const [sort, setSort] = useState<"compat" | "recent">("compat");
  const mySkills = useSet("assoc-skills");
  const { state, ask, form } = useInterest();
  const gate = useGate();
  const nav = useNavigate();
  const pub = useDrawer<boolean>();
  const prof = useDrawer<boolean>();
  const pitch = useDrawer<string>();
  const guide = useDrawer<string>();
  const recv = useSet("assoc-received");
  const sent = useSet("assoc-interest");
  const match = useSet("assoc-match");

  const list = useMemo(() => {
    const r = PROJECTS.filter((p) => stage === "Tous" || p.stage === stage);
    return sort === "compat" ? [...r].sort((a, b) => compat(b, mySkills.list).score - compat(a, mySkills.list).score) : r;
  }, [stage, sort, mySkills.list]);

  const g = GUIDES.find((x) => x.id === guide.open);
  const received = [
    { id: "r1", t: TALENTS[0], msg: "Votre accompagnement marketing m'intéresse pour un projet d'application d'entraide entre voisins. On en parle ?" },
    { id: "r2", t: TALENTS[2], msg: "Je cherche un associé pour une agence immobilière éthique à Dijon. Votre profil commercial colle bien." },
  ];

  return (
    <>
      {/* En-tête */}
      <section className="relative overflow-hidden bg-nuit text-white">
        <img src="/img/pj-deal.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-nuit via-nuit/90 to-nuit/40" />
        <div className="wrap relative grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <nav className="mb-4 flex items-center gap-1.5 text-[12px] text-white/50"><Link to="/" className="hover:text-white">Accueil</Link> / <Link to="/business" className="hover:text-white">Business Network</Link> / <span className="text-white/80">Associés</span></nav>
            <div className="eyebrow !text-or">Pour les entrepreneurs</div>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-.02em] sm:text-[52px]">Qui veut être<br />mon associé ?</h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/75">Vous avez un projet mais il vous manque quelqu'un : un développeur, une commerciale, un gestionnaire, un apport. Ou vous avez des compétences et vous cherchez un projet qui a du sens. KOINÉO vous présente, seulement quand l'intérêt est réciproque.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => gate(() => pub.show(true))} className="btn-accent"><Plus className="h-4 w-4" />Publier mon projet</button>
              <button onClick={() => gate(() => prof.show(true))} className="btn border border-white/30 text-white hover:bg-white/10">Je veux m'associer</button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-px bg-white/10">
            {[[PROJECTS.length, "projets ouverts"], [TALENTS.length + 41, "membres prêts à s'associer"], [23, "mises en relation ce mois-ci"]].map(([n, l]) => (
              <div key={l} className="bg-nuit/80 p-4 sm:p-6"><div className="text-[28px] font-semibold sm:text-[38px]">{n}</div><div className="mt-1 text-[12px] leading-snug text-white/60 sm:text-[13px]">{l}</div></div>
            ))}
            <div className="col-span-3 flex items-center gap-3 bg-nuit/80 p-4 sm:p-5">
              <div className="flex -space-x-2">{PROJECTS.slice(0, 5).map((p) => <Avatar key={p.id} src={p.founder.photo} name={p.founder.name} size={34} ring />)}</div>
              <div className="text-[13px] text-white/70">Prisca, Samuel, Priscille et les autres cherchent la bonne personne.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="wrap py-12">
        <div className="grid gap-px border border-ligne bg-ligne sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.06} className="bg-white p-6">
              <div className="flex items-center gap-3"><span className="text-[12px] font-semibold text-or">0{i + 1}</span><s.icon className="h-5 w-5 text-ciel" strokeWidth={1.6} /></div>
              <div className="mt-3 text-[16px] font-semibold">{s.t}</div>
              <p className="mt-1.5 text-[14px] leading-relaxed text-nuit-400">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Onglets */}
      <section className="wrap pb-16">
        <div className="flex gap-6 overflow-x-auto border-b border-ligne">
          {([["projets", `Projets (${PROJECTS.length})`], ["profils", `Profils prêts à s'associer (${TALENTS.length})`], ["relations", `Mes mises en relation${sent.list.length + match.list.length ? ` (${new Set([...sent.list, ...match.list]).size})` : ""}`]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`relative whitespace-nowrap pb-3 text-[14px] font-medium ${tab === k ? "text-nuit" : "text-nuit-300 hover:text-nuit"}`}>{l}{tab === k && <motion.span layoutId="assoc-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-nuit" />}</button>
          ))}
        </div>

        {tab === "projets" && (
          <div className="grid grid-cols-1 gap-8 pt-6 lg:grid-cols-[300px_1fr] [&>*]:min-w-0">
            <aside className="space-y-5">
              <div className="border border-ligne p-5">
                <div className="flex items-center justify-between"><div className="font-semibold">Mon profil associé</div><Sparkles className="h-4 w-4 text-ciel" /></div>
                <p className="mt-1 text-[13px] text-nuit-400">Ce que je peux apporter. Le score de compatibilité se met à jour.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {ASSET_SKILLS.map((s) => <button key={s} onClick={() => mySkills.toggle(s)} className={`chip !px-2.5 !py-1 !text-[12px] ${mySkills.has(s) ? "chip-on" : "chip-off"}`}>{s}</button>)}
                </div>
                <div className="mt-4 text-[12px] text-nuit-300">Temps partiel · Dijon · à distance possible</div>
              </div>
              <div>
                <div className="label">Avancement</div>
                <div className="flex flex-wrap gap-1.5">{["Tous", ...STAGES].map((s) => <button key={s} onClick={() => setStage(s)} className={`chip !text-[12px] ${stage === s ? "chip-on" : "chip-off"}`}>{s}</button>)}</div>
              </div>
              <div>
                <div className="label">Trier par</div>
                <div className="flex border border-ligne">{([["compat", "Compatibilité"], ["recent", "Plus récents"]] as const).map(([k, l]) => <button key={k} onClick={() => setSort(k)} className={`flex-1 py-2 text-[13px] font-medium ${sort === k ? "bg-nuit text-white" : "text-nuit-400"}`}>{l}</button>)}</div>
              </div>
              <div className="flex gap-3 border border-ligne bg-nuit-50/60 p-4 text-[13px] leading-relaxed text-nuit-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ciel" />Les chiffres et les besoins de financement restent confidentiels jusqu'à l'accord des deux côtés. Aucun versement d'argent avant la signature d'un pacte.</div>
            </aside>
            <motion.div key={stage + sort} variants={stagger} initial="hidden" animate="show" className="grid content-start gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {list.map((p) => <ProjectCard key={p.id} p={p} mine={mySkills.list} state={state(p.id)} ask={ask} />)}
            </motion.div>
          </div>
        )}

        {tab === "profils" && (
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-5 pt-6 sm:grid-cols-2 xl:grid-cols-3">
            {TALENTS.map((t) => (
              <motion.article variants={rise} key={t.id} className="flex flex-col border border-ligne bg-white p-5 transition hover:shadow-lift">
                <div className="flex items-center gap-4">
                  <Avatar src={t.photo} name={t.name} size={60} />
                  <div className="min-w-0"><div className="flex items-center gap-1.5 text-[16px] font-semibold">{t.name}{t.verified && <Verified />}</div><div className="text-[13px] text-nuit-400">{t.headline}</div><div className="mt-0.5 flex items-center gap-1 text-[12px] text-nuit-300"><MapPin className="h-3 w-3" />{t.city}{t.remote ? " · à distance" : ""}</div></div>
                </div>
                <p className="mt-4 text-[14px] leading-relaxed text-nuit-500">« {t.looking} »</p>
                <div className="mt-3 text-[13px] text-nuit-400"><b className="font-medium text-nuit">Apporte :</b> {t.brings}</div>
                <div className="mt-3 flex flex-wrap gap-1.5">{t.skills.map((s) => <span key={s} className="tag bg-nuit-50 normal-case tracking-normal text-nuit-500">{s}</span>)}</div>
                <div className="min-h-5 flex-1" /><div className="flex items-center justify-between gap-3 border-t border-ligne pt-4">
                  <span className="flex items-center gap-1 text-[12px] text-nuit-300"><Clock className="h-3.5 w-3.5" />{t.commitment}</span>
                  <button onClick={() => gate(() => pitch.show(t.name))} className="btn-ghost btn-sm">Proposer mon projet</button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}

        {tab === "relations" && (
          <div className="grid grid-cols-1 gap-8 pt-6 lg:grid-cols-2 [&>*]:min-w-0">
            <div>
              <h3 className="text-[16px] font-semibold">Mes demandes</h3>
              <div className="mt-3 divide-y divide-ligne border border-ligne">
                {PROJECTS.filter((p) => state(p.id) !== "none").map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center gap-3 p-4">
                    <img src={p.photo} alt="" className="h-12 w-16 object-cover" />
                    <div className="min-w-0 flex-1"><Link to={`/associes/${p.id}`} className="font-medium hover:text-ciel-600">{p.name}</Link><div className="text-[12px] text-nuit-300">{p.founder.name} · {state(p.id) === "match" ? "Intérêt réciproque" : "En attente de réponse"}</div></div>
                    <InterestButton p={p} state={state(p.id)} ask={ask} />
                  </div>
                ))}
                {!PROJECTS.some((p) => state(p.id) !== "none") && <div className="p-6 text-[14px] text-nuit-400">Aucune demande pour l'instant. <button onClick={() => setTab("projets")} className="font-medium text-ciel-600">Parcourir les projets</button></div>}
              </div>
            </div>
            <div>
              <h3 className="text-[16px] font-semibold">Demandes reçues</h3>
              <div className="mt-3 divide-y divide-ligne border border-ligne">
                {received.map((r) => {
                  const st = recv.list.find((x) => x.startsWith(r.id + ":"))?.split(":")[1];
                  return (
                    <div key={r.id} className="p-4">
                      <div className="flex items-center gap-3"><Avatar src={r.t.photo} name={r.t.name} size={40} /><div className="min-w-0 flex-1"><div className="font-medium">{r.t.name}</div><div className="text-[12px] text-nuit-300">{r.t.headline}</div></div></div>
                      <p className="mt-3 text-[14px] leading-relaxed text-nuit-500">{r.msg}</p>
                      <div className="mt-3 flex gap-2">
                        {st === "ok" ? <button onClick={() => nav("/messages")} className="btn-primary btn-sm"><MessageCircle className="h-4 w-4" />Ouvrir la conversation</button>
                          : st === "no" ? <span className="text-[13px] text-nuit-300">Demande déclinée avec un message bienveillant.</span>
                            : <><button onClick={() => { recv.add(r.id + ":ok"); toast(`Mise en relation avec ${first(r.t.name)}`); }} className="btn-primary btn-sm"><Check className="h-4 w-4" />Accepter</button><button onClick={() => { recv.add(r.id + ":no"); toast("Demande déclinée", "info"); }} className="btn-ghost btn-sm">Décliner</button></>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Bien s'associer */}
      <section className="border-t border-ligne bg-nuit-50/60">
        <div className="wrap grid grid-cols-1 gap-10 py-14 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
          <div>
            <div className="eyebrow">Ressources</div>
            <h2 className="mt-2 text-[26px] font-semibold tracking-[-.01em] sm:text-[32px]">Bien s'associer</h2>
            <p className="mt-2 max-w-xl text-[15px] text-nuit-400">La plupart des associations échouent sur des non-dits. Ces fiches vous aident à poser les bonnes questions avant de signer.</p>
            <div className="mt-6 grid gap-px border border-ligne bg-ligne sm:grid-cols-2">
              {GUIDES.map((x) => (
                <button key={x.id} onClick={() => guide.show(x.id)} className="group flex gap-4 bg-white p-5 text-left transition hover:bg-ciel-50/50">
                  <x.icon className="mt-0.5 h-5 w-5 shrink-0 text-bordeaux" strokeWidth={1.6} />
                  <div><div className="font-medium group-hover:text-ciel-600">{x.t}</div><div className="mt-1 text-[13px] text-nuit-400">{x.d}</div></div>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 self-center text-nuit-300 transition group-hover:translate-x-1 group-hover:text-ciel" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 font-semibold"><Users className="h-4 w-4 text-ciel" />Des mentors pour vous accompagner</div>
            <div className="mt-4 space-y-px border border-ligne bg-ligne">
              {MENTORS.map((m) => (
                <Link key={m.name} to={`/professionnels/${m.pro}`} className="flex items-center gap-3 bg-white p-4 transition hover:bg-nuit-50">
                  <Avatar src={m.photo} name={m.name} size={44} />
                  <div className="min-w-0 flex-1"><div className="font-medium">{m.name}</div><div className="text-[12px] text-nuit-400">{m.role}</div><div className="text-[12px] text-ciel-700">{m.topic}</div></div>
                </Link>
              ))}
            </div>
            <Link to="/evenements" className="mt-4 flex items-center gap-3 border border-ligne bg-white p-4 transition hover:shadow-soft">
              <Coffee className="h-5 w-5 text-or" /><div className="flex-1 text-[14px]"><div className="font-medium">Café associés, chaque premier mardi</div><div className="text-[12px] text-nuit-400">Dijon · 19 h · pitchs de 2 minutes</div></div><ArrowRight className="h-4 w-4 text-nuit-300" />
            </Link>
          </div>
        </div>
      </section>

      {form}
      <FormDrawer open={!!pub.open} onClose={pub.close} title="Publier mon projet" intro="Les informations marquées « confidentiel » ne seront visibles qu'après un intérêt réciproque."
        fields={[
          { name: "name", label: "Nom du projet", required: true, placeholder: "Ex. Maison Ndiaye" },
          { name: "pitch", label: "Le projet en une phrase", required: true, placeholder: "Ce que vous faites, pour qui" },
          { name: "stage", label: "Avancement", type: "select", options: [...STAGES] },
          { name: "seeking", label: "Le profil que vous cherchez", required: true, placeholder: "Ex. associé·e technique" },
          { name: "wants", label: "Compétences recherchées", type: "select", options: [...ASSET_SKILLS] },
          { name: "commit", label: "Engagement attendu", type: "select", options: [...COMMITMENTS] },
          { name: "deal", label: "Type d'association", type: "select", options: ["Parts du capital", "Associé·e salarié·e avec parts", "Co-gérance", "À discuter"] },
          { name: "private", label: "Chiffres et besoins (confidentiel)", type: "textarea", placeholder: "Chiffre d'affaires, besoin de financement, prochaine étape…" },
        ]}
        submit="Publier le projet" done="Projet envoyé : il sera visible après une vérification rapide" />
      <FormDrawer open={!!prof.open} onClose={prof.close} title="Je veux m'associer" intro="Votre profil apparaît dans « Profils prêts à s'associer ». Vous choisissez qui peut vous écrire."
        fields={[
          { name: "headline", label: "Votre métier ou expertise", required: true, placeholder: "Ex. développeur mobile" },
          { name: "skills", label: "Ce que vous apportez", type: "select", options: [...ASSET_SKILLS] },
          { name: "commit", label: "Disponibilité", type: "select", options: [...COMMITMENTS] },
          { name: "looking", label: "Le projet que vous cherchez", type: "textarea", required: true },
        ]}
        submit="Publier mon profil" done="Profil associé publié" />
      <FormDrawer open={!!pitch.open} onClose={pitch.close} title={`Proposer mon projet à ${first(pitch.open ?? "")}`} intro="Présentez votre projet en quelques lignes. Votre interlocuteur accepte ou décline ; dans les deux cas, vous êtes prévenu."
        fields={[{ name: "project", label: "Votre projet", required: true }, { name: "msg", label: "Pourquoi cette personne ?", type: "textarea", required: true }]}
        submit="Envoyer" done="Proposition envoyée" />
      <Drawer open={!!g} onClose={guide.close} title={g?.t ?? ""}>
        {g && (
          <div>
            <p className="text-[14px] text-nuit-400">{g.d}</p>
            <ol className="mt-5 space-y-3">{g.body.map((b, i) => <li key={i} className="flex gap-3 text-[15px] leading-relaxed"><span className="grid h-6 w-6 shrink-0 place-items-center bg-nuit text-[12px] font-semibold text-white">{i + 1}</span>{b}</li>)}</ol>
            <div className="mt-6 flex items-center gap-3 border border-ligne bg-nuit-50/60 p-4 text-[13px] text-nuit-500"><BookOpen className="h-4 w-4 shrink-0 text-ciel" />Fiche indicative : faites toujours relire vos documents par un professionnel.</div>
          </div>
        )}
      </Drawer>
    </>
  );
}

/* ───────────── FICHE PROJET ───────────── */
export function ProjectPage() {
  const { id } = useParams();
  const p = PROJECTS.find((x) => x.id === id) ?? PROJECTS[0];
  const mySkills = useSet("assoc-skills");
  const { state, ask, form } = useInterest();
  const st = state(p.id);
  const c = compat(p, mySkills.list);
  const report = useDrawer<boolean>();
  const others = PROJECTS.filter((x) => x.id !== p.id).sort((a, b) => compat(b, mySkills.list).score - compat(a, mySkills.list).score).slice(0, 3);
  const steps = ["Intérêt envoyé", "Intérêt réciproque", "Conversation", "Rencontre", "Mission test", "Pacte d'associés"];
  const reached = st === "match" ? 3 : st === "sent" ? 1 : 0;

  return (
    <>
      <section className="relative overflow-hidden bg-nuit text-white">
        <img src={p.photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-nuit via-nuit/80 to-nuit/30" />
        <div className="wrap relative pb-10 pt-8 sm:pt-12">
          <Link to="/associes" className="inline-flex items-center gap-1.5 text-[13px] text-white/70 hover:text-white"><ArrowLeft className="h-4 w-4" />Tous les projets</Link>
          <div className="mt-16 flex flex-wrap items-end justify-between gap-6 sm:mt-24">
            <div className="max-w-3xl">
              <div className="flex flex-wrap gap-2"><span className="tag bg-white text-nuit">{p.stage}</span><span className="tag bg-white/15 text-white">{p.sector}</span><span className="tag bg-white/15 text-white"><MapPin className="h-3 w-3" />{p.city}{p.remote ? " · à distance possible" : ""}</span></div>
              <h1 className="mt-4 text-[34px] font-semibold leading-tight tracking-[-.02em] sm:text-[48px]">{p.name}</h1>
              <p className="mt-2 text-[17px] text-white/80">{p.pitch}</p>
            </div>
            <div className="flex items-center gap-3"><Score value={c.score} size={64} light /><div className="text-[13px] text-white/70">compatibilité<br />avec votre profil</div></div>
          </div>
        </div>
      </section>

      <div className="wrap grid grid-cols-1 gap-10 py-10 lg:grid-cols-[1fr_360px] [&>*]:min-w-0">
        <div className="space-y-10">
          <div className="border-l-2 border-bordeaux bg-bordeaux/[.04] p-5 sm:p-6">
            <div className="text-[12px] font-semibold uppercase tracking-[.08em] text-bordeaux">Profil recherché</div>
            <div className="mt-1 text-[22px] font-semibold">{p.seeking}</div>
            <div className="mt-3 flex flex-wrap gap-1.5">{p.wants.map((w) => <span key={w} className={`tag normal-case tracking-normal ${c.hits.includes(w) ? "bg-ciel text-white" : "bg-white text-nuit-500"}`}>{c.hits.includes(w) && <Check className="h-3 w-3" />}{w}</span>)}</div>
            <div className="mt-4 grid gap-3 text-[14px] sm:grid-cols-2"><div><span className="text-nuit-400">Engagement :</span> <b className="font-medium">{p.commitment}</b></div><div><span className="text-nuit-400">Association :</span> <b className="font-medium">{p.deal}</b></div></div>
          </div>

          <div><h2 className="text-[20px] font-semibold">Le constat</h2><p className="mt-2 text-[16px] leading-relaxed text-nuit-500">{p.problem}</p></div>
          <div className="grid gap-8 sm:grid-cols-2">
            <div><h2 className="text-[20px] font-semibold">Ce qui existe déjà</h2><ul className="mt-3 space-y-2">{p.done.map((d) => <li key={d} className="flex gap-2.5 text-[15px] text-nuit-500"><Check className="mt-1 h-4 w-4 shrink-0 text-ciel" />{d}</li>)}</ul></div>
            <div><h2 className="text-[20px] font-semibold">Ce que {first(p.founder.name)} apporte</h2><ul className="mt-3 space-y-2">{p.brings.map((d) => <li key={d} className="flex gap-2.5 text-[15px] text-nuit-500"><Plus className="mt-1 h-4 w-4 shrink-0 text-or" />{d}</li>)}</ul></div>
          </div>
          <div className="border-y border-ligne py-5 text-[15px]"><span className="text-nuit-400">Valeurs du projet : </span><span className="font-medium">{p.values}</span></div>

          {/* Détails confidentiels */}
          <div className="relative overflow-hidden border border-ligne">
            <div className="flex items-center gap-2 border-b border-ligne px-5 py-3 text-[14px] font-semibold">{st === "match" ? <ShieldCheck className="h-4 w-4 text-ciel" /> : <Lock className="h-4 w-4 text-nuit-300" />}Détails confidentiels</div>
            <div className={`grid gap-6 p-5 sm:grid-cols-3 ${st === "match" ? "" : "pointer-events-none select-none blur-[6px]"}`} aria-hidden={st !== "match"}>
              <div><div className="label">Chiffres clés</div><ul className="space-y-1 text-[14px]">{p.private.figures.map((f) => <li key={f}>{f}</li>)}</ul></div>
              <div><div className="label">Besoin</div><p className="text-[14px] text-nuit-500">{p.private.needs}</p></div>
              <div><div className="label">Prochaine étape proposée</div><p className="text-[14px] text-nuit-500">{p.private.next}</p></div>
            </div>
            <AnimatePresence>
              {st !== "match" && (
                <motion.div exit={{ opacity: 0 }} className="absolute inset-0 top-[45px] grid place-items-center bg-white/40 p-5 text-center">
                  <div><Lock className="mx-auto h-5 w-5 text-nuit" /><div className="mt-2 text-[14px] font-medium">Visible après un intérêt réciproque</div><div className="text-[13px] text-nuit-400">{st === "sent" ? `${first(p.founder.name)} a reçu votre demande.` : "Envoyez une demande pour en savoir plus."}</div></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-ligne p-5">
            <div className="flex items-center gap-3"><Avatar src={p.founder.photo} name={p.founder.name} size={56} /><div><div className="flex items-center gap-1.5 font-semibold">{p.founder.name}{p.founder.verified && <Verified />}</div><div className="text-[13px] text-nuit-400">Fondateur·rice · {p.founder.role}</div><div className="text-[12px] text-nuit-300">Projet lancé en {p.since}</div></div></div>
            <div className="mt-5"><InterestButton p={p} state={st} ask={ask} full /></div>
            <div className="mt-3 text-center text-[12px] text-nuit-300">{p.interested + (st !== "none" ? 1 : 0)} membres intéressés · publié {p.posted}</div>
          </div>
          <div className="border border-ligne p-5">
            <div className="flex items-center gap-3"><Score value={c.score} size={52} /><div className="font-semibold">Pourquoi ce score</div></div>
            <ul className="mt-4 space-y-2">{c.why.map((w) => <li key={w} className="flex gap-2 text-[13px] text-nuit-500"><Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ciel" />{w}</li>)}</ul>
            <Link to="/associes" className="mt-4 inline-block text-[13px] font-medium text-ciel-600">Modifier mon profil associé</Link>
          </div>
          <div className="border border-ligne p-5">
            <div className="font-semibold">Les étapes</div>
            <ol className="mt-4 space-y-0">
              {steps.map((s, i) => (
                <li key={s} className="relative flex items-center gap-3 pb-4 last:pb-0">
                  {i < steps.length - 1 && <span className={`absolute left-[9px] top-5 h-[calc(100%-12px)] w-px ${i < reached ? "bg-ciel" : "bg-ligne"}`} />}
                  <span className={`relative grid h-[19px] w-[19px] place-items-center rounded-full border ${i < reached ? "border-ciel bg-ciel text-white" : "border-nuit-200 bg-white"}`}>{i < reached && <Check className="h-3 w-3" />}</span>
                  <span className={`text-[14px] ${i < reached ? "font-medium" : "text-nuit-400"}`}>{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex gap-2"><button onClick={share} className="btn-ghost btn-sm flex-1"><Share2 className="h-4 w-4" />Partager</button><button onClick={() => report.show(true)} className="btn-ghost btn-sm flex-1">Signaler</button></div>
        </aside>
      </div>

      <section className="wrap pb-16">
        <h2 className="text-[20px] font-semibold">D'autres projets pour vous</h2>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {others.map((x) => <ProjectCard key={x.id} p={x} mine={mySkills.list} state={state(x.id)} ask={ask} />)}
        </motion.div>
      </section>
      {form}
      <FormDrawer open={!!report.open} onClose={report.close} title="Signaler ce projet" fields={[{ name: "why", label: "Motif", type: "select", options: ["Demande d'argent suspecte", "Informations trompeuses", "Contenu inapproprié", "Autre"] }, { name: "msg", label: "Précisions", type: "textarea" }]} submit="Envoyer le signalement" done="Signalement transmis à la modération" />
    </>
  );
}
