import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Briefcase, Heart, Building2, Check, Church, EyeOff, Handshake, HeartHandshake, Lock, MapPin, Network, Search, ShieldCheck, ShoppingBag, Users } from "lucide-react";
import { Avatar, Magnetic, MoreLink, Reveal, SectionTitle, Stars, Verified, ease, spot } from "../components/ui";
import { CAT_ICON } from "../components/catIcons";
import { PROJECTS } from "../data/tremplin";
import { useExamples } from "../lib/site";
import { LatestProducts, LiveProjects } from "./Launch";
import { CATEGORIES, CHURCHES, JOBS, LISTINGS, MAP_ITEMS, PROS, TENDERS, img } from "../data/mock";
import { toast, useGate, useSet } from "../lib/demo";

/* ───────────── HERO ───────────── */
const TABS = ["Services", "Professionnels", "Emplois", "Églises", "Événements"] as const;
const TAB_TO: Record<(typeof TABS)[number], string> = { Services: "/annonces", Professionnels: "/recherche?type=Professionnels", Emplois: "/recherche?type=Emplois", Églises: "/recherche?type=Églises", Événements: "/recherche?type=Événements" };

function Hero({ launch = false }: { launch?: boolean }) {
  const nav = useNavigate();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Services");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 }), sy = useSpring(my, { stiffness: 60, damping: 20 });
  const ix = useTransform(sx, (v) => v * -18), iy = useTransform(sy, (v) => v * -12);
  const submit = (e: FormEvent) => { e.preventDefault(); nav(`${TAB_TO[tab]}${TAB_TO[tab].includes("?") ? "&" : "?"}q=${encodeURIComponent(q)}${cat ? `&cat=${cat}` : ""}`); };
  const words = ["L'écosystème", "qui", "nous", "connecte."];

  return (
    <section
      className="relative"
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5); }}
    >
      <div className="relative h-[480px] overflow-hidden bg-nuit sm:h-[520px]">
        <motion.img src={img("hero-worship")} alt="" style={{ x: ix, y: iy }} initial={{ scale: 1.15 }} animate={{ scale: 1.08 }} transition={{ duration: 2.2, ease }} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,26,43,.55)_0%,rgba(14,26,43,.45)_45%,rgba(14,26,43,.8)_100%)]" />
        <div className="wrap relative flex h-full flex-col items-center justify-center pb-16 text-center text-white">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="mb-5 text-[12px] font-medium uppercase tracking-[.28em] text-ciel-200">KOINÉO · Communauté chrétienne francophone</motion.div>
          <h1 className="max-w-4xl text-[36px] font-semibold leading-[1.08] tracking-[-.025em] sm:text-[58px]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ delay: 0.3 + i * 0.08, duration: 0.9, ease }}>{w}&nbsp;</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} className="mt-4 text-[16px] text-white/85 sm:text-[20px]">
            Les talents se rencontrent. Les opportunités circulent. La communauté grandit.
          </motion.p>
        </div>
      </div>

      {launch && (
        <div className="wrap relative z-10 -mt-[60px]">
          <div className="mx-auto flex max-w-3xl flex-col gap-3 bg-white p-5 shadow-bar sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div><div className="text-[17px] font-semibold">Rejoignez la communauté</div><div className="text-[14px] text-nuit-400">Gratuit, avec Google en un clic.</div></div>
            <div className="flex flex-wrap gap-2"><Link to="/inscription" className="btn-accent">Créer mon compte</Link><Link to="/marketplace" className="btn-ghost">Voir les boutiques</Link></div>
          </div>
        </div>
      )}
      {/* Recherche globale, à cheval sur la photo */}
      {!launch && (
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease }} className="wrap relative z-10 -mt-[92px]">
        <div className="mx-auto max-w-5xl">
          <div className="flex gap-1 overflow-x-auto scrollbar-none">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`relative shrink-0 px-4 py-2.5 text-[13px] font-medium transition ${tab === t ? "bg-white text-nuit" : "bg-nuit/55 text-white/85 backdrop-blur hover:bg-nuit/75"}`}>{t}</button>
            ))}
          </div>
          <form onSubmit={submit} className="grid bg-white shadow-bar md:grid-cols-[1.4fr_1fr_1fr_auto] grid-cols-1 [&>*]:min-w-0">
            <label className="flex items-center gap-3 border-b border-ligne px-5 py-4 md:border-b-0 md:border-r">
              <Search className="h-5 w-5 shrink-0 text-nuit-300" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Que recherchez-vous ?" className="w-full bg-transparent text-[15px] outline-none placeholder:text-nuit-300" />
            </label>
            <label className="flex items-center gap-3 border-b border-ligne px-5 py-4 md:border-b-0 md:border-r">
              <MapPin className="h-5 w-5 shrink-0 text-nuit-300" />
              <input placeholder="Ville ou code postal" defaultValue="" className="w-full bg-transparent text-[15px] outline-none placeholder:text-nuit-300" />
            </label>
            <label className="flex items-center px-5 py-4">
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full appearance-none bg-transparent text-[15px] text-nuit-400 outline-none">
                <option value="">Toutes catégories</option>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
            </label>
            <button className="m-2 flex items-center justify-center gap-2 bg-bordeaux px-8 py-3.5 text-[15px] font-medium text-white transition hover:bg-bordeaux-500">Rechercher</button>
          </form>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] text-nuit-300">
            <span>Recherches fréquentes :</span>
            {["Vidéaste", "Développeur web", "Décorateur", "Sonorisation", "Traiteur", "Coiffure afro"].map((s) => <Link key={s} to={`/annonces?q=${encodeURIComponent(s)}`} className="u-line text-nuit-500 hover:text-nuit">{s}</Link>)}
          </div>
        </div>
      </motion.div>
      )}
    </section>
  );
}

/* ───────────── TOP CATÉGORIES ───────────── */
function TopCategories() {
  const top = CATEGORIES.filter((c) => ["numerique", "beaute", "evenementiel", "audiovisuel", "formation", "traiteur"].includes(c.slug));
  const rest = CATEGORIES.filter((c) => !top.includes(c));
  return (
    <section className="wrap pt-10 sm:pt-16">
      <SectionTitle title="Top catégories" action={<MoreLink to="/categories">Toutes les catégories</MoreLink>} />
      <div className="rail rail-s grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {top.map((c, i) => (
          <Reveal key={c.slug} delay={i * 0.05}>
            <Link to={`/annonces?cat=${c.slug}`} data-cursor="Voir" className="group relative block aspect-[4/5] overflow-hidden rounded bg-nuit">
              <img src={c.photo} alt="" className="img-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-nuit-950/85 via-nuit-950/10 to-transparent transition-opacity duration-500 group-hover:opacity-0" />
              <div className="absolute inset-0 translate-y-full bg-nuit/95 transition-transform duration-500 ease-out group-hover:translate-y-0" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <div className="text-[15px] font-semibold leading-tight">{c.short}</div>
                <div className="text-[12px] text-white/65">{c.count} prestataires</div>
                <ul className="grid grid-rows-[0fr] transition-all duration-500 group-hover:mt-3 group-hover:grid-rows-[1fr]">
                  <div className="overflow-hidden">{c.subs.slice(0, 4).map((s) => <li key={s} className="flex items-center gap-2 py-0.5 text-[13px] text-white/85"><span className="h-px w-3 bg-ciel" />{s}</li>)}</div>
                </ul>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      <div className="mt-3 hidden grid-cols-2 gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid sm:grid-cols-3 lg:grid-cols-6">
        {rest.map((c) => {
          const I = CAT_ICON[c.slug];
          return (
            <Link key={c.slug} to={`/annonces?cat=${c.slug}`} onMouseMove={spot} className="spot group flex items-center gap-3 bg-white px-4 py-4 transition hover:bg-white">
              <I className="h-5 w-5 shrink-0 text-ciel-600 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.6} />
              <div className="min-w-0"><div className="truncate text-[14px] font-medium">{c.short}</div><div className="text-[12px] text-nuit-300">{c.count} prestataires</div></div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* ───────────── QUI VEUT ÊTRE MON ASSOCIÉ ? ───────────── */
function Associates() {
  const list = PROJECTS.slice(0, 3);
  return (
    <section className="wrap pt-12 sm:pt-20">
      <div className="grid grid-cols-1 overflow-hidden border border-ligne lg:grid-cols-[.9fr_1.1fr] [&>*]:min-w-0">
        <div className="relative bg-nuit p-8 text-white sm:p-12">
          <img src="/img/pj-deal.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
          <div className="relative">
            <div className="eyebrow !text-or">KOINÉO Tremplin</div>
            <h2 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-.02em] sm:text-[40px]">Votre projet mérite d'être accompagné.</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/75">Vous présentez votre projet. Des membres proposent de rejoindre l'équipe, de conseiller, de financer, d'ouvrir leur réseau ou de prêter un lieu. Puis vous vous rencontrez, en visio ou en vrai.</p>
            <ul className="mt-6 space-y-2 text-[14px] text-white/85">{["Cinq façons d'aider un projet", "Rencontre en visio ou en présentiel, ajoutée à l'agenda", "Soirées Tremplin chaque mois, mentors bénévoles"].map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-or" />{t}</li>)}</ul>
            <Link to="/tremplin" className="btn-accent mt-8">Découvrir les projets</Link>
          </div>
        </div>
        <div className="divide-y divide-ligne bg-white">
          {list.map((p) => (
            <Link key={p.id} to={`/tremplin/${p.id}`} data-cursor="Voir" className="group flex gap-4 p-5 transition hover:bg-nuit-50/60 sm:p-6">
              <div className="h-20 w-24 shrink-0 overflow-hidden sm:h-24 sm:w-32"><img src={p.photo} alt="" loading="lazy" className="img-cover transition duration-700 group-hover:scale-105" /></div>
              <div className="min-w-0 flex-1">
                <div className="text-[12px] text-nuit-300">{p.sector} · {p.city} · {p.stage}</div>
                <div className="text-[17px] font-semibold group-hover:text-ciel-600">{p.name}</div>
                <p className="line-clamp-1 text-[14px] text-nuit-500">{p.pitch}</p>
                <div className="mt-2 flex items-center gap-2 text-[13px]"><Avatar src={p.founder.photo} name={p.founder.name} size={22} /><span className="text-nuit-400">{p.founder.name.split(" ")[0]} a besoin de</span><span className="truncate font-medium text-bordeaux">{p.seeking}</span></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── SERVICES POPULAIRES ───────────── */
export function ListingCard({ l }: { l: (typeof LISTINGS)[number] }) {
  const fav = useSet("fav");
  const gate = useGate();
  const on = fav.has(l.id);
  return (
    <Link to={`/annonces/${l.id}`} data-cursor="Voir" className="group block">
      <div className="relative aspect-[16/11] overflow-hidden rounded bg-nuit-50">
        <img src={l.photo} alt={l.title} loading="lazy" className="img-cover transition-transform duration-[1.1s] ease-out group-hover:scale-105" />
        {l.tag && <span className="tag absolute left-0 top-3 bg-white text-nuit">{l.tag}</span>}
        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); gate(() => toast(fav.toggle(l.id) ? "Ajouté aux favoris" : "Retiré des favoris", "info")); }} className={`absolute right-3 top-3 grid h-9 w-9 place-items-center bg-white/95 transition ${on ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100"}`} aria-label="Favori"><Heart className={`h-4 w-4 ${on ? "fill-bordeaux text-bordeaux" : "text-nuit"}`} /></button>
      </div>
      <div className="pt-2.5 sm:pt-3.5">
        <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-nuit-300 sm:gap-2"><Avatar src={l.sellerPhoto} name={l.seller} size={20} /><span className="truncate">{l.seller}</span>{l.verified && <Verified className="!h-3.5 !w-3.5 shrink-0" />}<span className="ml-auto hidden shrink-0 sm:inline">{l.city}</span></div>
        <h3 className="mt-1.5 line-clamp-2 text-[14px] font-medium sm:text-[15px] leading-snug transition-colors group-hover:text-ciel-600">{l.title}</h3>
        <div className="mt-2"><Stars value={l.rating} reviews={l.reviews} /></div>
      </div>
    </Link>
  );
}

function Popular() {
  return (
    <section className="wrap pt-16">
      <SectionTitle title="Services populaires" action={<MoreLink to="/annonces" />} />
      <div className="rail grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {LISTINGS.slice(0, 4).map((l, i) => <Reveal key={l.id} delay={i * 0.06}><ListingCard l={l} /></Reveal>)}
      </div>
    </section>
  );
}

/* ───────────── KOINONIA ───────────── */
function Koinonia() {
  const mx = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 18 });
  const tx = useTransform(sx, (v) => v * 40);
  const items: [typeof Users, string][] = [[Users, "La connexion entre les personnes."], [HeartHandshake, "La solidarité et le partage."], [Briefcase, "Les relations professionnelles."], [Network, "La communauté et la collaboration."]];
  return (
    <section className="mt-12 border-y border-ligne bg-ivoire-50 sm:mt-20" onMouseMove={(e) => mx.set(e.clientX / innerWidth - 0.5)}>
      <div className="wrap grid items-center gap-6 py-10 sm:gap-12 sm:py-16 lg:grid-cols-2">
        <div className="relative">
          <motion.div style={{ x: tx }} className="pointer-events-none absolute -top-10 left-0 select-none text-[90px] font-light italic leading-none text-or/25 sm:text-[130px]">κοινωνία</motion.div>
          <div className="relative pt-12 sm:pt-24">
            <div className="eyebrow">Le nom</div>
            <h2 className="title mt-2 text-[30px] leading-tight sm:text-[40px]">KOINÉO, de <span className="text-bordeaux">Koinonia</span>.</h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-nuit-400">Le nom s'inspire de <em>Koinonia</em>, un terme grec associé à la communion, au partage et à la fraternité.</p>
          </div>
        </div>
        <div>
          <div className="mb-3 text-[13px] font-medium uppercase tracking-[.14em] text-nuit-300">Il évoque</div>
          {items.map(([I, t], i) => (
            <Reveal key={t} delay={i * 0.08}>
              <div className="group relative flex items-center gap-4 border-b border-nuit-100 py-3 sm:gap-5 sm:py-5">
                <span className="w-8 text-[13px] font-medium text-nuit-300">0{i + 1}</span>
                <I className="h-6 w-6 text-ciel-600 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.5} />
                <span className="text-[16px] font-medium transition-transform duration-300 group-hover:translate-x-1 sm:text-[20px]">{t}</span>
                <span className="absolute bottom-[-1px] left-0 h-px w-0 bg-bordeaux transition-all duration-500 group-hover:w-full" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── LES 6 PÔLES ───────────── */
export const POLES_FULL = [
  { n: "01", icon: ShoppingBag, name: "Marketplace", line: "Acheter, vendre, proposer et louer.", f: ["Prestations, produits et location", "Réservation et demande de devis", "Avis et évaluations"], to: "/annonces" },
  { n: "02", icon: Building2, name: "Business Network", line: "Entreprendre, collaborer et développer son activité.", f: ["Profil pro et page entreprise", "Partenaires et fournisseurs", "Appels d'offres communautaires"], to: "/business" },
  { n: "03", icon: Briefcase, name: "Career & Jobs", line: "Travailler, recruter et évoluer.", f: ["CDI, CDD, alternance, stages", "Missions freelance", "Alertes par métier, ville, distance"], to: "/emploi" },
  { n: "04", icon: Handshake, name: "Solidarity", line: "Partager, donner et s'entraider.", f: ["Dons d'objets et de matériel", "Troc de compétences", "Collectes de projets"], to: "/solidarite" },
  { n: "05", icon: MapPin, name: "KOINÉO MAP", line: "Découvrir la communauté autour de soi.", f: ["Membres, pros, églises, événements", "Rayon de 1 à 100 km", "Visibilité facultative"], to: "/carte" },
  { n: "06", icon: Church, name: "Church & Community", line: "Connecter les églises, les associations et leurs membres.", f: ["Page officielle d'église", "Événements et besoins", "Mise en relation entre églises"], to: "/eglises" },
];

function Poles() {
  return (
    <section className="wrap pt-20">
      <SectionTitle eyebrow="Architecture" title="Six pôles, un seul environnement." />
      <div className="rail grid gap-px overflow-hidden rounded border border-ligne bg-ligne sm:grid-cols-2 lg:grid-cols-3">
        {POLES_FULL.map((p, i) => (
          <Reveal key={p.n} delay={(i % 3) * 0.06} className="bg-white">
            <Link to={p.to} onMouseMove={spot} className="spot spot-border group flex h-full flex-col border border-ligne p-6 sm:border-0 sm:p-7">
              <div className="flex items-center justify-between">
                <p.icon className="h-7 w-7 text-nuit transition-colors duration-300 group-hover:text-ciel-600" strokeWidth={1.4} />
                <span className="text-[13px] font-medium text-nuit-200">{p.n}</span>
              </div>
              <div className="mt-6 text-[20px] font-semibold">{p.name}</div>
              <div className="mt-1 text-[14px] text-nuit-400">{p.line}</div>
              <ul className="mt-5 space-y-1.5">{p.f.map((x) => <li key={x} className="flex items-center gap-2 text-[13px] text-nuit-500"><Check className="h-3.5 w-3.5 text-ciel" />{x}</li>)}</ul>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-ciel-600">Accéder <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── KOINÉO MAP (mini carte interactive) ───────────── */
const R = [1, 5, 10, 25, 50, 100];
function MapTeaser() {
  const [r, setR] = useState(10);
  const pins = MAP_ITEMS.slice(0, 11).map((m, i) => ({ ...m, x: 50 + Math.cos(i * 2.1) * (10 + (i % 5) * 8), y: 50 + Math.sin(i * 2.1) * (10 + (i % 5) * 7), d: 2 + (i % 5) * 9 }));
  const size = { 1: 14, 5: 30, 10: 46, 25: 64, 50: 82, 100: 100 }[r as 1]!;
  const shown = pins.filter((p) => p.d <= r * 1.2 || r >= 50);
  return (
    <section className="mt-12 bg-nuit text-white sm:mt-20">
      <div className="wrap grid items-center gap-8 py-10 sm:gap-12 sm:py-16 lg:grid-cols-[1fr_1.1fr] grid-cols-1 [&>*]:min-w-0">
        <div>
          <div className="eyebrow !text-ciel-300">Pôle 5 · KOINÉO MAP</div>
          <h2 className="mt-2 text-[30px] font-semibold leading-tight tracking-[-.02em] sm:text-[40px]">Découvrir la communauté autour de soi.</h2>
          <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/70">Un utilisateur situé à Dijon ouvre KOINÉO MAP. Il découvre les membres à proximité, les entrepreneurs, les professionnels, les églises, les associations, les événements et les opportunités locales.</p>
          <div className="mt-7 text-[12px] font-medium uppercase tracking-[.14em] text-white/50">Rayon de recherche</div>
          <div className="mt-2 inline-flex border border-white/15">
            {R.map((x) => (
              <button key={x} onClick={() => setR(x)} className={`relative px-3.5 py-2 text-[13px] font-medium transition ${r === x ? "text-nuit" : "text-white/70 hover:text-white"}`}>
                {r === x && <motion.span layoutId="r-ind" className="absolute inset-0 bg-white" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
                <span className="relative">{x} km</span>
              </button>
            ))}
          </div>
          <ul className="mt-8 hidden gap-3 sm:grid sm:grid-cols-2">
            {[[Lock, "Activation explicite de la visibilité"], [EyeOff, "Invisible à tout moment"], [MapPin, "Localisation approximative, jamais l'adresse"], [ShieldCheck, "Contrôle des personnes autorisées à contacter"]].map(([I, t]) => {
              const Ic = I as typeof Lock;
              return <li key={t as string} className="flex items-start gap-3 text-[14px] text-white/80"><Ic className="mt-0.5 h-4 w-4 shrink-0 text-ciel-300" />{t as string}</li>;
            })}
          </ul>
          <Magnetic className="mt-8"><Link to="/carte" className="btn bg-ciel text-white hover:bg-ciel-600">Ouvrir KOINÉO Map <ArrowUpRight className="h-4 w-4" /></Link></Magnetic>
        </div>

        <div className="relative aspect-square w-full overflow-hidden rounded border border-white/10 bg-nuit-800 sm:aspect-[5/4]" data-cursor="Explorer">
          <div className="absolute inset-0 opacity-[.35] [background-image:linear-gradient(rgba(255,255,255,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:44px_44px]" />
          <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-5 62 C 20 55, 35 75, 55 60 S 85 45, 105 52" stroke="#4E95CF" strokeWidth="2.2" fill="none" /><path d="M30 -5 L 42 105 M -5 30 L 105 38 M 70 -5 L 64 105" stroke="rgba(255,255,255,.18)" strokeWidth=".8" fill="none" /></svg>
          <motion.div className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-ciel-300 bg-ciel/10" animate={{ width: `${size}%`, height: `${size * 1.25}%` }} style={{ x: "-50%", y: "-50%" }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
          <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ciel shadow-[0_0_0_8px_rgba(78,149,207,.25)]" />
          <AnimatePresence>
            {shown.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.4 }} transition={{ delay: i * 0.03, type: "spring", stiffness: 260, damping: 18 }} className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                <img src={p.photo} alt="" className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-lg transition-transform group-hover:scale-110" />
                <div className="pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap bg-white px-2 py-1 text-[11px] font-medium text-nuit opacity-0 shadow transition group-hover:opacity-100">{p.name} · {p.subtitle.split("·")[0]}</div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="absolute bottom-4 left-4 bg-white px-3 py-2 text-[12px] font-medium text-nuit">{shown.length} résultats dans {r} km · Dijon</div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── PRESTATAIRES ───────────── */
function Providers() {
  return (
    <section className="wrap pt-20">
      <SectionTitle title="Prestataires recommandés" action={<MoreLink to="/professionnels">Annuaire des professionnels</MoreLink>} />
      <div className="rail rail-s grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {PROS.slice(0, 6).map((p, i) => (
          <Reveal key={p.id} delay={i * 0.04}>
            <Link to={`/professionnels/${p.id}`} onMouseMove={spot} className="spot card card-hover group flex flex-col items-center p-5 text-center">
              <Avatar src={p.photo} name={p.name} size={72} className="transition-transform duration-500 group-hover:scale-105" />
              <div className="mt-3 flex items-center gap-1 text-[14px] font-semibold">{p.name} {p.verified && <Verified />}</div>
              <div className="text-[12px] text-nuit-400">{p.role}</div>
              <div className="mt-2"><Stars value={p.rating} reviews={p.reviews} /></div>
              <div className="mt-1 flex items-center gap-1 text-[12px] text-nuit-300"><MapPin className="h-3 w-3" />{p.city}</div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── ÉGLISES ───────────── */
function Churches() {
  return (
    <section id="eglises" className="wrap pt-12 sm:pt-20">
      <div className="grid overflow-hidden rounded border border-ligne lg:grid-cols-[1fr_1.3fr] grid-cols-1 [&>*]:min-w-0">
        <div className="relative min-h-[260px] bg-nuit">
          <img src={img("worship-hands")} alt="" className="img-cover absolute inset-0 opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-nuit-950/90 to-nuit-950/10" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <div className="eyebrow !text-ciel-200">Pôle 6 · Church & Community</div>
            <div className="mt-2 text-[26px] font-semibold leading-tight">Connecter les églises, les associations et leurs membres.</div>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <p className="text-[15px] leading-relaxed text-nuit-400">Une église pourra par exemple rechercher un vidéaste, un développeur web, un décorateur ou un prestataire de sonorisation.</p>
          <div className="mt-5 text-[12px] font-semibold uppercase tracking-[.14em] text-nuit-300">Besoins publiés</div>
          <div className="mt-2">
            {CHURCHES.slice(0, 4).map((c, i) => (
              <Link key={c.id} to={`/eglises/${c.id}`} className={`group ${i > 1 ? "hidden sm:flex" : "flex"} items-center gap-4 border-b border-ligne py-3.5`}>
                <img src={c.photo} alt="" className="h-11 w-11 shrink-0 rounded object-cover" />
                <div className="min-w-0 flex-1"><div className="flex items-center gap-1 text-[14px] font-medium">{c.name} {c.verified && <Verified />}<span className="ml-1 font-normal text-nuit-300">· {c.city}</span></div><div className="truncate text-[13px] text-nuit-400">{c.need}</div></div>
                <span className="text-[13px] font-medium text-ciel-600 opacity-0 transition group-hover:opacity-100">Répondre</span>
                <ArrowRight className="h-4 w-4 text-nuit-300 transition group-hover:translate-x-1 group-hover:text-ciel-600" />
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3"><Link to="/eglises" className="btn-primary">Églises et associations</Link><Link to="/inscription" className="btn-ghost">Créer la page de mon église</Link></div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── EMPLOI & BUSINESS ───────────── */
function Opportunities() {
  return (
    <section className="wrap grid gap-10 pt-12 sm:pt-20 lg:grid-cols-2">
      <div>
        <SectionTitle eyebrow="Pôle 3 · Career & Jobs" title="Offres d'emploi" action={<MoreLink to="/emploi" />} className="!mb-4" />
        {JOBS.slice(0, 4).map((j, i) => (
          <Link key={j.id} to="/emploi" className={`group ${i > 1 ? "hidden sm:grid" : "grid"} grid-cols-[1fr_auto] items-center gap-3 border-b border-ligne py-4`}>
            <div><div className="text-[15px] font-medium group-hover:text-ciel-600">{j.title}</div><div className="text-[13px] text-nuit-400">{j.company} · {j.city}</div></div>
            <div className="text-right"><span className="tag bg-ciel-50 text-ciel-700">{j.type}</span><div className="mt-1 text-[12px] text-nuit-300">{j.posted}</div></div>
          </Link>
        ))}
      </div>
      <div>
        <SectionTitle eyebrow="Pôle 2 · Business Network" title="Appels d'offres" action={<MoreLink to="/business" />} className="!mb-4" />
        {TENDERS.map((t) => (
          <Link key={t.id} to="/business" className="group grid grid-cols-[1fr_auto] items-center gap-3 border-b border-ligne py-4">
            <div><div className="text-[15px] font-medium group-hover:text-ciel-600">{t.title}</div><div className="text-[13px] text-nuit-400">{t.by} · réponse avant le {t.deadline}</div></div>
            <div className="text-right text-[13px] text-nuit-400">{t.offers} propositions</div>
          </Link>
        ))}
        <div className="mt-5 hidden border-l-2 border-ciel bg-ciel-50 px-4 py-3 text-[14px] text-nuit-500 sm:block">Une entreprise publie un besoin et reçoit des propositions de plusieurs professionnels.</div>
      </div>
    </section>
  );
}

/* ───────────── VISION ───────────── */
function Vision() {
  const zones = ["France", "Belgique et Suisse", "Afrique francophone", "Canada francophone", "International"];
  const publics = ["Particuliers chrétiens", "Entrepreneurs et indépendants", "Professionnels et prestataires", "Entreprises", "Églises et ministères", "Associations chrétiennes", "Étudiants et jeunes diplômés", "Porteurs de projets"];
  return (
    <section className="mt-12 border-t border-ligne sm:mt-20">
      <div className="wrap grid gap-8 py-10 sm:gap-12 sm:py-16 lg:grid-cols-[1.2fr_1fr] grid-cols-1 [&>*]:min-w-0">
        <div>
          <div className="eyebrow">Vision</div>
          <Reveal><p className="mt-3 text-[22px] font-medium leading-snug tracking-[-.01em] sm:text-[28px]">Devenir une plateforme de référence permettant à chaque membre de la communauté chrétienne francophone de <span className="text-ciel-600">trouver des opportunités</span>, de <span className="text-ciel-600">développer son activité</span>, de <span className="text-ciel-600">rencontrer des personnes</span> et de bénéficier des ressources de son environnement communautaire.</p></Reveal>
          <div className="mt-8 hidden flex-wrap gap-2 sm:flex">{publics.map((p) => <span key={p} className="chip chip-off">{p}</span>)}</div>
        </div>
        <div>
          <div className="text-[12px] font-semibold uppercase tracking-[.14em] text-nuit-300">Déploiement progressif</div>
          <div className="relative mt-5 pl-8">
            <motion.span initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="absolute left-[11px] top-2 bottom-2 w-px origin-top bg-nuit-200" />
            {zones.map((z, i) => (
              <Reveal key={z} delay={0.15 * i}>
                <div className="relative flex items-center gap-4 py-3">
                  <span className={`absolute -left-8 grid h-[23px] w-[23px] place-items-center rounded-full border-2 text-[11px] font-semibold ${i === 0 ? "border-bordeaux bg-bordeaux text-white" : "border-nuit-200 bg-white text-nuit-400"}`}>{i + 1}</span>
                  <span className={`text-[17px] ${i === 0 ? "font-semibold" : "text-nuit-500"}`}>{z}</span>
                  {i === 0 && <span className="tag bg-bordeaux-50 text-bordeaux">Lancement</span>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── OFFRES ───────────── */
export const PLANS = [
  { name: "Gratuit", price: "0 €", per: "pour tous", f: ["Création de compte", "Consultation des annonces", "Profil communautaire", "Recherche géographique", "Messagerie", "Publication limitée d'annonces"] },
  { name: "Pro", price: "9,90 – 19,90 €", per: "par mois", f: ["Profil professionnel enrichi", "Plus d'annonces", "Statistiques", "Visibilité améliorée", "Outils de gestion"], hi: true },
  { name: "Business", price: "29,90 – 59,90 €", per: "par mois", f: ["Page entreprise", "Gestion d'équipe", "Appels d'offres", "Offres d'emploi", "Plusieurs établissements"] },
];
export function Plans() {
  return (
    <div className="grid gap-px overflow-hidden rounded border border-ligne bg-ligne md:grid-cols-3">
      {PLANS.map((p) => (
        <div key={p.name} onMouseMove={spot} className={`spot relative flex flex-col p-7 ${p.hi ? "bg-nuit text-white" : "bg-white"}`}>
          {p.hi && <span className="tag absolute right-5 top-5 bg-ciel text-white">Recommandé</span>}
          <div className={`text-[13px] font-semibold uppercase tracking-[.14em] ${p.hi ? "text-ciel-300" : "text-bordeaux"}`}>{p.name}</div>
          <div className="mt-3 text-[28px] font-semibold tracking-tight">{p.price}</div>
          <div className={`text-[13px] ${p.hi ? "text-white/55" : "text-nuit-300"}`}>{p.per}</div>
          <ul className="mt-6 flex-1 space-y-2.5">{p.f.map((x) => <li key={x} className={`flex items-center gap-2.5 text-[14px] ${p.hi ? "text-white/85" : "text-nuit-500"}`}><Check className={`h-4 w-4 ${p.hi ? "text-ciel-300" : "text-ciel"}`} />{x}</li>)}</ul>
          <Link to="/inscription" className={`mt-7 ${p.hi ? "btn bg-white text-nuit hover:bg-ciel-50" : "btn-ghost"}`}>{p.name === "Gratuit" ? "Créer mon compte" : "Gratuit pendant le lancement"}</Link>
        </div>
      ))}
    </div>
  );
}

/* ───────────── CTA ───────────── */
function Final({ launch = false }: { launch?: boolean }) {
  return (
    <section className="wrap py-12 sm:py-20">
      <div className="relative overflow-hidden rounded bg-bordeaux px-6 py-10 sm:py-14 text-center text-white sm:px-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full border border-white/10" />
        <div className="relative text-[13px] font-medium uppercase tracking-[.2em] text-white/60">Promesse de marque</div>
        <h2 className="relative mx-auto mt-4 max-w-3xl text-[28px] font-semibold leading-tight tracking-[-.02em] sm:text-[40px]">« Les talents se rencontrent. Les opportunités circulent. La communauté grandit. »</h2>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Magnetic><Link to="/inscription" className="btn bg-white text-bordeaux hover:bg-ivoire">Créer mon compte</Link></Magnetic>
          <Magnetic><Link to={launch ? "/ma-boutique" : "/proposer"} className="btn border border-white/40 text-white hover:border-white">{launch ? "Ouvrir ma boutique" : "Proposer un service"}</Link></Magnetic>
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  const examples = useExamples();
  if (!examples)
    return (
      <>
        <Hero launch />
        <LatestProducts title="Achetez chez les membres" />
        <LiveProjects />
        <Koinonia />
        <Poles />
        <Vision />
        <Final launch />
      </>
    );
  return (
    <>
      <Hero />
      <TopCategories />
      <Popular />
      <Koinonia />
      <Poles />
      <MapTeaser />
      <Providers />
      <Associates />
      <Churches />
      <Opportunities />
      <Vision />
      <Final />
    </>
  );
}
