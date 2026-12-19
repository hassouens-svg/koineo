/* KOINÉO Tremplin — des membres présentent leur projet, d'autres choisissent de les accompagner,
   puis tout le monde se rencontre, en visio ou en vrai. */
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Building2, CalendarPlus, Check, Clock, Coffee, FileSignature, Heart, Lightbulb, Lock, MapPin, Mic, Network, Plus, Rocket, Scale, Share2, ShieldCheck, SlidersHorizontal, Sparkles, Users, Video, Wallet } from "lucide-react";
import { Avatar, Drawer, Empty, Verified, rise, stagger } from "../components/ui";
import { ASSET_SKILLS, COMMITMENTS, EVENINGS, MEETING_PLACES, MENTORS, PROJECTS, STAGES, SUPPORTS, compat, supportOf, type Project, type SupportKind } from "../data/tremplin";
import { useExamples } from "../lib/site";
import { FormDrawer, toast, useDrawer, useGate, useSet } from "../lib/demo";
import { fmtDate, icsHref, loadPrivate, useTremplin, type Offer } from "../lib/tremplin";

const first = (n: string) => n.split(" ")[0];
const share = () => { try { navigator.clipboard?.writeText(location.href); } catch { /* ignore */ } toast("Lien copié"); };
export const SUPPORT_ICON: Record<SupportKind, typeof Users> = { rejoindre: Users, conseiller: Lightbulb, financer: Wallet, reseau: Network, lieu: Building2 };

/** Anneau de compatibilité */
export function Score({ value, size = 52, light = false }: { value: number; size?: number; light?: boolean }) {
  const r = size / 2 - 4, c = 2 * Math.PI * r;
  const col = value >= 75 ? "#4E95CF" : value >= 55 ? "#C7A66A" : "#9AA6B8";
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} title="Correspondance avec ce que vous pouvez apporter">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={light ? "rgba(255,255,255,.18)" : "#E8ECF2"} strokeWidth={3.5} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} />
      </svg>
      <span className={`absolute font-semibold ${light ? "text-white" : "text-nuit"}`} style={{ fontSize: size * 0.25 }}>{value}<span className="text-[0.6em]">%</span></span>
    </div>
  );
}

function Supports({ p, small = false }: { p: Project; small?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {(p.supports ?? []).map((k) => { const I = SUPPORT_ICON[k]; return <span key={k} className={`tag normal-case tracking-normal bg-or/15 text-nuit ${small ? "!text-[11px]" : ""}`}><I className="h-3 w-3 text-bordeaux" />{supportOf(k).short}</span>; })}
    </div>
  );
}

/* ───────────── Proposer son accompagnement ───────────── */
function OfferDrawer({ p, onClose }: { p: Project | null; onClose: () => void }) {
  const t = useTremplin();
  const [kind, setKind] = useState<SupportKind>("rejoindre");
  const [msg, setMsg] = useState("");
  const [avail, setAvail] = useState<string>(COMMITMENTS[0]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!p) return;
    const k = p.supports?.[0] ?? "rejoindre";
    setKind(k);
    setMsg(`Bonjour ${first(p.founder.name)}, votre projet ${p.name} me parle. `);
  }, [p]);
  if (!p) return <Drawer open={false} onClose={onClose} title=""><span /></Drawer>;
  return (
    <Drawer open={!!p} onClose={onClose} title={`Accompagner ${p.name}`}>
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); const ok = await t.offer(p, kind, msg, avail); setBusy(false); if (ok) onClose(); }} className="space-y-5">
        <p className="text-[14px] leading-relaxed text-nuit-400">{first(p.founder.name)} reçoit votre proposition et l'accepte ou la décline. Si c'est oui, vous fixez ensemble une première rencontre.</p>
        <div>
          <div className="label">Comment voulez-vous aider ?</div>
          <div className="grid gap-2">
            {SUPPORTS.map((s) => {
              const I = SUPPORT_ICON[s.k]; const wanted = p.supports?.includes(s.k);
              return (
                <button type="button" key={s.k} onClick={() => setKind(s.k)} className={`flex items-start gap-3 border p-3 text-left transition ${kind === s.k ? "border-nuit bg-nuit-50" : "border-ligne hover:border-nuit-200"}`}>
                  <I className={`mt-0.5 h-5 w-5 shrink-0 ${kind === s.k ? "text-bordeaux" : "text-nuit-300"}`} strokeWidth={1.6} />
                  <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2 text-[14px] font-medium">{s.l}{wanted && <span className="tag !px-1.5 !py-0 bg-or/20 normal-case tracking-normal !text-[11px]">recherché</span>}</span><span className="block text-[13px] text-nuit-400">{s.d}</span></span>
                  {kind === s.k && <Check className="h-4 w-4 text-nuit" />}
                </button>
              );
            })}
          </div>
        </div>
        <div><label className="label">Votre message</label><textarea required minLength={10} rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} className="input" placeholder="Ce que vous proposez concrètement, et pourquoi ce projet vous parle." /></div>
        <div><label className="label">Votre disponibilité</label><select value={avail} onChange={(e) => setAvail(e.target.value)} className="input">{[...COMMITMENTS, "Quelques heures par mois", "Ponctuellement"].map((c) => <option key={c}>{c}</option>)}</select></div>
        {kind === "financer" && <div className="flex gap-3 border border-ligne bg-nuit-50/60 p-3 text-[13px] text-nuit-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ciel" />Aucun versement ne passe par KOINÉO. Tout soutien financier se fait par écrit, après rencontre, idéalement avec un mentor.</div>}
        <button disabled={busy} className="btn-primary w-full">{busy ? "Envoi…" : "Envoyer ma proposition"}</button>
      </form>
    </Drawer>
  );
}

/* ───────────── Planifier une rencontre ───────────── */
function MeetingDrawer({ o, onClose }: { o: Offer | null; onClose: () => void }) {
  const t = useTremplin();
  const [mode, setMode] = useState<"visio" | "presentiel">("visio");
  const [at, setAt] = useState("");
  const [dur, setDur] = useState(45);
  const [place, setPlace] = useState(MEETING_PLACES[0]);
  const [note, setNote] = useState("");
  const min = new Date(Date.now() + 36e5).toISOString().slice(0, 16);
  useEffect(() => { if (o) { const d = new Date(); d.setDate(d.getDate() + 3); d.setHours(19, 0, 0, 0); setAt(new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16)); setNote(""); } }, [o]);
  return (
    <Drawer open={!!o} onClose={onClose} title={o ? `Rencontrer ${first(o.other.name)}` : ""}>
      {o && (
        <form onSubmit={async (e) => { e.preventDefault(); await t.propose(o, { mode, startsAt: at, duration: dur, place, note }); onClose(); }} className="space-y-5">
          <div className="grid grid-cols-2 border border-ligne">
            {([["visio", "En visio", Video], ["presentiel", "En présentiel", Coffee]] as const).map(([k, l, I]) => (
              <button type="button" key={k} onClick={() => setMode(k)} className={`flex items-center justify-center gap-2 py-3 text-[14px] font-medium ${mode === k ? "bg-nuit text-white" : "text-nuit-400"}`}><I className="h-4 w-4" />{l}</button>
            ))}
          </div>
          <p className="text-[13px] leading-relaxed text-nuit-400">{mode === "visio" ? "Un lien de visio (Jitsi Meet, sans compte ni installation) est créé automatiquement et partagé avec vous deux." : "Pour une première rencontre, choisissez un lieu public. Les locaux KOINÉO et plusieurs églises partenaires vous accueillent."}</p>
          <div className="grid gap-4 sm:grid-cols-[1fr_130px]">
            <div><label className="label">Date et heure</label><input type="datetime-local" required min={min} value={at} onChange={(e) => setAt(e.target.value)} className="input" /></div>
            <div><label className="label">Durée</label><select value={dur} onChange={(e) => setDur(+e.target.value)} className="input">{[30, 45, 60, 90].map((d) => <option key={d} value={d}>{d} min</option>)}</select></div>
          </div>
          {mode === "presentiel" && (
            <div><label className="label">Lieu</label><input list="tremplin-places" required value={place} onChange={(e) => setPlace(e.target.value)} className="input" /><datalist id="tremplin-places">{MEETING_PLACES.map((x) => <option key={x} value={x} />)}</datalist></div>
          )}
          <div><label className="label">Un mot pour préparer (facultatif)</label><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="input" placeholder="Ce dont vous aimeriez parler" /></div>
          <button className="btn-primary w-full">Proposer cette rencontre</button>
          <p className="text-center text-[12px] text-nuit-300">{first(o.other.name)} confirme ou propose un autre créneau.</p>
        </form>
      )}
    </Drawer>
  );
}

/* ───────────── Carte de suivi d'une proposition ───────────── */
export function FollowCard({ o, onMeet }: { o: Offer; onMeet: (o: Offer) => void }) {
  const t = useTremplin();
  const m = o.meeting && o.meeting.status !== "annulee" ? o.meeting : undefined;
  const past = m && +new Date(m.startsAt) < Date.now();
  const I = SUPPORT_ICON[o.kind];
  const label = o.status === "envoyee" ? (o.mine ? `En attente de ${first(o.other.name)}` : "Nouvelle proposition") : o.status === "acceptee" ? "Acceptée" : o.status === "declinee" ? "Déclinée" : "Retirée";
  return (
    <div className="border border-ligne bg-white">
      <div className="flex items-start gap-3 p-4">
        <Avatar src={o.other.photo} name={o.other.name} size={42} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 text-[14px]"><b className="font-semibold">{o.other.name}</b><span className={`tag !py-0 normal-case tracking-normal !text-[11px] ${o.status === "acceptee" ? "bg-ciel-50 text-ciel-700" : o.status === "envoyee" ? "bg-or/20 text-nuit" : "bg-nuit-50 text-nuit-400"}`}>{label}</span></div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-nuit-400"><I className="h-3.5 w-3.5 text-bordeaux" />{supportOf(o.kind).l} · <Link to={`/tremplin/${o.projectId}`} className="truncate hover:text-ciel-600">{o.projectName}</Link></div>
          <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-nuit-500">{o.message}</p>
        </div>
      </div>

      {o.status === "envoyee" && !o.mine && (
        <div className="flex gap-2 border-t border-ligne p-3"><button onClick={() => t.answer(o, true)} className="btn-primary btn-sm flex-1"><Check className="h-4 w-4" />Accepter</button><button onClick={() => t.answer(o, false)} className="btn-ghost btn-sm flex-1">Décliner</button></div>
      )}
      {o.status === "envoyee" && o.mine && (
        <div className="flex items-center justify-between gap-2 border-t border-ligne px-4 py-3 text-[12px] text-nuit-400"><span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Envoyée, sans réponse pour l'instant</span><button onClick={() => t.withdraw(o)} className="font-medium text-nuit-400 hover:text-bordeaux">Retirer</button></div>
      )}

      {o.status === "acceptee" && !m && (
        <div className="flex flex-wrap items-center gap-3 border-t border-ligne bg-ciel-50/50 p-3"><span className="min-w-0 flex-1 text-[13px]">Prochaine étape : une première rencontre.</span><button onClick={() => onMeet(o)} className="btn-primary btn-sm"><CalendarPlus className="h-4 w-4" />Planifier</button></div>
      )}

      {m && (
        <div className="border-t border-ligne p-4">
          <div className="flex items-start gap-3">
            <span className={`grid h-10 w-10 shrink-0 place-items-center ${m.mode === "visio" ? "bg-ciel text-white" : "bg-or text-nuit"}`}>{m.mode === "visio" ? <Video className="h-5 w-5" /> : <Coffee className="h-5 w-5" />}</span>
            <div className="min-w-0 flex-1 text-[13px]">
              <div className="font-semibold first-letter:uppercase">{fmtDate(m.startsAt)}</div>
              <div className="text-nuit-400">{m.mode === "visio" ? "Visio" : m.place} · {m.duration} min · {m.status === "proposee" ? (m.byMe ? `en attente de ${first(o.other.name)}` : "à confirmer") : m.status === "confirmee" ? "confirmée" : "a eu lieu"}</div>
              {m.note && <div className="mt-1 italic text-nuit-400">« {m.note} »</div>}
            </div>
          </div>
          {m.status === "proposee" && !m.byMe && (
            <div className="mt-3 flex gap-2"><button onClick={() => t.meetingStatus(o, "confirmee")} className="btn-primary btn-sm flex-1"><Check className="h-4 w-4" />Confirmer</button><button onClick={() => onMeet(o)} className="btn-ghost btn-sm flex-1">Autre créneau</button></div>
          )}
          {m.status === "confirmee" && (
            <div className="mt-3 flex flex-wrap gap-2">
              {m.mode === "visio" && m.visioUrl && <a href={m.visioUrl} target="_blank" rel="noreferrer" className="btn-primary btn-sm"><Video className="h-4 w-4" />Rejoindre la visio</a>}
              {m.mode === "presentiel" && <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(m.place ?? "")}`} target="_blank" rel="noreferrer" className="btn-primary btn-sm"><MapPin className="h-4 w-4" />Itinéraire</a>}
              <a href={icsHref(m, `KOINÉO Tremplin · ${o.projectName} avec ${o.other.name}`)} download="rencontre-koineo.ics" className="btn-ghost btn-sm"><CalendarPlus className="h-4 w-4" />Agenda</a>
              <button onClick={() => onMeet(o)} className="btn-ghost btn-sm">Déplacer</button>
            </div>
          )}
          {m.status === "confirmee" && (
            <div className="mt-3 border-t border-dashed border-ligne pt-3">
              <div className="text-[12px] text-nuit-400">{past ? "Comment s'est passée la rencontre ?" : "Après la rencontre, dites-nous la suite :"}</div>
              <div className="mt-2 flex gap-2"><button onClick={() => t.meetingStatus(o, "faite", "continuer")} className="btn-soft btn-sm flex-1"><Heart className="h-4 w-4" />On continue</button><button onClick={() => t.meetingStatus(o, "faite", "en_rester_la")} className="btn-ghost btn-sm flex-1">On en reste là</button></div>
            </div>
          )}
          {m.status === "faite" && (
            <div className="mt-3 text-[13px] text-nuit-500">{m.outcome === "continuer" ? <>Vous continuez ensemble. Prochaine étape conseillée : <b className="font-medium">une mission test de 30 jours</b>, puis un accord écrit avec un mentor.</> : "Merci pour cet échange. D'autres projets attendent peut-être votre aide."}
              {m.outcome === "continuer" && <button onClick={() => onMeet(o)} className="mt-2 block font-medium text-ciel-600">Planifier une nouvelle rencontre</button>}</div>
          )}
        </div>
      )}
    </div>
  );
}

/* ───────────── Carte projet ───────────── */
export function ProjectCard({ p, mine, onHelp }: { p: Project; mine: string[]; onHelp: (p: Project) => void }) {
  const t = useTremplin();
  const c = compat(p, mine);
  const o = t.offerFor(p.id);
  return (
    <motion.article variants={rise} className="group flex flex-col border border-ligne bg-white transition hover:shadow-lift">
      <Link to={`/tremplin/${p.id}`} data-cursor="Voir" className="relative block aspect-[2/1] overflow-hidden bg-nuit-50 sm:aspect-[16/9]">
        <img src={p.photo} alt="" loading="lazy" className="img-cover transition-transform duration-[1.1s] group-hover:scale-105" />
        <span className="tag absolute left-0 top-3 bg-white text-nuit">{p.stage}</span>
        {t.isExample(p) && <span className="tag absolute right-0 top-3 bg-nuit/80 text-white">Exemple</span>}
        {o && <span className="tag absolute bottom-3 left-0 bg-ciel text-white"><Check className="h-3 w-3" />{o.status === "acceptee" ? "Vous accompagnez" : "Proposition envoyée"}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12px] text-nuit-300">{p.sector} · {p.city}{p.remote ? " · à distance" : ""}</div>
            <Link to={`/tremplin/${p.id}`} className="mt-0.5 block text-[17px] font-semibold leading-tight hover:text-ciel-600 sm:text-[18px]">{p.name}</Link>
          </div>
          <Score value={c.score} size={44} />
        </div>
        <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-nuit-500">{p.pitch}</p>
        <div className="mt-3 text-[11px] font-semibold uppercase tracking-[.08em] text-bordeaux">Ce dont le projet a besoin</div>
        <div className="mt-1.5"><Supports p={p} small /></div>
        <div className="min-h-4 flex-1" />
        <div className="mt-4 flex items-center gap-3 border-t border-ligne pt-3.5">
          <Avatar src={p.founder.photo} name={p.founder.name} size={32} />
          <div className="min-w-0 flex-1 text-[13px]"><div className="flex items-center gap-1 truncate font-medium">{p.founder.name}{p.founder.verified && <Verified className="!h-3.5 !w-3.5" />}</div><div className="truncate text-[12px] text-nuit-300">{p.posted}</div></div>
          {o ? <Link to="/tremplin?onglet=suivi" className="btn-soft btn-sm">Suivi</Link> : <button onClick={() => onHelp(p)} className="btn-primary btn-sm"><Plus className="h-4 w-4" />Accompagner</button>}
        </div>
      </div>
    </motion.article>
  );
}

const STEPS = [
  { icon: Rocket, t: "Présentez", d: "Votre projet, ce qui existe déjà et ce qui vous manque. Une relecture rapide, puis il est en ligne." },
  { icon: Users, t: "On vous accompagne", d: "Des membres proposent de rejoindre l'équipe, conseiller, financer, ouvrir leur réseau ou prêter un lieu. Vous choisissez." },
  { icon: Video, t: "Rencontrez-vous", d: "En visio, avec un lien créé pour vous, ou en présentiel dans un lieu public. Le créneau s'ajoute à votre agenda." },
  { icon: Heart, t: "Avancez ensemble", d: "Après la rencontre, chacun dit s'il continue. Mentors et fiches pratiques pour la suite." },
];

const GUIDES = [
  { id: "pitch", icon: Mic, t: "Présenter son projet en 2 minutes", d: "Ce qu'on retient d'une bonne présentation.", body: ["Le constat : qui a le problème, et comment vous le savez.", "Votre réponse, en une phrase simple.", "Ce qui existe déjà : clients, essais, chiffres même petits.", "Ce qui vous manque, précisément : une compétence, un lieu, un montant.", "Ce que vous proposez en retour : parts, salaire, reconnaissance, rien du tout. Dites-le."] },
  { id: "rencontre", icon: Coffee, t: "Réussir la première rencontre", d: "Questions à poser, pièges à éviter.", body: ["Parlez d'abord de vous : votre histoire, ce qui vous fait avancer.", "Précisez ce que chacun attend : temps, argent, rôle.", "Choisissez un lieu public ou la visio pour un premier rendez-vous.", "Ne signez rien et ne versez rien le jour même.", "Fixez une suite concrète avant de vous quitter, ou dites simplement merci."] },
  { id: "pacte", icon: FileSignature, t: "S'associer : le pacte en 7 points", d: "Ce qu'il faut écrire avant de commencer.", body: ["Qui décide de quoi : décisions courantes et décisions importantes.", "La répartition des parts et ce qui la justifie (argent, temps, savoir-faire).", "L'acquisition progressive des parts sur 3 ou 4 ans.", "Ce qui se passe si l'un part : rachat, prix, délai.", "Une clause de non-concurrence limitée et raisonnable.", "La façon de régler un désaccord : médiation avant tout recours.", "Les valeurs communes, écrites noir sur blanc."] },
  { id: "financer", icon: Scale, t: "Soutenir financièrement sans risque", d: "Prêt, apport, don : les bons réflexes.", body: ["Un écrit, toujours : reconnaissance de dette, bulletin de souscription ou reçu.", "Jamais d'argent liquide ni de virement avant la rencontre.", "Le prêt d'honneur et France Active complètent souvent un apport de proches.", "Ne prêtez que ce que vous pouvez perdre sans gêner votre famille."] },
];

/* ───────────── Page principale ───────────── */
export default function Tremplin() {
  const t = useTremplin();
  const examples = useExamples();
  const params = new URLSearchParams(location.search);
  const [tab, setTab] = useState<"projets" | "suivi">(params.get("onglet") === "suivi" ? "suivi" : "projets");
  const [kind, setKind] = useState<SupportKind | "tous">("tous");
  const [stage, setStage] = useState("Tous");
  const mySkills = useSet("assoc-skills");
  const gate = useGate();
  const help = useDrawer<Project>();
  const meet = useDrawer<Offer>();
  const pub = useDrawer<boolean>();
  const skills = useDrawer<boolean>();
  const guide = useDrawer<string>();
  const g = GUIDES.find((x) => x.id === guide.open);
  const [supports, setSupports] = useState<SupportKind[]>(["rejoindre"]);
  const [shown, setShown] = useState(() => (typeof window !== "undefined" && window.innerWidth < 640 ? 4 : 6));

  const list = useMemo(() => t.projects.filter((p) => (kind === "tous" || p.supports?.includes(kind)) && (stage === "Tous" || p.stage === stage)).sort((a, b) => Number(!!b.live) - Number(!!a.live) || compat(b, mySkills.list).score - compat(a, mySkills.list).score), [t.projects, kind, stage, mySkills.list]);
  const todo = t.received.filter((o) => o.status === "envoyee").length + t.offers.filter((o) => o.meeting?.status === "proposee" && !o.meeting.byMe).length;
  const upcoming = t.offers.filter((o) => o.status === "acceptee" && o.meeting && ["proposee", "confirmee"].includes(o.meeting.status)).sort((a, b) => +new Date(a.meeting!.startsAt) - +new Date(b.meeting!.startsAt));

  return (
    <>
      {/* En-tête */}
      <section className="relative overflow-hidden bg-nuit text-white">
        <img src="/img/pj-deal.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-nuit via-nuit/90 to-nuit/40" />
        <div className="wrap relative grid gap-8 py-9 sm:py-16 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <nav className="mb-3 hidden items-center gap-1.5 text-[12px] text-white/50 sm:flex"><Link to="/" className="hover:text-white">Accueil</Link> / <Link to="/business" className="hover:text-white">Business Network</Link> / <span className="text-white/80">Tremplin</span></nav>
            <div className="eyebrow !text-or">KOINÉO Tremplin</div>
            <h1 className="mt-2 text-[30px] font-semibold leading-[1.05] tracking-[-.02em] sm:text-[50px]">Votre projet mérite<br className="hidden sm:block" /> d'être accompagné.</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75 sm:mt-5 sm:text-[16px]">Présentez votre projet à la communauté. Des membres choisissent de vous aider, puis vous vous rencontrez, en visio ou autour d'un café.</p>
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
              <button onClick={() => gate(() => pub.show(true))} className="btn-accent"><Plus className="h-4 w-4" />Présenter mon projet</button>
              <a href="#projets" onClick={() => setTab("projets")} className="btn border border-white/30 text-white hover:bg-white/10">Accompagner un projet</a>
            </div>
          </div>
          {examples && <div className="hidden grid-cols-3 gap-px bg-white/10 sm:grid">
            {[[t.projects.length, "projets présentés"], [64, "membres qui accompagnent"], [23, "rencontres ce mois-ci"]].map(([n, l]) => (
              <div key={l} className="bg-nuit/80 p-6"><div className="text-[38px] font-semibold">{n}</div><div className="mt-1 text-[13px] leading-snug text-white/60">{l}</div></div>
            ))}
            <div className="col-span-3 flex items-center gap-3 bg-nuit/80 p-5">
              <div className="flex -space-x-2">{t.projects.slice(0, 5).map((p) => <Avatar key={p.id} src={p.founder.photo} name={p.founder.name} size={34} ring />)}</div>
              <div className="text-[13px] text-white/70">Prisca, Samuel, Priscille et les autres attendent votre regard.</div>
            </div>
          </div>}
        </div>
      </section>

      {/* Comment ça marche : carrousel sur téléphone */}
      <section className="wrap py-7 sm:py-12">
        <div className="rail rail-m grid gap-px border border-ligne bg-ligne sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.t} className="border border-ligne bg-white p-5 sm:border-0 sm:p-6">
              <div className="flex items-center gap-3"><span className="text-[12px] font-semibold text-or">0{i + 1}</span><s.icon className="h-5 w-5 text-ciel" strokeWidth={1.6} /></div>
              <div className="mt-2.5 text-[16px] font-semibold">{s.t}</div>
              <p className="mt-1.5 text-[14px] leading-relaxed text-nuit-400">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Onglets */}
      <section id="projets" className="wrap scroll-mt-20 pb-12 sm:pb-16">
        <div className="flex gap-6 border-b border-ligne">
          {([["projets", `Projets (${t.projects.length})`], ["suivi", "Mon suivi"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`relative flex items-center gap-2 whitespace-nowrap pb-3 text-[14px] font-medium ${tab === k ? "text-nuit" : "text-nuit-300 hover:text-nuit"}`}>{l}{k === "suivi" && todo > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bordeaux px-1 text-[11px] text-white">{todo}</span>}{tab === k && <motion.span layoutId="tremplin-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-nuit" />}</button>
          ))}
        </div>

        {tab === "projets" && (
          <>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pt-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {(["tous", ...SUPPORTS.map((s) => s.k)] as const).map((k) => {
                const I = k === "tous" ? Sparkles : SUPPORT_ICON[k];
                return <button key={k} onClick={() => setKind(k)} className={`chip shrink-0 !text-[13px] ${kind === k ? "chip-on" : "chip-off"}`}><I className="h-3.5 w-3.5" />{k === "tous" ? "Tous" : supportOf(k).short}</button>;
              })}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <select value={stage} onChange={(e) => setStage(e.target.value)} className="input !w-auto !py-2 text-[13px]">{["Tous", ...STAGES].map((s) => <option key={s} value={s}>{s === "Tous" ? "Tous les stades" : s}</option>)}</select>
              <button onClick={() => skills.show(true)} className="btn-ghost btn-sm"><SlidersHorizontal className="h-4 w-4" />Ce que j'apporte{mySkills.list.length ? ` (${mySkills.list.length})` : ""}</button>
              <span className="ml-auto hidden text-[13px] text-nuit-300 sm:block">{list.length} projet{list.length > 1 ? "s" : ""}</span>
            </div>
            <motion.div key={kind + stage} variants={stagger} initial="hidden" animate="show" className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {list.slice(0, shown).map((p) => <ProjectCard key={p.id} p={p} mine={mySkills.list} onHelp={(x) => gate(() => help.show(x))} />)}
            </motion.div>
            {list.length > shown && <button onClick={() => setShown(99)} className="btn-ghost mt-5 w-full sm:w-auto">Voir les {list.length - shown} autres projets</button>}
            {!list.length && <div className="mt-6 border border-dashed border-nuit-200 p-8 text-center text-[14px] text-nuit-400">Aucun projet pour ce filtre. <button onClick={() => { setKind("tous"); setStage("Tous"); }} className="font-medium text-ciel-600">Tout afficher</button></div>}
          </>
        )}

        {tab === "suivi" && (
          <Suivi t={t} onMeet={meet.show} onPublish={() => gate(() => pub.show(true))} upcoming={upcoming} goProjects={() => setTab("projets")} />
        )}
      </section>

      {examples && <>{/* Soirées Tremplin */}
      <section className="bg-nuit text-white">
        <div className="wrap grid gap-8 py-10 sm:py-14 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <div className="eyebrow !text-or">Chaque mois</div>
            <h2 className="mt-2 text-[24px] font-semibold sm:text-[32px]">Les soirées Tremplin</h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">Cinq porteurs présentent leur projet en 5 minutes, en salle et en direct en ligne. Puis on se rencontre autour d'un verre. Les membres à distance proposent leur aide depuis la page du projet.</p>
            <Link to="/evenements" className="btn-accent mt-5">Voir l'agenda<ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {EVENINGS.map((e) => (
              <div key={e.date} className="flex items-center gap-4 py-4">
                <div className="w-14 shrink-0 text-center"><div className="text-[24px] font-semibold leading-none">{new Date(e.date).getDate()}</div><div className="text-[12px] uppercase text-or">{new Date(e.date).toLocaleDateString("fr-FR", { month: "short" })}</div></div>
                <div className="min-w-0 flex-1"><div className="flex items-center gap-1.5 text-[14px] font-medium">{e.place.startsWith("En ligne") ? <Video className="h-4 w-4 text-ciel-300" /> : <MapPin className="h-4 w-4 text-ciel-300" />}{e.place}</div><div className="text-[12px] text-white/55">19 h · {e.pitches} projets · {e.place.startsWith("En ligne") ? "en ligne" : "en salle et en ligne"}</div></div>
                <button onClick={() => toast("Inscription enregistrée. Le lien vous sera envoyé la veille.")} className="btn btn-sm shrink-0 border border-white/30 text-white hover:bg-white/10">Je viens</button>
              </div>
            ))}
          </div>
        </div>
      </section></>}

      {/* Ressources et mentors */}
      <section className="border-b border-ligne bg-nuit-50/60">
        <div className="wrap grid grid-cols-1 gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
          <div>
            <div className="eyebrow">Ressources</div>
            <h2 className="mt-2 text-[24px] font-semibold tracking-[-.01em] sm:text-[32px]">Pour bien avancer</h2>
            <div className="rail rail-m mt-5 grid gap-px border border-ligne bg-ligne sm:grid-cols-2">
              {GUIDES.map((x) => (
                <button key={x.id} onClick={() => guide.show(x.id)} className="group flex gap-4 border border-ligne bg-white p-5 text-left transition hover:bg-ciel-50/50 sm:border-0">
                  <x.icon className="mt-0.5 h-5 w-5 shrink-0 text-bordeaux" strokeWidth={1.6} />
                  <div><div className="font-medium group-hover:text-ciel-600">{x.t}</div><div className="mt-1 text-[13px] text-nuit-400">{x.d}</div></div>
                </button>
              ))}
            </div>
          </div>
          {examples && <div>
            <div className="flex items-center gap-2 font-semibold"><Users className="h-4 w-4 text-ciel" />Des mentors bénévoles</div>
            <div className="mt-4 space-y-px border border-ligne bg-ligne">
              {MENTORS.map((m) => (
                <Link key={m.name} to={`/professionnels/${m.pro}`} className="flex items-center gap-3 bg-white p-4 transition hover:bg-nuit-50">
                  <Avatar src={m.photo} name={m.name} size={44} />
                  <div className="min-w-0 flex-1"><div className="font-medium">{m.name}</div><div className="text-[12px] text-nuit-400">{m.role}</div><div className="text-[12px] text-ciel-700">{m.topic}</div></div>
                </Link>
              ))}
            </div>
          </div>}
        </div>
      </section>

      <OfferDrawer p={help.open} onClose={help.close} />
      <MeetingDrawer o={meet.open} onClose={meet.close} />
      <Drawer open={!!skills.open} onClose={skills.close} title="Ce que je peux apporter">
        <p className="text-[14px] text-nuit-400">Les projets où vos compétences sont recherchées remontent en premier.</p>
        <div className="mt-4 flex flex-wrap gap-2">{ASSET_SKILLS.map((s) => <button key={s} onClick={() => mySkills.toggle(s)} className={`chip !text-[13px] ${mySkills.has(s) ? "chip-on" : "chip-off"}`}>{mySkills.has(s) && <Check className="h-3.5 w-3.5" />}{s}</button>)}</div>
        <button onClick={skills.close} className="btn-primary mt-6 w-full">Afficher les projets</button>
      </Drawer>
      <FormDrawer open={!!pub.open} onClose={pub.close} title="Présenter mon projet" intro="Votre projet est relu par l'équipe KOINÉO avant d'être visible. Les informations confidentielles ne s'affichent qu'aux personnes dont vous acceptez l'aide."
        fields={[
          { name: "name", label: "Nom du projet", required: true, placeholder: "Ex. Le Pain Partagé" },
          { name: "pitch", label: "Le projet en une phrase", required: true, placeholder: "Ce que vous faites, pour qui" },
          { name: "problem", label: "Le constat", type: "textarea", placeholder: "Quel besoin avez-vous remarqué ?" },
          { name: "sector", label: "Secteur", placeholder: "Ex. Restauration" },
          { name: "city", label: "Ville", placeholder: "Ex. Dijon" },
          { name: "stage", label: "Avancement", type: "select", options: [...STAGES] },
          { name: "seeking", label: "Ce qui vous manque le plus", required: true, placeholder: "Ex. une personne pour la vente, un local" },
          { name: "wants", label: "Compétence la plus recherchée", type: "select", options: [...ASSET_SKILLS] },
          { name: "commitment", label: "Engagement souhaité", type: "select", options: [...COMMITMENTS] },
          { name: "private", label: "Chiffres et besoins (confidentiel)", type: "textarea", placeholder: "Chiffre d'affaires, besoin de financement, prochaine étape…" },
        ]}
        submit="Envoyer mon projet" done="Projet reçu"
        onDone={(v) => void t.submit({ name: v.name, pitch: v.pitch, problem: v.problem, sector: v.sector, city: v.city, stage: v.stage, seeking: v.seeking, wants: v.wants ? [v.wants] : [], commitment: v.commitment, private: v.private, supports })}>
        <div>
          <div className="label">Les formes d'aide que vous cherchez</div>
          <div className="flex flex-wrap gap-2">{SUPPORTS.map((s) => <button type="button" key={s.k} onClick={() => setSupports((x) => (x.includes(s.k) ? x.filter((y) => y !== s.k) : [...x, s.k]))} className={`chip !text-[13px] ${supports.includes(s.k) ? "chip-on" : "chip-off"}`}>{s.short}</button>)}</div>
        </div>
      </FormDrawer>
      <Drawer open={!!g} onClose={guide.close} title={g?.t ?? ""}>
        {g && (
          <div>
            <p className="text-[14px] text-nuit-400">{g.d}</p>
            <ol className="mt-5 space-y-3">{g.body.map((b, i) => <li key={i} className="flex gap-3 text-[15px] leading-relaxed"><span className="grid h-6 w-6 shrink-0 place-items-center bg-nuit text-[12px] font-semibold text-white">{i + 1}</span>{b}</li>)}</ol>
            <div className="mt-6 flex items-center gap-3 border border-ligne bg-nuit-50/60 p-4 text-[13px] text-nuit-500"><BookOpen className="h-4 w-4 shrink-0 text-ciel" />Fiche indicative : faites relire vos documents par un professionnel.</div>
          </div>
        )}
      </Drawer>
    </>
  );
}

function Suivi({ t, onMeet, onPublish, upcoming, goProjects }: { t: ReturnType<typeof useTremplin>; onMeet: (o: Offer) => void; onPublish: () => void; upcoming: Offer[]; goProjects: () => void }) {
  const received = t.received.filter((o) => o.status !== "retiree");
  const sent = t.sent.filter((o) => o.status !== "retiree");
  return (
    <div className="grid grid-cols-1 gap-8 pt-6 lg:grid-cols-[1fr_1fr] [&>*]:min-w-0">
      <div className="space-y-8">
        {upcoming.length > 0 && (
          <div>
            <h3 className="flex items-center gap-2 text-[16px] font-semibold"><CalendarPlus className="h-4 w-4 text-ciel" />Rencontres à venir</h3>
            <div className="mt-3 space-y-px border border-ligne bg-ligne">
              {upcoming.map((o) => (
                <div key={o.id} className="flex items-center gap-3 bg-white p-3.5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center ${o.meeting!.mode === "visio" ? "bg-ciel text-white" : "bg-or text-nuit"}`}>{o.meeting!.mode === "visio" ? <Video className="h-4 w-4" /> : <Coffee className="h-4 w-4" />}</span>
                  <div className="min-w-0 flex-1 text-[13px]"><div className="font-medium first-letter:uppercase">{fmtDate(o.meeting!.startsAt)}</div><div className="truncate text-nuit-400">{o.other.name} · {o.projectName}{o.meeting!.status === "proposee" ? " · à confirmer" : ""}</div></div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div>
          <h3 className="text-[16px] font-semibold">Propositions reçues sur mes projets</h3>
          <div className="mt-3 space-y-3">
            {received.map((o) => <FollowCard key={o.id} o={o} onMeet={onMeet} />)}
            {!received.length && <div className="border border-dashed border-nuit-200 p-6 text-[14px] text-nuit-400">Aucune proposition pour l'instant. Elles arrivent ici dès qu'un membre propose son aide.</div>}
          </div>
        </div>
      </div>
      <div className="space-y-8">
        <div>
          <h3 className="text-[16px] font-semibold">Les projets que j'accompagne</h3>
          <div className="mt-3 space-y-3">
            {sent.map((o) => <FollowCard key={o.id} o={o} onMeet={onMeet} />)}
            {!sent.length && <div className="border border-dashed border-nuit-200 p-6 text-[14px] text-nuit-400">Vous n'accompagnez aucun projet pour l'instant. <button onClick={goProjects} className="font-medium text-ciel-600">Parcourir les projets</button></div>}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between"><h3 className="text-[16px] font-semibold">Mes projets</h3><button onClick={onPublish} className="text-[13px] font-medium text-ciel-600">+ Présenter un projet</button></div>
          <div className="mt-3 divide-y divide-ligne border border-ligne">
            {t.mine.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3.5">
                <img src={p.photo} alt="" className="h-11 w-14 object-cover" />
                <div className="min-w-0 flex-1"><div className="truncate font-medium">{p.name}</div><div className="truncate text-[12px] text-nuit-400">{p.pitch}</div></div>
                <span className={`tag shrink-0 normal-case tracking-normal !text-[11px] ${p.status === "publie" ? "bg-ciel-50 text-ciel-700" : "bg-or/20 text-nuit"}`}>{p.status === "publie" ? "En ligne" : p.status === "en_attente" ? "En relecture" : "Masqué"}</span>
              </div>
            ))}
            {!t.mine.length && <div className="p-6 text-[14px] text-nuit-400">Vous n'avez pas encore présenté de projet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Fiche projet ───────────── */
export function ProjectPage() {
  const { id } = useParams();
  const t = useTremplin();
  const examples = useExamples();
  const found = t.projects.find((x) => x.id === id);
  const p = found ?? t.projects[0] ?? PROJECTS[0];
  const mySkills = useSet("assoc-skills");
  const gate = useGate();
  const help = useDrawer<Project>();
  const meet = useDrawer<Offer>();
  const report = useDrawer<boolean>();
  const o = t.offerFor(p.id);
  const open = o?.status === "acceptee";
  const c = compat(p, mySkills.list);
  const cheered = t.cheers.includes(p.id);
  const [priv, setPriv] = useState(p.private);
  useEffect(() => { setPriv(p.private); if (p.live && open) void loadPrivate(p.id).then((x) => x && setPriv(x)); }, [p, open]);
  const others = t.projects.filter((x) => x.id !== p.id).sort((a, b) => compat(b, mySkills.list).score - compat(a, mySkills.list).score).slice(0, 3);
  const m = o?.meeting;
  const steps = ["Proposition envoyée", "Acceptée", "Rencontre planifiée", "Rencontre faite", "On continue ensemble"];
  const reached = !o ? 0 : o.status !== "acceptee" ? 1 : !m ? 2 : m.status !== "faite" ? 3 : m.outcome === "continuer" ? 5 : 4;

  if (!found && !t.ready) return <div className="py-24" />;
  if (!found && (!examples || t.live)) return <div className="wrap py-16"><Empty title="Projet introuvable"><Link to="/tremplin" className="text-ciel-600">Voir les projets</Link></Empty></div>;
  return (
    <>
      <section className="relative overflow-hidden bg-nuit text-white">
        <img src={p.photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-nuit via-nuit/80 to-nuit/30" />
        <div className="wrap relative pb-7 pt-5 sm:pb-10 sm:pt-12">
          <Link to="/tremplin" className="inline-flex items-center gap-1.5 text-[13px] text-white/70 hover:text-white"><ArrowLeft className="h-4 w-4" />Tous les projets</Link>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-5 sm:mt-24">
            <div className="max-w-3xl">
              <div className="flex flex-wrap gap-2"><span className="tag bg-white text-nuit">{p.stage}</span>{p.sector && <span className="tag bg-white/15 text-white">{p.sector}</span>}<span className="tag bg-white/15 text-white"><MapPin className="h-3 w-3" />{p.city}{p.remote ? " · à distance" : ""}</span>{t.isExample(p) && <span className="tag bg-or text-nuit">Exemple</span>}</div>
              <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-.02em] sm:text-[48px]">{p.name}</h1>
              <p className="mt-1.5 text-[16px] text-white/80 sm:text-[17px]">{p.pitch}</p>
            </div>
            <div className="hidden items-center gap-3 sm:flex"><Score value={c.score} size={64} light /><div className="text-[13px] text-white/70">correspond à ce<br />que vous apportez</div></div>
          </div>
        </div>
      </section>

      {/* Barre d'action fixe sur téléphone */}
      <div className="fixed inset-x-0 bottom-0 z-[700] pb-[max(12px,env(safe-area-inset-bottom))] flex gap-2 border-t border-ligne bg-white/95 p-3 backdrop-blur md:hidden">
        <button onClick={() => gate(() => t.cheer(p))} className={`btn-ghost btn-sm ${cheered ? "!border-bordeaux !text-bordeaux" : ""}`} aria-label="Je soutiens"><Heart className={`h-4 w-4 ${cheered ? "fill-bordeaux" : ""}`} /></button>
        {o ? <Link to="/tremplin?onglet=suivi" className="btn-primary btn-sm flex-1">Voir mon suivi</Link> : <button onClick={() => gate(() => help.show(p))} className="btn-primary btn-sm flex-1"><Plus className="h-4 w-4" />Accompagner ce projet</button>}
      </div>

      <div className="wrap grid grid-cols-1 gap-8 pb-28 pt-7 sm:gap-10 sm:py-10 md:pb-10 lg:grid-cols-[1fr_360px] [&>*]:min-w-0">
        <div className="space-y-8 sm:space-y-10">
          <div className="border-l-2 border-bordeaux bg-bordeaux/[.04] p-5 sm:p-6">
            <div className="text-[12px] font-semibold uppercase tracking-[.08em] text-bordeaux">Ce dont le projet a besoin</div>
            {p.seeking && <div className="mt-1 text-[19px] font-semibold sm:text-[22px]">{p.seeking}</div>}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {(p.supports ?? []).map((k) => { const I = SUPPORT_ICON[k]; return <div key={k} className="flex items-start gap-2.5 bg-white p-3"><I className="mt-0.5 h-4 w-4 shrink-0 text-bordeaux" /><div><div className="text-[14px] font-medium">{supportOf(k).l}</div><div className="text-[12px] text-nuit-400">{supportOf(k).d}</div></div></div>; })}
            </div>
            {p.wants.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{p.wants.map((w) => <span key={w} className={`tag normal-case tracking-normal ${c.hits.includes(w) ? "bg-ciel text-white" : "bg-white text-nuit-500"}`}>{c.hits.includes(w) && <Check className="h-3 w-3" />}{w}</span>)}</div>}
            <div className="mt-4 grid gap-2 text-[14px] sm:grid-cols-2"><div><span className="text-nuit-400">Engagement :</span> <b className="font-medium">{p.commitment}</b></div>{p.deal && <div><span className="text-nuit-400">En retour :</span> <b className="font-medium">{p.deal}</b></div>}</div>
          </div>

          {p.problem && <div><h2 className="text-[19px] font-semibold sm:text-[20px]">Le constat</h2><p className="mt-2 text-[15px] leading-relaxed text-nuit-500 sm:text-[16px]">{p.problem}</p></div>}
          {(p.done.length > 0 || p.brings.length > 0) && (
            <div className="grid gap-8 sm:grid-cols-2">
              {p.done.length > 0 && <div><h2 className="text-[19px] font-semibold sm:text-[20px]">Ce qui existe déjà</h2><ul className="mt-3 space-y-2">{p.done.map((d) => <li key={d} className="flex gap-2.5 text-[15px] text-nuit-500"><Check className="mt-1 h-4 w-4 shrink-0 text-ciel" />{d}</li>)}</ul></div>}
              {p.brings.length > 0 && <div><h2 className="text-[19px] font-semibold sm:text-[20px]">Ce que {first(p.founder.name)} apporte</h2><ul className="mt-3 space-y-2">{p.brings.map((d) => <li key={d} className="flex gap-2.5 text-[15px] text-nuit-500"><Plus className="mt-1 h-4 w-4 shrink-0 text-or" />{d}</li>)}</ul></div>}
            </div>
          )}
          {p.values && <div className="border-y border-ligne py-5 text-[15px]"><span className="text-nuit-400">Valeurs du projet : </span><span className="font-medium">{p.values}</span></div>}

          {/* Détails confidentiels */}
          <div className="relative overflow-hidden border border-ligne">
            <div className="flex items-center gap-2 border-b border-ligne px-5 py-3 text-[14px] font-semibold">{open ? <ShieldCheck className="h-4 w-4 text-ciel" /> : <Lock className="h-4 w-4 text-nuit-300" />}Détails confidentiels</div>
            <div className={`grid gap-6 p-5 sm:grid-cols-3 ${open ? "" : "pointer-events-none select-none blur-[6px]"}`} aria-hidden={!open}>
              <div><div className="label">Chiffres clés</div><ul className="space-y-1 text-[14px]">{(priv.figures.length ? priv.figures : ["Non renseigné"]).map((f) => <li key={f}>{f}</li>)}</ul></div>
              <div><div className="label">Besoin</div><p className="text-[14px] text-nuit-500">{priv.needs || "Non renseigné"}</p></div>
              <div><div className="label">Prochaine étape proposée</div><p className="text-[14px] text-nuit-500">{priv.next || "À définir ensemble"}</p></div>
            </div>
            <AnimatePresence>
              {!open && (
                <motion.div exit={{ opacity: 0 }} className="absolute inset-0 top-[45px] grid place-items-center bg-white/40 p-5 text-center">
                  <div><Lock className="mx-auto h-5 w-5 text-nuit" /><div className="mt-2 text-[14px] font-medium">Visible quand {first(p.founder.name)} accepte votre aide</div><div className="text-[13px] text-nuit-400">{o ? `${first(p.founder.name)} a reçu votre proposition.` : "Proposez votre accompagnement pour en savoir plus."}</div></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {o && <div><h2 className="mb-3 text-[19px] font-semibold sm:text-[20px]">Votre accompagnement</h2><FollowCard o={o} onMeet={meet.show} /></div>}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-ligne p-5">
            <div className="flex items-center gap-3"><Avatar src={p.founder.photo} name={p.founder.name} size={52} /><div className="min-w-0"><div className="flex items-center gap-1.5 font-semibold">{p.founder.name}{p.founder.verified && <Verified />}</div><div className="text-[13px] text-nuit-400">{p.founder.role}</div><div className="text-[12px] text-nuit-300">Projet lancé en {p.since}</div></div></div>
            <div className="mt-5 hidden gap-2 md:flex">
              {o ? <Link to="/tremplin?onglet=suivi" className="btn-primary btn-sm flex-1">Voir mon suivi</Link> : <button onClick={() => gate(() => help.show(p))} className="btn-primary btn-sm flex-1"><Plus className="h-4 w-4" />Accompagner ce projet</button>}
              <button onClick={() => gate(() => t.cheer(p))} className={`btn-ghost btn-sm ${cheered ? "!border-bordeaux !text-bordeaux" : ""}`} title="Je soutiens"><Heart className={`h-4 w-4 ${cheered ? "fill-bordeaux" : ""}`} /></button>
            </div>
            <div className="mt-3 text-[12px] text-nuit-300">{p.interested + (o ? 1 : 0)} propositions d'aide · {p.interested * 3 + 4 + (cheered ? 1 : 0)} soutiens · publié {p.posted}</div>
          </div>
          <div className="border border-ligne p-5">
            <div className="font-semibold">Les étapes</div>
            <ol className="mt-4">
              {steps.map((s, i) => (
                <li key={s} className="relative flex items-center gap-3 pb-4 last:pb-0">
                  {i < steps.length - 1 && <span className={`absolute left-[9px] top-5 h-[calc(100%-12px)] w-px ${i < reached - 1 ? "bg-ciel" : "bg-ligne"}`} />}
                  <span className={`relative grid h-[19px] w-[19px] place-items-center rounded-full border ${i < reached ? "border-ciel bg-ciel text-white" : "border-nuit-200 bg-white"}`}>{i < reached && <Check className="h-3 w-3" />}</span>
                  <span className={`text-[14px] ${i < reached ? "font-medium" : "text-nuit-400"}`}>{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="border border-ligne p-5 sm:block">
            <div className="flex items-center gap-3"><Score value={c.score} size={48} /><div className="font-semibold">Pourquoi ce score</div></div>
            <ul className="mt-3 space-y-2">{c.why.map((w) => <li key={w} className="flex gap-2 text-[13px] text-nuit-500"><Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ciel" />{w}</li>)}</ul>
          </div>
          <div className="flex gap-2"><button onClick={share} className="btn-ghost btn-sm flex-1"><Share2 className="h-4 w-4" />Partager</button><button onClick={() => report.show(true)} className="btn-ghost btn-sm flex-1">Signaler</button></div>
        </aside>
      </div>

      <section className="wrap pb-14">
        <h2 className="text-[19px] font-semibold sm:text-[20px]">D'autres projets à accompagner</h2>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="rail rail-m mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {others.map((x) => <ProjectCard key={x.id} p={x} mine={mySkills.list} onHelp={(y) => gate(() => help.show(y))} />)}
        </motion.div>
      </section>
      <OfferDrawer p={help.open} onClose={help.close} />
      <MeetingDrawer o={meet.open} onClose={meet.close} />
      <FormDrawer open={!!report.open} onClose={report.close} title="Signaler ce projet" fields={[{ name: "why", label: "Motif", type: "select", options: ["Demande d'argent suspecte", "Informations trompeuses", "Contenu inapproprié", "Autre"] }, { name: "msg", label: "Précisions", type: "textarea" }]} submit="Envoyer le signalement" done="Signalement transmis à la modération" />
    </>
  );
}
