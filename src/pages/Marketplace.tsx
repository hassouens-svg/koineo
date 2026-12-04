import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Calendar, Check, ChevronDown, Clock, Flag, Heart, LayoutGrid, List, MapPin, MessageSquare, Search, Share2, ShieldCheck, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { Avatar, PageTop, Reveal, Stars, Verified, rise, spot, stagger } from "../components/ui";
import { CAT_ICON } from "../components/catIcons";
import { ListingCard } from "./Landing";
import { CATEGORIES, LISTINGS, LISTING_DETAILS, PROS } from "../data/mock";
import { useSession } from "../lib/session";
import { FormDrawer, toast, useDrawer, useGate, useSet } from "../lib/demo";

const share = () => { try { navigator.clipboard?.writeText(location.href); } catch { /* ignore */ } toast("Lien copié"); };

const TYPES = ["Prestations", "Produits", "Location", "Sur devis"];
const SORTS = ["Pertinence", "Mieux notés", "Plus récents", "Distance"];

/* ───────────── LISTE DES ANNONCES ───────────── */
export function Listings() {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [types, setTypes] = useState<string[]>([]);
  const [verified, setVerified] = useState(false);
  const [radius, setRadius] = useState(25);
  const [sort, setSort] = useState(SORTS[0]);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [shown, setShown] = useState(12);
  const [filters, setFilters] = useState(false);
  const assist = useDrawer<boolean>();
  const c = CATEGORIES.find((x) => x.slug === cat);

  const list = useMemo(() => {
    let r = LISTINGS.filter((l) => (!cat || LISTING_DETAILS[l.id]?.cat === cat) && (!verified || l.verified));
    if (q) { const f = r.filter((l) => (l.title + l.seller + l.category).toLowerCase().includes(q.toLowerCase())); if (f.length) r = f; }
    if (sort === "Mieux notés") r = [...r].sort((a, b) => b.rating - a.rating);
    return r.length ? r : LISTINGS;
  }, [cat, q, verified, sort]);

  const Filters = (
    <div className="space-y-7">
      <div>
        <div className="mb-3 text-[13px] font-semibold">Catégorie</div>
        <div className="space-y-0.5">
          <button onClick={() => setParams({})} className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[14px] ${!cat ? "bg-nuit-50 font-medium" : "text-nuit-500 hover:bg-nuit-50"}`}>Toutes <span className="text-[12px] text-nuit-300">{CATEGORIES.reduce((a, b) => a + b.count, 0)}</span></button>
          {CATEGORIES.map((x) => (
            <button key={x.slug} onClick={() => setParams({ cat: x.slug })} className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[14px] ${cat === x.slug ? "bg-nuit-50 font-medium text-nuit" : "text-nuit-500 hover:bg-nuit-50"}`}>{x.short}<span className="text-[12px] text-nuit-300">{x.count}</span></button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-3 text-[13px] font-semibold">Type d'offre</div>
        {TYPES.map((t) => (
          <label key={t} className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[14px] text-nuit-500">
            <input type="checkbox" checked={types.includes(t)} onChange={() => setTypes((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]))} className="h-4 w-4 accent-[#182B45]" />{t}
          </label>
        ))}
      </div>
      <div>
        <div className="mb-3 flex justify-between text-[13px] font-semibold">Distance <span className="font-normal text-nuit-400">{radius} km</span></div>
        <input type="range" min={1} max={100} value={radius} onChange={(e) => setRadius(+e.target.value)} className="w-full accent-[#4E95CF]" />
        <div className="mt-1 flex justify-between text-[11px] text-nuit-300"><span>1 km</span><span>100 km</span></div>
      </div>
      <div>
        <div className="mb-3 text-[13px] font-semibold">Confiance</div>
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-nuit-500"><input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="h-4 w-4 accent-[#182B45]" />Professionnels vérifiés</label>
        <label className="mt-2 flex cursor-pointer items-center gap-2.5 text-[14px] text-nuit-500"><input type="checkbox" className="h-4 w-4 accent-[#182B45]" />Note de 4,5 et plus</label>
      </div>
    </div>
  );

  return (
    <>
      <PageTop crumbs={c ? [["Marketplace", "/annonces"], [c.label]] : [["Marketplace"]]} title={c ? c.label : "Marketplace"} subtitle={c ? `${c.count} prestataires · ${c.subs.join(" · ")}` : "Acheter, vendre, proposer et louer. Prestations, produits, locations et demandes de devis."}>
        <form onSubmit={(e) => { e.preventDefault(); const n = new URLSearchParams(params); if (q) n.set("q", q); else n.delete("q"); setParams(n); }} className="mt-6 flex border border-nuit-200 bg-white focus-within:border-ciel">
          <Search className="ml-4 h-5 w-5 self-center text-nuit-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Que recherchez-vous ?" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[14px] outline-none placeholder:text-nuit-300" />
          <span className="hidden items-center gap-1.5 border-l border-ligne px-4 text-[13px] text-nuit-500 sm:flex"><MapPin className="h-4 w-4 text-ciel-600" />Dijon · {radius} km</span>
          <button className="bg-bordeaux px-4 text-[14px] font-medium text-white hover:bg-bordeaux-500 sm:px-6"><Search className="h-4 w-4 sm:hidden" /><span className="hidden sm:inline">Rechercher</span></button>
        </form>
        {c && <div className="mt-4 flex flex-wrap gap-2">{c.subs.map((s) => <button key={s} onClick={() => setQ(s)} className={`chip ${q === s ? "chip-on" : "chip-off"}`}>{s}</button>)}</div>}
      </PageTop>

      <div className="wrap grid gap-10 py-8 lg:grid-cols-[230px_1fr] grid-cols-1 [&>*]:min-w-0">
        <aside className="hidden lg:block">{Filters}</aside>
        <div className="min-w-0">
          <div className="mb-6 flex items-center justify-between gap-3 border-b border-ligne pb-4">
            <div className="text-[14px] text-nuit-400"><b className="font-semibold text-nuit">{list.length}</b> résultats</div>
            <div className="flex items-center gap-2">
              <button onClick={() => setFilters(true)} className="btn-ghost btn-sm lg:hidden"><SlidersHorizontal className="h-4 w-4" />Filtres</button>
              <label className="relative flex items-center gap-1 text-[13px] text-nuit-400">Trier :
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="appearance-none bg-transparent pr-5 font-medium text-nuit outline-none">{SORTS.map((s) => <option key={s}>{s}</option>)}</select>
                <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5" />
              </label>
              <div className="ml-2 hidden border border-ligne sm:flex">
                <button onClick={() => setView("grid")} className={`grid h-8 w-8 place-items-center ${view === "grid" ? "bg-nuit text-white" : "text-nuit-400"}`} aria-label="Grille"><LayoutGrid className="h-4 w-4" /></button>
                <button onClick={() => setView("list")} className={`grid h-8 w-8 place-items-center ${view === "list" ? "bg-nuit text-white" : "text-nuit-400"}`} aria-label="Liste"><List className="h-4 w-4" /></button>
              </div>
            </div>
          </div>

          <div className="mb-8 flex items-center gap-4 border-l-2 border-ciel bg-ciel-50 px-5 py-4">
            <Sparkles className="h-5 w-5 shrink-0 text-ciel-600" strokeWidth={1.6} />
            <p className="flex-1 text-[14px] text-nuit-500"><b className="font-semibold text-nuit">Assistant KOINÉO</b> — décrivez votre besoin, l'assistant vous aide à rédiger la demande et recommande des prestataires.</p>
            <button onClick={() => assist.show(true)} className="btn-ghost btn-sm shrink-0">Décrire mon besoin</button>
          </div>

          <motion.div key={view + cat} variants={stagger} initial="hidden" animate="show" className={view === "grid" ? "grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-9 xl:grid-cols-3" : "divide-y divide-ligne border-y border-ligne"}>
            {list.slice(0, shown).map((l) => view === "grid" ? (
              <motion.div variants={rise} key={l.id}><ListingCard l={l} /></motion.div>
            ) : (
              <motion.div variants={rise} key={l.id}>
                <Link to={`/annonces/${l.id}`} className="group flex gap-5 py-4">
                  <img src={l.photo} alt="" className="h-20 w-24 shrink-0 rounded object-cover sm:h-24 sm:w-36" />
                  <div className="min-w-0 flex-1"><div className="text-[16px] font-medium group-hover:text-ciel-600">{l.title}</div><div className="mt-1 flex items-center gap-1.5 text-[13px] text-nuit-400">{l.seller} {l.verified && <Verified />} · {l.city}</div><div className="mt-2"><Stars value={l.rating} reviews={l.reviews} /></div></div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
          {list.length > shown && <div className="mt-8 text-center"><button onClick={() => setShown((n) => n + 12)} className="btn-ghost">Voir plus d'annonces <span className="text-nuit-300">({list.length - shown})</span></button></div>}
          <div className="mt-12 flex flex-col items-center gap-2 border-t border-ligne pt-8 text-center text-[14px] text-nuit-400">{list.length ? `${list.length} annonce${list.length > 1 ? "s" : ""} affichée${list.length > 1 ? "s" : ""}.` : "Aucune annonce ne correspond."} Vous ne trouvez pas ?<Link to="/proposer" className="link">Publier une demande</Link></div>
          <FormDrawer open={!!assist.open} onClose={assist.close} title="Assistant KOINÉO" intro="Décrivez votre besoin en quelques mots. L'assistant prépare la demande et vous montre les prestataires qui correspondent." done="Voici les prestataires qui correspondent à votre besoin"
            onDone={(v) => setQ(v.quoi)} fields={[{ name: "quoi", label: "De quoi avez-vous besoin ?", required: true, placeholder: "Ex. un vidéaste pour un mariage" }, { name: "quand", label: "Pour quand ?", type: "date" }, { name: "ou", label: "Où ?", value: "Dijon" }, { name: "details", label: "Précisions", type: "textarea" }]} submit="Trouver des prestataires" />
        </div>
      </div>

      <AnimatePresence>
        {filters && (
          <motion.div className="fixed inset-0 z-[900] flex flex-col bg-white" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 34 }}>
            <div className="flex items-center justify-between border-b border-ligne px-5 py-4"><span className="font-semibold">Filtres</span><button onClick={() => setFilters(false)} aria-label="Fermer"><X className="h-5 w-5" /></button></div>
            <div className="flex-1 overflow-y-auto p-5">{Filters}</div>
            <div className="border-t border-ligne p-4"><button onClick={() => setFilters(false)} className="btn-primary w-full">Voir les {list.length} résultats</button></div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────────── DÉTAIL D'UNE ANNONCE ───────────── */
export function ListingDetail() {
  const { id } = useParams();
  const s = useSession();
  const l = LISTINGS.find((x) => x.id === id) ?? LISTINGS[0];
  const d = LISTING_DETAILS[l.id];
  const c = CATEGORIES.find((x) => x.slug === d.cat)!;
  const pro = PROS.find((p) => p.name.split(" ")[0] === l.seller.split(" ")[0]) ?? PROS[0];
  const favs = useSet("fav");
  const fav = favs.has(l.id);
  const gate = useGate();
  const rep = useDrawer<boolean>();
  const [sent, setSent] = useState(false);
  const gallery = [l.photo, c.photo, LISTINGS[(+l.id.slice(1) + 2) % LISTINGS.length].photo];

  return (
    <div className="wrap py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[12px] text-nuit-300"><Link to="/">Accueil</Link> / <Link to="/annonces">Marketplace</Link> / <Link to={`/annonces?cat=${c.slug}`}>{c.short}</Link> / <span className="text-nuit-500">{l.title}</span></nav>
      <div className="grid gap-10 lg:grid-cols-[1fr_380px] grid-cols-1 [&>*]:min-w-0">
        <div className="min-w-0">
          <div className="grid gap-2 sm:grid-cols-[2fr_1fr] grid-cols-1 [&>*]:min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded sm:row-span-2"><img src={gallery[0]} alt="" className="img-cover" /></div>
            <div className="hidden aspect-[4/3] overflow-hidden rounded sm:block"><img src={gallery[1]} alt="" className="img-cover" /></div>
            <div className="hidden aspect-[4/3] overflow-hidden rounded sm:block"><img src={gallery[2]} alt="" className="img-cover" /></div>
          </div>
          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <span className="tag bg-nuit-50 text-nuit-500">{c.label}</span>
              <h1 className="title mt-3 text-[26px] leading-tight sm:text-[32px]">{l.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-[14px] text-nuit-400"><Stars value={l.rating} reviews={l.reviews} /><span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{l.city}</span><span className="flex items-center gap-1"><Clock className="h-4 w-4" />{d.delay}</span></div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => gate(() => toast(favs.toggle(l.id) ? "Ajouté aux favoris" : "Retiré des favoris", "info"))} className="grid h-10 w-10 place-items-center border border-ligne hover:border-nuit-300" aria-label="Favori"><motion.span animate={{ scale: fav ? [1, 1.35, 1] : 1 }}><Heart className={`h-5 w-5 ${fav ? "fill-bordeaux text-bordeaux" : ""}`} /></motion.span></button>
              <button onClick={share} className="grid h-10 w-10 place-items-center border border-ligne hover:border-nuit-300" aria-label="Partager"><Share2 className="h-5 w-5" /></button>
            </div>
          </div>
          <section className="mt-8 border-t border-ligne pt-6">
            <h2 className="text-[18px] font-semibold">Description</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-nuit-500">{d.desc}</p>
            <h3 className="mt-6 text-[15px] font-semibold">Ce qui est inclus</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">{d.includes.map((x) => <li key={x} className="flex items-center gap-2 text-[14px] text-nuit-500"><Check className="h-4 w-4 text-ciel" />{x}</li>)}</ul>
          </section>
          <section className="mt-8 border-t border-ligne pt-6">
            <div className="flex items-end justify-between"><h2 className="text-[18px] font-semibold">Avis vérifiés ({l.reviews})</h2><span className="text-[12px] text-nuit-300">Avis liés à une prestation réalisée sur KOINÉO</span></div>
            {[["p-maria", "Maria", "Travail soigné, à l'écoute et dans les délais. Je recommande sans hésiter.", "il y a 2 semaines"], ["p-david", "David", "Très professionnel, communication claire du devis à la livraison.", "il y a 1 mois"], ["p-lea", "Léa", "Excellent contact, résultat au-delà de nos attentes pour l'église.", "il y a 2 mois"]].map(([p, n, t, w]) => (
              <div key={n} className="border-b border-ligne py-5"><div className="flex items-center gap-3"><Avatar src={`/img/${p}.jpg`} name={n} size={36} /><div><div className="text-[14px] font-medium">{n}</div><div className="text-[12px] text-nuit-300">{w}</div></div><span className="ml-auto"><Stars value={5} /></span></div><p className="mt-2 text-[14px] text-nuit-500">{t}</p></div>
            ))}
          </section>
        </div>

        <aside className="lg:sticky lg:top-[140px] lg:self-start">
          <div className="card p-6">
            <div className="text-[18px] font-semibold">Contacter {l.seller}</div><div className="text-[13px] text-nuit-400">Échangez directement avec le prestataire.</div>
            <div className="mt-5 grid gap-2">
              <label className="label">Date souhaitée</label>
              <div className="relative"><Calendar className="absolute left-3 top-3.5 h-4 w-4 text-nuit-300" /><input type="date" className="input pl-10" /></div>
              <label className="label mt-2">Votre besoin</label>
              <textarea rows={3} className="input resize-none" placeholder="Décrivez votre projet en quelques lignes…" />
            </div>
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-2 bg-ciel-50 px-4 py-3 text-[14px] text-ciel-700"><Check className="h-4 w-4" />Demande envoyée à {l.seller}.</motion.div>
              ) : (
                <motion.div key="b" className="mt-4 grid gap-2">
                  {s ? <button onClick={() => setSent(true)} className="btn-accent w-full">Demander un devis</button> : <Link to="/connexion" className="btn-accent w-full">Se connecter pour demander un devis</Link>}
                  <Link to={s ? "/messages" : "/connexion"} className="btn-ghost w-full"><MessageSquare className="h-4 w-4" />Contacter</Link>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-4 flex items-center gap-2 text-[12px] text-nuit-300"><ShieldCheck className="h-4 w-4 text-ciel" />Gratuit : aucun frais, la mise en relation est directe.</div>
          </div>
          <Link to={`/professionnels/${pro.id}`} onMouseMove={spot} className="spot card card-hover mt-4 flex items-center gap-4 p-5">
            <Avatar src={l.sellerPhoto} name={l.seller} size={56} />
            <div className="min-w-0 flex-1"><div className="flex items-center gap-1 font-medium">{l.seller} {l.verified && <Verified />}</div><div className="text-[13px] text-nuit-400">{pro.role}</div><div className="text-[12px] text-nuit-300">Répond en moins de 2 h</div></div>
            <ArrowRight className="h-4 w-4 text-nuit-300" />
          </Link>
          <button onClick={() => gate(() => rep.show(true))} className="mt-3 flex items-center gap-1.5 text-[12px] text-nuit-300 hover:text-bordeaux"><Flag className="h-3.5 w-3.5" />Signaler cette annonce</button>
        </aside>
      </div>
      <FormDrawer open={!!rep.open} onClose={rep.close} title="Signaler cette annonce" intro="Le signalement est confidentiel. L'équipe de modération l'examine rapidement." done="Merci, l'annonce a été signalée"
        fields={[{ name: "motif", label: "Motif", type: "select", options: ["Arnaque ou fraude", "Contenu trompeur", "Contraire à la charte", "Doublon", "Autre"] }, { name: "details", label: "Détails", type: "textarea" }]} submit="Signaler" />

      <section className="mt-16 border-t border-ligne pt-8">
        <h2 className="mb-6 text-[20px] font-semibold">Comparer avec d'autres prestataires</h2>
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">{LISTINGS.filter((x) => x.id !== l.id).slice(0, 4).map((x) => <ListingCard key={x.id} l={x} />)}</div>
      </section>
    </div>
  );
}

/* ───────────── TOUTES LES CATÉGORIES ───────────── */
export function Categories() {
  return (
    <>
      <PageTop crumbs={[["Catégories"]]} title="Toutes les catégories" subtitle="Douze catégories de services, proposées par des membres de la communauté." />
      <div className="wrap grid gap-px overflow-hidden py-10 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c, i) => {
          const I = CAT_ICON[c.slug];
          return (
            <Reveal key={c.slug} delay={(i % 3) * 0.05}>
              <div onMouseMove={spot} className="spot group m-1.5 border border-ligne p-6 transition hover:border-nuit-200">
                <div className="flex items-center gap-3"><I className="h-6 w-6 text-ciel-600" strokeWidth={1.5} /><Link to={`/annonces?cat=${c.slug}`} className="text-[17px] font-semibold hover:text-ciel-600">{c.label}</Link></div>
                <div className="mt-1 text-[13px] text-nuit-300">{c.count} prestataires</div>
                <ul className="mt-4 space-y-1.5">{c.subs.map((s) => <li key={s}><Link to={`/annonces?cat=${c.slug}&q=${encodeURIComponent(s)}`} className="text-[14px] text-nuit-500 hover:text-nuit">{s}</Link></li>)}</ul>
              </div>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}

/* ───────────── ANNUAIRE DES PROS ───────────── */
export function Pros() {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(12);
  const list = PROS.filter((p) => !q || (p.name + p.role + p.city + p.skills.join(" ")).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageTop crumbs={[["Professionnels"]]} title="Annuaire des professionnels" subtitle="Entrepreneurs, indépendants, prestataires et entreprises de la communauté.">
        <div className="mt-6 flex max-w-2xl border border-nuit-200 bg-white focus-within:border-ciel"><Search className="ml-4 h-5 w-5 self-center text-nuit-300" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, métier, compétence, ville…" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[14px] outline-none" /></div>
      </PageTop>
      <div className="wrap py-10">
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4">
          {list.slice(0, shown).map((p) => (
            <motion.div variants={rise} key={p.id}>
              <Link to={`/professionnels/${p.id}`} onMouseMove={spot} className="spot card card-hover group block h-full p-3.5 sm:p-5">
                <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-4"><Avatar src={p.photo} name={p.name} size={52} /><div className="min-w-0 max-w-full"><div className="flex items-center gap-1 font-medium">{p.name} {p.verified && <Verified />}</div><div className="truncate text-[13px] text-nuit-400">{p.role}</div><div className="flex items-center gap-1 text-[12px] text-nuit-300"><MapPin className="h-3 w-3" />{p.city}</div></div></div>
                <div className="mt-3 hidden flex-wrap gap-1.5 sm:mt-4 sm:flex">{p.skills.map((s) => <span key={s} className="tag bg-nuit-50 normal-case tracking-normal text-nuit-500">{s}</span>)}</div>
                <div className="mt-3 flex items-center justify-between border-t border-ligne pt-3 sm:mt-4 [&>span:last-child]:hidden sm:[&>span:last-child]:inline"><Stars value={p.rating} reviews={p.reviews} /><span className="text-[13px] font-medium text-ciel-600 transition group-hover:translate-x-0.5">Voir le profil →</span></div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
        {list.length > shown && <div className="mt-8 text-center"><button onClick={() => setShown((n) => n + 12)} className="btn-ghost">Voir plus de professionnels <span className="text-nuit-300">({list.length - shown})</span></button></div>}
      </div>
    </>
  );
}

/* ───────────── PROFIL PRO ───────────── */
export function ProProfile() {
  const { id } = useParams();
  const p = PROS.find((x) => x.id === id) ?? PROS[0];
  const [tab, setTab] = useState("Services");
  const listings = LISTINGS.filter((l) => l.seller.split(" ")[0] === p.name.split(" ")[0]);
  const follow = useSet("follow-pro");
  const gate = useGate();
  return (
    <>
      <div className="h-36 bg-nuit sm:h-44"><div className="h-full w-full opacity-30 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:40px_40px]" /></div>
      <div className="wrap">
        <div className="-mt-14 flex flex-col gap-5 border-b border-ligne pb-6 sm:flex-row sm:items-end">
          <Avatar src={p.photo} name={p.name} size={120} className="!ring-4 !ring-white" />
          <div className="flex-1">
            <h1 className="title flex items-center gap-2 text-[28px]">{p.name} {p.verified && <Verified className="!h-6 !w-6" />}</h1>
            <div className="text-nuit-400">{p.role} · {p.city}</div>
            <div className="mt-1 flex flex-wrap gap-4 text-[13px] text-nuit-400"><Stars value={p.rating} reviews={p.reviews} /><span>Membre depuis 2026</span><span>Répond en moins de 2 h</span></div>
          </div>
          <div className="flex gap-2"><Link to="/messages" className="btn-primary"><MessageSquare className="h-4 w-4" />Contacter</Link><button onClick={() => gate(() => toast(follow.toggle(p.id) ? `Vous suivez ${p.name}` : "Vous ne suivez plus ce professionnel", "info"))} className={follow.has(p.id) ? "btn-soft" : "btn-ghost"}>{follow.has(p.id) ? <><Check className="h-4 w-4" />Suivi</> : "Suivre"}</button></div>
        </div>
        <div className="flex gap-6 border-b border-ligne">
          {["Services", "Présentation", "Réalisations", "Avis"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative py-4 text-[14px] font-medium ${tab === t ? "text-nuit" : "text-nuit-300 hover:text-nuit"}`}>{t}{tab === t && <motion.span layoutId="pt" className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-bordeaux" />}</button>
          ))}
        </div>
        <div className="grid gap-10 py-8 lg:grid-cols-[1fr_320px] grid-cols-1 [&>*]:min-w-0">
          <div>
            {tab === "Services" && <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2">{(listings.length ? listings : LISTINGS.slice(0, 2)).map((l) => <ListingCard key={l.id} l={l} />)}</div>}
            {tab === "Présentation" && <p className="text-[15px] leading-relaxed text-nuit-500">{p.bio} Basé à {p.city}, j'interviens auprès des particuliers, des entreprises et des églises.</p>}
            {tab === "Réalisations" && <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{LISTINGS.slice(0, 6).map((l) => <div key={l.id} className="zoom-img aspect-square overflow-hidden rounded"><img src={l.photo} alt="" className="img-cover" /></div>)}</div>}
            {tab === "Avis" && <div className="text-[14px] text-nuit-400">{p.reviews} avis vérifiés · note moyenne {p.rating.toString().replace(".", ",")}/5</div>}
          </div>
          <aside className="space-y-6">
            <div><div className="mb-2 text-[13px] font-semibold">Compétences</div><div className="flex flex-wrap gap-1.5">{p.skills.map((s) => <span key={s} className="chip chip-off">{s}</span>)}</div></div>
            <div><div className="mb-2 text-[13px] font-semibold">Niveaux de confiance</div>{["Profil créé", "Identité vérifiée", "Professionnel vérifié"].map((t, i) => <div key={t} className="flex items-center gap-2 py-1 text-[14px] text-nuit-500"><Check className={`h-4 w-4 ${i < (p.verified ? 3 : 1) ? "text-ciel" : "text-nuit-200"}`} />{t}</div>)}</div>
          </aside>
        </div>
      </div>
    </>
  );
}
