import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, EyeOff, Gift, Lock, MapPin, Search, ShieldCheck, Star, UserCheck } from "lucide-react";
import { Avatar, Counter, Reveal, Verified } from "../components/ui";
import { CATEGORIES, CATEGORY_NAMES, LISTINGS, MEMBERS, img } from "../data/mock";

/* ───────── HERO : image plein écran qui se « range » en carte au défilement ───────── */
function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [where, setWhere] = useState("");
  const [cat, setCat] = useState("");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const inset = useTransform(scrollYProgress, [0, 0.6], [0, 20]);
  const radius = useTransform(scrollYProgress, [0, 0.6], [0, 36]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.25]);
  const fade = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.5], [0, -60]);
  const words = ["Les", "talents", "se", "rencontrent."];

  return (
    <div ref={ref} className="relative h-[100svh] min-h-[680px]">
      <motion.div style={{ padding: inset }} className="sticky top-0 h-[100svh] min-h-[680px]">
        <motion.div style={{ borderRadius: radius }} className="relative h-full overflow-hidden bg-nuit-950">
          <motion.img style={{ scale }} src={img("hero-worship")} alt="Communauté réunie en louange" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-nuit-950/90 via-nuit-950/55 to-nuit-950/10" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-nuit-950/80 to-transparent" />
          <motion.div style={{ opacity: fade, y: lift }} className="relative mx-auto flex h-full max-w-[1240px] flex-col justify-center px-5 pt-20 sm:px-8 sm:pt-16">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="eyebrow !text-or">Le réseau chrétien francophone</motion.div>
            <h1 className="h-display mt-5 max-w-4xl text-[44px] leading-[0.98] text-white sm:text-[72px] lg:text-[84px]">
              {words.map((w, i) => (
                <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-2 align-bottom">
                  <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ delay: 0.25 + i * 0.08, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>{w}</motion.span>
                </span>
              ))}
              <br />
              <span className="inline-block overflow-hidden pb-2 align-bottom">
                <motion.span className="inline-block text-or" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>Les opportunités circulent.</motion.span>
              </span>
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.7 }} className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75 sm:text-[19px]">
              Trouvez un prestataire de confiance, développez votre activité, rejoignez une église ou tendez la main — près de chez vous.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.7 }}
              onSubmit={(e) => { e.preventDefault(); nav(`/annonces?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}`); }}
              className="mt-9 grid max-w-3xl gap-1 rounded-[26px] bg-white p-2 shadow-lift sm:grid-cols-[1.3fr_1fr_1fr_auto] sm:rounded-full"
            >
              <label className="flex items-center gap-3 rounded-full px-4 py-2.5 sm:px-5">
                <Search className="h-5 w-5 shrink-0 text-nuit-300" />
                <span className="flex-1"><span className="block text-[11px] font-bold uppercase tracking-wider text-nuit">Quoi</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Photographe, traiteur…" className="w-full bg-transparent text-[14px] outline-none placeholder:text-nuit-300" /></span>
              </label>
              <label className="flex items-center gap-3 rounded-full px-4 py-2.5 sm:border-l sm:border-nuit/10 sm:px-5">
                <MapPin className="h-5 w-5 shrink-0 text-nuit-300" />
                <span className="flex-1"><span className="block text-[11px] font-bold uppercase tracking-wider text-nuit">Où</span><input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Ville" className="w-full bg-transparent text-[14px] outline-none placeholder:text-nuit-300" /></span>
              </label>
              <label className="flex items-center gap-3 rounded-full px-4 py-2.5 sm:border-l sm:border-nuit/10 sm:px-5">
                <span className="flex-1"><span className="block text-[11px] font-bold uppercase tracking-wider text-nuit">Catégorie</span>
                  <select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full appearance-none bg-transparent text-[14px] text-nuit-500 outline-none"><option value="">Toutes</option>{CATEGORY_NAMES.map((c) => <option key={c}>{c}</option>)}</select>
                </span>
                <ChevronDown className="h-4 w-4 text-nuit-300" />
              </label>
              <button className="btn-accent !rounded-full !px-7 !py-4">Rechercher</button>
            </motion.form>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="mt-8 flex items-center gap-3 text-[14px] text-white/70">
              <div className="flex -space-x-2.5">{MEMBERS.slice(0, 5).map((m) => <Avatar key={m.name} src={m.photo} name={m.name} size={34} ring className="!ring-nuit-950" />)}</div>
              <span><b className="text-white">2 400+</b> membres en pré-inscription</span>
            </motion.div>
          </motion.div>
          <motion.div style={{ opacity: fade }} className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 text-white/60 sm:block">
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}><ChevronDown className="h-6 w-6" /></motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ───────── Texte qui s'éclaire mot à mot au défilement ───────── */
function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">{children}</motion.span>;
}
function ScrubText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className="h-display max-w-5xl text-[30px] leading-[1.15] sm:text-[48px]">
      {words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}
    </p>
  );
}

/* ───────── Six espaces : narration « sticky » ───────── */
const POLES = [
  { k: "Marketplace", t: "Des prestataires de confiance, en un clic.", d: "Prestations, produits, locations et demandes de devis. Chaque avis provient d'une interaction réelle.", photo: img("cat-photo"), card: { a: "Kai Studio", b: "Captation de culte 4K · 250 €", p: img("p-kai") } },
  { k: "Business", t: "Un réseau qui partage vos valeurs.", d: "Partenaires, fournisseurs, appels d'offres et groupes thématiques entre entrepreneurs chrétiens.", photo: img("biz-talk"), card: { a: "Lumen Tech", b: "Appel d'offres · 8–12 k€", p: img("p-marc") } },
  { k: "Emploi", t: "Recruter et être recruté, autrement.", d: "CDI, alternance, stages et missions freelance dans des structures qui vous ressemblent.", photo: img("biz-cowork"), card: { a: "Groupe Horizon", b: "Assistant·e de direction · CDI", p: img("p-julie") } },
  { k: "Solidarité", t: "Donner, échanger, s'entraider.", d: "Dons, troc de compétences, aide au déménagement, logement et collectes pour vos projets.", photo: img("sol-volunteer"), card: { a: "Les Mains Ouvertes", b: "Collecte · 68 % atteints", p: img("sol-boxes") } },
  { k: "Églises", t: "Votre église, enfin connectée.", d: "Une page officielle, vos événements, vos besoins en prestataires et le lien avec les autres communautés.", photo: img("worship-hands"), card: { a: "Église Le Rocher", b: "Recherche un vidéaste pour Noël", p: img("worship-neon") } },
];
function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(POLES.length - 1, Math.max(0, Math.floor(v * POLES.length)))));
  return (
    <section ref={ref} style={{ height: `${POLES.length * 80}vh` }} className="relative">
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
          <div>
            <div className="eyebrow">Une seule application</div>
            <h2 className="h-display mt-3 text-[36px] leading-[1.02] sm:text-[56px]">Tout ce dont votre communauté a besoin.</h2>
            <div className="mt-8 space-y-1">
              {POLES.map((p, i) => (
                <div key={p.k} className="border-l-2 py-3 pl-5 transition-all duration-500" style={{ borderColor: i === active ? "#762F43" : "rgba(24,43,69,.1)" }}>
                  <div className={`text-[13px] font-bold uppercase tracking-[.14em] transition ${i === active ? "text-bordeaux" : "text-nuit-300"}`}>{p.k}</div>
                  <AnimatePresence initial={false}>
                    {i === active && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45 }} className="overflow-hidden">
                        <div className="pt-2 text-[22px] font-bold tracking-tight">{p.t}</div>
                        <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-nuit-300">{p.d}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
          <div className="relative hidden aspect-[4/5] max-h-[78vh] lg:block">
            <AnimatePresence mode="popLayout">
              <motion.div key={active} initial={{ opacity: 0, scale: 1.04, clipPath: "inset(10% 10% 10% 10% round 36px)" }} animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 36px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} className="absolute inset-0 overflow-hidden rounded-[36px]">
                <img src={POLES[active].photo} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-nuit-950/50 to-transparent" />
              </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ delay: 0.25, duration: 0.6 }} className="absolute -left-10 bottom-10 flex w-[320px] items-center gap-4 rounded-3xl bg-white p-4 shadow-lift">
                <Avatar src={POLES[active].card.p} name={POLES[active].card.a} size={52} />
                <div className="min-w-0"><div className="flex items-center gap-1 font-bold">{POLES[active].card.a} <Verified /></div><div className="truncate text-[13px] text-nuit-300">{POLES[active].card.b}</div></div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── KOINÉO MAP : constellation de membres (écho du logo) ───────── */
const NODES = [
  { x: 50, y: 50, p: "p-nathan", me: true },
  { x: 22, y: 28, p: "p-ben" }, { x: 76, y: 22, p: "p-ava" }, { x: 84, y: 60, p: "p-grace" }, { x: 63, y: 84, p: "p-kai" },
  { x: 28, y: 76, p: "p-maria" }, { x: 12, y: 52, p: "p-liam" }, { x: 45, y: 14, p: "p-esther" }, { x: 92, y: 36, p: "p-sarah" },
];
const EDGES = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 7], [2, 8], [5, 6], [3, 8], [4, 3]];
function Constellation() {
  return (
    <div className="relative aspect-square w-full max-w-[560px]">
      {[1, 2, 3].map((r) => (
        <motion.div key={r} className="absolute inset-0 m-auto rounded-full border border-white/10" style={{ width: `${r * 32}%`, height: `${r * 32}%` }} initial={{ scale: 0.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: r * 0.15, duration: 1 }} />
      ))}
      <motion.div className="absolute inset-0 m-auto h-[96%] w-[96%] rounded-full border border-dashed border-or/40" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 90, ease: "linear" }} />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        {EDGES.map(([a, b], i) => (
          <motion.line key={i} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} stroke={a === 0 ? "#C7A66A" : "rgba(255,255,255,.25)"} strokeWidth={a === 0 ? 0.5 : 0.3} strokeLinecap="round"
            {...({ initial: { pathLength: 0 }, whileInView: { pathLength: 1 } } as object)} viewport={{ once: true }} transition={{ delay: 0.5 + i * 0.12, duration: 0.9 }} />
        ))}
      </svg>
      {NODES.map((n, i) => (
        <motion.div key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${n.x}%`, top: `${n.y}%` }} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.08, type: "spring", stiffness: 200, damping: 15 }}>
          <motion.div animate={{ y: [0, i % 2 ? -6 : 6, 0] }} transition={{ repeat: Infinity, duration: 4 + i * 0.4, ease: "easeInOut" }}>
            {n.me ? (
              <div className="relative">
                <span className="absolute inset-0 animate-ping rounded-full bg-bordeaux/50" />
                <Avatar src={img(n.p)} name="Vous" size={76} className="relative ring-4 ring-bordeaux" />
                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-[12px] font-bold text-nuit">Vous</span>
              </div>
            ) : (
              <Avatar src={img(n.p)} name="" size={i % 3 === 0 ? 46 : 56} className="ring-[3px] ring-white/90" />
            )}
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}

export default function Landing() {
  return (
    <>
      <Hero />

      {/* Chiffres */}
      <section className="mx-auto grid max-w-[1240px] grid-cols-2 gap-y-10 px-5 py-20 sm:px-8 lg:grid-cols-4">
        {[[1240, "prestataires & pros"], [180, "églises & associations"], [3600, "annonces publiées"], [42, "villes en France"]].map(([n, l], i) => (
          <Reveal key={l} delay={i * 0.08} className="border-l border-nuit/10 pl-6">
            <div className="h-display text-[44px] sm:text-[56px]"><Counter to={n as number} /></div>
            <div className="text-[15px] text-nuit-300">{l}</div>
          </Reveal>
        ))}
      </section>

      {/* Catégories */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><div className="eyebrow">Explorer</div><h2 className="h-display mt-2 text-[34px] sm:text-[48px]">Les talents près de chez vous.</h2></div>
          <Link to="/annonces" className="btn-link">Toutes les catégories <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.label} delay={(i % 4) * 0.07}>
              <Link to={`/annonces?cat=${encodeURIComponent(c.label)}`} className={`zoom-img group relative block overflow-hidden rounded-[28px] bg-nuit ${i === 0 || i === 5 ? "aspect-[4/5]" : "aspect-[4/5] lg:aspect-[4/5]"}`}>
                <img src={c.photo} alt={c.label} loading="lazy" className="img-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-nuit-950/85 via-nuit-950/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <div><div className="text-[18px] font-bold leading-tight text-white sm:text-[20px]">{c.label}</div><div className="mt-1 text-[13px] text-white/65">{c.count} prestataires</div></div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-white group-hover:text-nuit"><ArrowUpRight className="h-5 w-5" /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Manifeste */}
      <section className="mx-auto max-w-[1240px] px-5 py-32 sm:px-8">
        <div className="eyebrow mb-6">Notre conviction</div>
        <ScrubText text="KOINÉO n'est pas un annuaire de plus. C'est l'endroit où la communauté se retrouve pour travailler, entreprendre, servir et s'entraider — avec des personnes qui partagent les mêmes valeurs." />
      </section>

      <Story />

      {/* Carte */}
      <section id="carte" className="relative overflow-hidden bg-nuit-950 py-28 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-16 px-5 sm:px-8 lg:grid-cols-2">
          <Reveal>
            <div className="eyebrow !text-or">KOINÉO Map</div>
            <h2 className="h-display mt-3 text-[38px] leading-[1.02] sm:text-[58px]">Découvrez la communauté autour de vous.</h2>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-white/65">Membres, entrepreneurs, églises, événements et opportunités dans un rayon de 1 à 100 km. Vous choisissez si — et comment — vous apparaissez.</p>
            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {[[EyeOff, "Invisible par défaut", "Vous activez votre visibilité quand vous le souhaitez."], [MapPin, "Zone approximative", "Jamais votre adresse : une zone d'environ 500 m."], [Lock, "Contact maîtrisé", "Vous décidez qui peut vous écrire."], [ShieldCheck, "Données sensibles protégées", "Consentement distinct, conforme au RGPD."]].map(([I, t, d]) => {
                const Icon = I as typeof EyeOff;
                return (
                  <div key={t as string} className="rounded-3xl bg-white/[.05] p-5 ring-1 ring-white/10">
                    <Icon className="h-5 w-5 text-or" strokeWidth={1.8} />
                    <div className="mt-3 font-bold">{t as string}</div>
                    <div className="mt-1 text-[14px] text-white/55">{d as string}</div>
                  </div>
                );
              })}
            </div>
            <Link to="/app/map" className="btn-gold mt-10">Ouvrir la carte <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
          <div className="flex justify-center"><Constellation /></div>
        </div>
      </section>

      {/* Professionnels */}
      <section className="bg-white py-28">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><div className="eyebrow">Annuaire</div><h2 className="h-display mt-2 text-[34px] sm:text-[48px]">Des professionnels vérifiés.</h2><p className="mt-3 max-w-lg text-[16px] text-nuit-300">Identité contrôlée, activité vérifiée, avis authentiques. Vous savez avec qui vous travaillez.</p></div>
            <Link to="/membres" className="btn-ghost">Voir tous les membres</Link>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {MEMBERS.slice(0, 8).map((m, i) => (
              <Reveal key={m.name} delay={(i % 4) * 0.07}>
                <Link to="/membres" className="group block">
                  <div className="zoom-img aspect-[4/5] overflow-hidden rounded-[26px] bg-ivoire"><img src={m.photo} alt={m.name} loading="lazy" className="img-cover" /></div>
                  <div className="mt-4 flex items-center gap-1.5 text-[17px] font-bold">{m.name} {m.verified && <Verified />}</div>
                  <div className="text-[14px] text-nuit-300">{m.role} · {m.city}</div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Annonces */}
      <section className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8">
        <Reveal className="flex items-end justify-between"><div><div className="eyebrow">Marketplace</div><h2 className="h-display mt-2 text-[34px] sm:text-[48px]">Dernières annonces.</h2></div><Link to="/annonces" className="btn-link">Tout voir <ArrowRight className="h-4 w-4" /></Link></Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LISTINGS.slice(0, 4).map((l, i) => (
            <Reveal key={l.id} delay={i * 0.07}>
              <Link to="/annonces" className="card card-hover group block overflow-hidden">
                <div className="zoom-img relative aspect-[4/3] overflow-hidden"><img src={l.photo} alt={l.title} loading="lazy" className="img-cover" />{l.tag && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[12px] font-bold">{l.tag}</span>}</div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-[13px] text-nuit-300"><Avatar src={l.sellerPhoto} name={l.seller} size={24} /> {l.seller} {l.verified && <Verified />}</div>
                  <div className="mt-2 line-clamp-2 min-h-[48px] text-[16px] font-bold leading-snug">{l.title}</div>
                  <div className="mt-4 flex items-center justify-between border-t border-nuit/[.06] pt-4">
                    <span className="flex items-center gap-1 text-[14px] font-semibold"><Star className="h-4 w-4 fill-or text-or" /> {l.rating} <span className="text-nuit-300">({l.reviews})</span></span>
                    <span className="text-[16px] font-bold">{l.price}</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Églises */}
      <section id="eglises" className="mx-auto max-w-[1240px] px-5 pb-28 sm:px-8">
        <div className="grid overflow-hidden rounded-[36px] bg-white shadow-soft lg:grid-cols-2">
          <div className="zoom-img relative min-h-[360px] overflow-hidden"><img src={img("worship-hands")} alt="Louange" className="img-cover absolute inset-0" /></div>
          <Reveal className="p-8 sm:p-14">
            <div className="eyebrow">Églises & associations</div>
            <h2 className="h-display mt-3 text-[32px] leading-[1.05] sm:text-[44px]">Donnez à votre église la place qu'elle mérite.</h2>
            <ul className="mt-7 space-y-4 text-[16px]">
              {["Une page officielle avec vos activités et horaires", "Vos événements visibles sur KOINÉO Map", "Trouvez vidéastes, sonorisateurs, décorateurs dans votre réseau", "Relayez vos besoins et vos collectes solidaires"].map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-bordeaux" />{t}</li>
              ))}
            </ul>
            <Link to="/inscription" className="btn-primary mt-9">Créer la page de mon église <ArrowRight className="h-4 w-4" /></Link>
          </Reveal>
        </div>
      </section>

      {/* Confiance */}
      <section className="border-y border-nuit/[.06] bg-white py-24">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 sm:px-8 md:grid-cols-3">
          {[[UserCheck, "Membres vérifiés", "Vérification d'identité et, pour les pros, de l'activité. Les avis sont liés à de vraies interactions."], [Gift, "Gratuit pendant le lancement", "Créez votre profil, publiez et échangez sans frais. Aucune commission pendant la phase fondatrice."], [ShieldCheck, "Vos données protégées", "Hébergement en Europe, chiffrement, consentements séparés, export et suppression en un clic."]].map(([I, t, d], i) => {
            const Icon = I as typeof Gift;
            return (
              <Reveal key={t as string} delay={i * 0.1}>
                <span className="icon-tile h-14 w-14"><Icon className="h-6 w-6" strokeWidth={1.7} /></span>
                <h3 className="mt-5 text-[21px] font-bold tracking-tight">{t as string}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-nuit-300">{d as string}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Témoignages */}
      <section className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8">
        <Reveal><div className="eyebrow">Ils en parlent</div><h2 className="h-display mt-2 text-[34px] sm:text-[48px]">La communauté grandit.</h2></Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[["Ava Mensah", "Traiteur, Dijon", "p-ava", "En trois mois, la moitié de mes mariages sont venus de KOINÉO. Les clients savent qu'ils peuvent me faire confiance."], ["Marc Aubert", "Dirigeant, Lyon", "p-marc", "Nous avons recruté deux alternants et trouvé un partenaire pour notre appel d'offres. Le réseau est d'une grande qualité."], ["Esther Moreau", "Coach, Lyon", "p-esther", "Ce que j'aime : on se sent entre frères et sœurs, mais tout est aussi professionnel qu'une grande plateforme."]].map(([n, r, p, q], i) => (
            <Reveal key={n} delay={i * 0.08} className="card flex flex-col p-8">
              <p className="flex-1 text-[18px] leading-relaxed">« {q} »</p>
              <div className="mt-8 flex items-center gap-3"><Avatar src={img(p)} name={n} size={48} /><div><div className="font-bold">{n}</div><div className="text-[14px] text-nuit-300">{r}</div></div></div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="px-3 pb-3 sm:px-5 sm:pb-5">
        <div className="relative overflow-hidden rounded-[36px]">
          <img src={img("community-sunset")} alt="Communauté" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-nuit-950/70" />
          <Reveal className="relative mx-auto max-w-3xl px-6 py-28 text-center text-white sm:py-36">
            <p className="text-[20px] italic leading-relaxed text-white/85 sm:text-[24px]">« Car là où deux ou trois sont assemblés en mon nom, je suis au milieu d'eux. »</p>
            <p className="mt-3 text-[14px] font-semibold uppercase tracking-[.16em] text-or">Matthieu 18:20</p>
            <h2 className="h-display mt-12 text-[38px] leading-[1.02] sm:text-[60px]">Rejoignez KOINÉO.<br />C'est gratuit.</h2>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/inscription" className="btn-gold !px-8 !py-4">Créer mon compte</Link>
              <Link to="/inscription?type=pro" className="btn !px-8 !py-4 text-white ring-1 ring-white/40 hover:bg-white/10">Je suis professionnel</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
