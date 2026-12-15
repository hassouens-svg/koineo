import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag, Store, Bell, Briefcase, ChevronDown, ChevronRight, CirclePlus, Heart, LayoutDashboard, LogOut, Mail, Menu, Search, Settings, Shield, User, X } from "lucide-react";
import { LogoMark } from "./Logo";
import { Avatar, Stars, Verified, ease } from "./ui";
import { CAT_ICON } from "./catIcons";
import { CATEGORIES, LISTINGS, LISTING_DETAILS, PROS } from "../data/mock";
import { signOut, useSession } from "../lib/session";
import { cartCount, useCart } from "../lib/shop";
import { useExamples } from "../lib/site";

export const POLES = [
  { to: "/annonces", label: "Marketplace" },
  { to: "/boutiques", label: "Boutiques" },
  { to: "/business", label: "Business" },
  { to: "/tremplin", label: "Tremplin" },
  { to: "/emploi", label: "Emploi" },
  { to: "/solidarite", label: "Solidarité" },
  { to: "/carte", label: "KOINÉO Map" },
  { to: "/eglises", label: "Églises" },
];

function splashDelay() {
  try { return sessionStorage.getItem("koineo-splash") || new URLSearchParams(location.search).has("nosplash") ? 0.1 : 2.5; } catch { return 0.1; }
}

function Brand() {
  const [k, setK] = useState(0);
  const [delay] = useState(splashDelay);
  return (
    <Link to="/" onMouseEnter={() => setK((x) => x + 1)} className="flex items-center gap-2.5" aria-label="KOINÉO — accueil">
      <span className="grid h-10 w-10 place-items-center rounded bg-white"><LogoMark key={k} size={30} animate live delay={k ? 0 : delay} /></span>
      <span className="leading-none">
        <span className="block text-[19px] font-semibold tracking-[.14em] text-white">KOINÉO</span>
        <span className="mt-1 hidden whitespace-nowrap text-[10px] tracking-[.06em] text-white/55 2xl:block">L'écosystème qui nous connecte</span>
      </span>
    </Link>
  );
}

function Action({ to, icon: I, label, badge, className = "" }: { to: string; icon: typeof Heart; label: string; badge?: number; className?: string }) {
  return (
    <Link to={to} className={`group relative flex flex-col items-center gap-1 px-3 text-white/85 transition hover:text-white ${className}`}>
      <span className="relative">
        <I className="h-[21px] w-[21px] transition-transform duration-300 group-hover:-translate-y-0.5" strokeWidth={1.6} />
        {!!badge && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-bordeaux px-1 text-[10px] font-semibold text-white">{badge}</span>}
      </span>
      <span className="whitespace-nowrap text-[12px] font-medium">{label}</span>
    </Link>
  );
}

function AccountMenu() {
  const s = useSession();
  const examples = useExamples();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  if (!s)
    return (
      <div className="flex items-center gap-2 pl-2">
        <Link to="/connexion" className="flex flex-col items-center gap-1 px-3 text-white/85 hover:text-white"><User className="h-[21px] w-[21px]" strokeWidth={1.6} /><span className="whitespace-nowrap text-[12px] font-medium">Se connecter</span></Link>
        <Link to="/inscription" className="btn-accent btn-sm ml-1 hidden 2xl:inline-flex">Rejoindre KOINÉO</Link>
      </div>
    );
  const items = [
    { to: "/mon-espace", icon: User, l: "Mon espace" },
    { to: "/mon-espace?tab=commandes", icon: ShoppingBag, l: "Mes commandes" },
    ...(examples ? [{ to: "/espace-pro", icon: Briefcase, l: "Espace professionnel" }] : []),
    { to: "/ma-boutique", icon: Store, l: "Ma boutique" },
    ...(examples ? [{ to: "/notifications", icon: Bell, l: "Notifications" }] : []),
    { to: "/aide", icon: Settings, l: "Aide" },
    { to: "/mon-espace?tab=confidentialite", icon: Settings, l: "Confidentialité" },
    ...(s.role === "admin" ? [{ to: "/admin", icon: Shield, l: "Administration" }] : []),
  ];
  return (
    <div className="relative pl-2" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button onClick={() => setOpen((o) => !o)} className="flex flex-col items-center gap-1 px-3 text-white">
        <Avatar src={s.photo} name={s.name} size={24} />
        <span className="flex items-center gap-0.5 text-[12px] font-medium">{s.first} <ChevronDown className="h-3 w-3" /></span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2 }} className="absolute right-0 top-full z-50 w-64 pt-3">
            <div className="overflow-hidden rounded border border-ligne bg-white text-nuit shadow-bar">
              <div className="flex items-center gap-3 border-b border-ligne p-4"><Avatar src={s.photo} name={s.name} size={40} /><div><div className="text-[14px] font-semibold">{s.name}</div><div className="text-[12px] text-nuit-300">{s.role === "admin" ? "Super administrateur" : s.role === "pro" ? "Compte professionnel" : "Membre"}</div></div></div>
              {items.map(({ to, icon: I, l }) => <Link key={l} to={to} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-[14px] hover:bg-nuit-50"><I className="h-4 w-4 text-nuit-300" />{l}</Link>)}
              <button onClick={() => { signOut(); nav("/"); }} className="flex w-full items-center gap-3 border-t border-ligne px-4 py-3 text-[14px] text-bordeaux hover:bg-bordeaux-50"><LogOut className="h-4 w-4" />Se déconnecter</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Menu déroulant d'une catégorie : sous-services + prestataires */
function Mega({ slug, onClose }: { slug: string; onClose: () => void }) {
  const c = CATEGORIES.find((x) => x.slug === slug)!;
  const I = CAT_ICON[slug];
  const listings = LISTINGS.filter((l) => LISTING_DETAILS[l.id]?.cat === slug);
  const pros = (listings.length ? PROS.filter((p) => listings.some((l) => l.seller.split(" ")[0] === p.name.split(" ")[0])) : []).concat(PROS).slice(0, 3);
  return (
    <motion.div key={slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="wrap grid grid-cols-12 gap-8 py-8">
      <div className="col-span-3 border-r border-ligne pr-8">
        <span className="icon-box h-11 w-11"><I className="h-5 w-5" strokeWidth={1.6} /></span>
        <div className="mt-4 text-[18px] font-semibold leading-snug">{c.label}</div>
        <div className="mt-1 text-[13px] text-nuit-300">{c.count} prestataires sur KOINÉO</div>
        <Link to={`/annonces?cat=${slug}`} onClick={onClose} className="link mt-5">Toute la catégorie <ChevronRight className="h-4 w-4" /></Link>
      </div>
      <div className="col-span-4">
        <div className="mb-3 text-[12px] font-semibold uppercase tracking-[.14em] text-nuit-300">Services</div>
        {c.subs.map((s, i) => (
          <motion.div key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i, duration: 0.3, ease }}>
            <Link to={`/annonces?cat=${slug}&q=${encodeURIComponent(s)}`} onClick={onClose} className="group flex items-center justify-between border-b border-ligne py-2.5 text-[14px] hover:text-ciel-600">
              {s}<ChevronRight className="h-4 w-4 -translate-x-2 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            </Link>
          </motion.div>
        ))}
      </div>
      <div className="col-span-5">
        <div className="mb-3 text-[12px] font-semibold uppercase tracking-[.14em] text-nuit-300">Prestataires recommandés</div>
        <div className="grid grid-cols-[1fr_150px] gap-5">
          <div>
            {pros.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + 0.05 * i }}>
                <Link to={`/professionnels/${p.id}`} onClick={onClose} className="flex items-center gap-3 rounded px-2 py-2 hover:bg-nuit-50">
                  <Avatar src={p.photo} name={p.name} size={38} />
                  <div className="min-w-0 flex-1"><div className="flex items-center gap-1 text-[14px] font-medium">{p.name} {p.verified && <Verified />}</div><div className="truncate text-[12px] text-nuit-300">{p.role} · {p.city}</div></div>
                  <Stars value={p.rating} />
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="relative overflow-hidden rounded"><img src={c.photo} alt="" className="img-cover absolute inset-0" /></div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Header() {
  const cart = useCart();
  const examples = useExamples();
  const s = useSession();
  const loc = useLocation();
  const nav = useNavigate();
  const [hover, setHover] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = useRef<number>();

  useEffect(() => { setMobile(false); setHover(null); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const f = () => setScrolled(scrollY > 40);
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  const enter = (slug: string) => { clearTimeout(t.current); t.current = window.setTimeout(() => setHover(slug), 90); };
  const leave = () => { clearTimeout(t.current); t.current = window.setTimeout(() => setHover(null), 120); };
  const guard = (to: string) => (s ? to : "/connexion");

  return (
    <header className="sticky top-0 z-[800]" onMouseLeave={leave}>
      {/* Barre principale */}
      <div className={`bg-nuit transition-[height] duration-300 ${scrolled ? "h-[62px]" : "h-[72px]"}`}>
        <div className="wrap flex h-full items-center gap-6">
          <Brand />
          <nav className="ml-2 hidden items-center gap-4 xl:flex 2xl:ml-4 2xl:gap-6">
            {POLES.map((p) => (
              <NavLink key={p.to} to={p.to} className={({ isActive }) => `u-line whitespace-nowrap text-[14px] font-medium transition ${isActive ? "on text-white" : "text-white/70 hover:text-white"}`}>{p.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto hidden items-center md:flex">
            {examples && <Action to="/recherche" icon={Search} label="Rechercher" className="hidden lg:flex" />}
            {examples && <Action to={guard("/favoris")} icon={Heart} label="Favoris" />}
            {examples && <Action to={guard("/messages")} icon={Mail} label="Messages" badge={s ? 3 : 0} />}
            <Action to="/panier" icon={ShoppingBag} label="Panier" badge={cartCount(cart)} />
            {examples ? <Action to={guard("/proposer")} icon={CirclePlus} label="Proposer" /> : <Action to={guard("/ma-boutique")} icon={Store} label="Vendre" />}
            <AccountMenu />
          </div>
          <div className="ml-auto flex items-center gap-1 md:ml-0 xl:hidden">
            {examples && <Link to="/recherche" className="grid h-10 w-10 place-items-center text-white md:hidden" aria-label="Rechercher"><Search className="h-5 w-5" /></Link>}
            <Link to="/panier" className="relative grid h-10 w-10 place-items-center text-white md:hidden" aria-label="Panier"><ShoppingBag className="h-5 w-5" />{!!cartCount(cart) && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bordeaux px-1 text-[10px] font-semibold">{cartCount(cart)}</span>}</Link>
            <button onClick={() => setMobile(true)} className="grid h-10 w-10 place-items-center text-white" aria-label="Menu"><Menu className="h-6 w-6" /></button>
          </div>
        </div>
      </div>

      {/* Barre des catégories : les services sont visibles tout de suite */}
      {examples && <div className="relative border-b border-ligne bg-white">
        <div className="wrap flex h-12 items-center gap-1 overflow-x-auto scrollbar-none xl:justify-between">
          {CATEGORIES.map((c) => (
            <button
              key={c.slug}
              onMouseEnter={() => enter(c.slug)}
              onClick={() => (matchMedia("(pointer: fine)").matches ? setHover(c.slug) : nav(`/annonces?cat=${c.slug}`))}
              className={`relative flex h-full shrink-0 items-center gap-0.5 whitespace-nowrap px-2 text-[13px] font-medium transition ${hover === c.slug ? "text-nuit" : "text-nuit-400 hover:text-nuit"}`}
            >
              {c.short}<ChevronDown className={`h-3 w-3 opacity-60 transition-transform duration-300 ${hover === c.slug ? "rotate-180" : ""}`} />
              {hover === c.slug && <motion.span layoutId="cat-ind" className="absolute inset-x-2 bottom-0 h-[2px] bg-bordeaux" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {hover && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }}
              className="absolute inset-x-0 top-full hidden border-b border-ligne bg-white shadow-bar md:block"
              onMouseEnter={() => clearTimeout(t.current)} onMouseLeave={leave}
            >
              <Mega slug={hover} onClose={() => setHover(null)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>}

      {/* Menu mobile */}
      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[950] flex flex-col bg-white sm:left-auto sm:w-[440px] sm:shadow-bar" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 34 }}>
            <div className="flex h-[72px] items-center justify-between bg-nuit px-4"><Brand /><button onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center text-white" aria-label="Fermer"><X className="h-6 w-6" /></button></div>
            <div className="flex-1 overflow-y-auto px-5 py-6">
              {s ? (
                <Link to="/mon-espace" className="mb-6 flex items-center gap-3 rounded border border-ligne p-3"><Avatar src={s.photo} name={s.name} size={44} /><div><div className="font-semibold">{s.name}</div><div className="text-[13px] text-ciel-600">Mon espace</div></div></Link>
              ) : (
                <div className="mb-6 grid grid-cols-2 gap-2"><Link to="/connexion" className="btn-ghost">Se connecter</Link><Link to="/inscription" className="btn-accent">Rejoindre</Link></div>
              )}
              <div className="mb-2 text-[12px] font-semibold uppercase tracking-[.14em] text-nuit-300">Les pôles</div>
              {POLES.map((p, i) => (
                <motion.div key={p.to} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                  <Link to={p.to} className="flex items-center justify-between border-b border-ligne py-3.5 text-[17px] font-medium">{p.label}<ChevronRight className="h-4 w-4 text-nuit-300" /></Link>
                </motion.div>
              ))}
              {examples && <><div className="mb-2 mt-8 text-[12px] font-semibold uppercase tracking-[.14em] text-nuit-300">Catégories de services</div>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((c) => { const I = CAT_ICON[c.slug]; return <Link key={c.slug} to={`/annonces?cat=${c.slug}`} className="flex items-center gap-2 rounded border border-ligne px-3 py-2.5 text-[14px]"><I className="h-4 w-4 text-ciel-600" strokeWidth={1.6} />{c.short}</Link>; })}
              </div></>}
              <div className="mt-8 grid gap-2">
                {examples && <Link to={guard("/proposer")} className="btn-primary"><CirclePlus className="h-4 w-4" /> Proposer un service</Link>}
                <Link to={guard("/ma-boutique")} className="btn-ghost"><Store className="h-4 w-4" /> Ma boutique</Link>
                <Link to="/aide" className="btn-ghost">Aide et questions fréquentes</Link>
                {s?.role === "admin" && <Link to="/admin" className="btn-ghost"><LayoutDashboard className="h-4 w-4" /> Administration</Link>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
