import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag, Store, Bell, Briefcase, ChevronDown, ChevronRight, CirclePlus, Heart, LayoutDashboard, LogOut, Mail, Menu, Search, Settings, Shield, User, X } from "lucide-react";
import { LogoMark } from "./Logo";
import { Avatar } from "./ui";
import { CAT_ICON } from "./catIcons";
import { CATEGORIES } from "../data/mock";
import { signOut, useSession } from "../lib/session";
import { cartCount, useCart } from "../lib/shop";
import { useExamples } from "../lib/site";

export const POLES = [
  { to: "/marketplace", label: "Marketplace" },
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

function Brand({ dark }: { dark?: boolean }) {
  const [k, setK] = useState(0);
  const [delay] = useState(splashDelay);
  return (
    <Link to="/" onMouseEnter={() => setK((x) => x + 1)} className="flex items-center gap-2.5" aria-label="KOINÉO — accueil">
      <span className={`grid h-9 w-9 place-items-center rounded ${dark ? "bg-white" : "bg-nuit-50"}`}><LogoMark key={k} size={28} animate live delay={k ? 0 : delay} /></span>
      <span className="leading-none">
        <span className={`block text-[18px] font-semibold tracking-[.14em] ${dark ? "text-white" : "text-nuit"}`}>KOINÉO</span>
        <span className={`mt-1 hidden whitespace-nowrap text-[10px] tracking-[.04em] xl:block ${dark ? "text-white/55" : "text-nuit-300"}`}>L'écosystème qui nous connecte</span>
      </span>
    </Link>
  );
}

function Action({ to, icon: I, label, badge, className = "" }: { to: string; icon: typeof Heart; label: string; badge?: number; className?: string }) {
  return (
    <Link to={to} title={label} aria-label={label} className={`relative grid h-10 w-10 place-items-center rounded-full text-nuit-500 transition hover:bg-nuit-50 hover:text-nuit ${className}`}>
      <I className="h-[20px] w-[20px]" strokeWidth={1.7} />
      {!!badge && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bordeaux px-1 text-[10px] font-semibold text-white">{badge}</span>}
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
      <div className="flex items-center gap-2 pl-3">
        <Link to="/connexion" className="whitespace-nowrap px-3 py-2 text-[14px] font-medium text-nuit hover:text-bordeaux">Se connecter</Link>
        <Link to="/inscription" className="btn-primary btn-sm whitespace-nowrap">S'inscrire</Link>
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
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full border border-ligne py-1 pl-1 pr-3 text-nuit transition hover:shadow-sm">
        <Avatar src={s.photo} name={s.name} size={30} />
        <span className="flex items-center gap-1 text-[14px] font-medium">{s.first} <ChevronDown className="h-3.5 w-3.5" /></span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2 }} className="absolute right-0 top-full z-50 w-64 pt-2">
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

export default function Header() {
  const cart = useCart();
  const examples = useExamples();
  const s = useSession();
  const loc = useLocation();
  const nav = useNavigate();
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setMobile(false); }, [loc.pathname, loc.search]);
  useEffect(() => {
    const f = () => setScrolled(scrollY > 40);
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  const guard = (to: string) => (s ? to : "/connexion");

  return (
    <header className={`sticky top-0 z-[800] bg-white transition-shadow ${scrolled ? "shadow-[0_1px_12px_rgba(24,43,69,.08)]" : ""}`}>
      {/* Barre principale */}
      <div className="border-b border-ligne">
        <div className="wrap flex h-16 items-center gap-4 lg:h-[72px] lg:gap-8">
          <Brand />
          <form onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get("q") || "").trim(); nav(q ? `/marketplace?q=${encodeURIComponent(q)}` : "/marketplace"); }} className="hidden max-w-xl flex-1 items-center rounded-full border border-nuit-200 bg-white pl-4 transition focus-within:border-nuit focus-within:shadow-sm lg:flex">
            <Search className="h-4 w-4 shrink-0 text-nuit-300" />
            <input name="q" placeholder="Un service, un produit, une boutique…" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[14px] outline-none placeholder:text-nuit-300" />
            <button className="m-1 rounded-full bg-nuit px-4 py-1.5 text-[13px] font-medium text-white hover:bg-nuit-600">Rechercher</button>
          </form>
          <div className="ml-auto hidden items-center gap-1 md:flex">
            <Link to={guard("/ma-boutique")} className="mr-2 whitespace-nowrap px-2 text-[14px] font-medium text-nuit hover:text-bordeaux">Vendre sur KOINÉO</Link>
            {examples && <Action to={guard("/favoris")} icon={Heart} label="Favoris" />}
            {s && <Action to="/echanges" icon={Mail} label="Mes échanges" />}
            <Action to="/panier" icon={ShoppingBag} label="Panier" badge={cartCount(cart)} />
            <AccountMenu />
          </div>
          <div className="ml-auto flex items-center md:hidden">
            <Link to="/marketplace" className="grid h-10 w-10 place-items-center text-nuit" aria-label="Rechercher"><Search className="h-5 w-5" /></Link>
            <Link to="/panier" className="relative grid h-10 w-10 place-items-center text-nuit" aria-label="Panier"><ShoppingBag className="h-5 w-5" />{!!cartCount(cart) && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bordeaux px-1 text-[10px] font-semibold text-white">{cartCount(cart)}</span>}</Link>
            <button onClick={() => setMobile(true)} className="grid h-10 w-10 place-items-center text-nuit" aria-label="Menu"><Menu className="h-6 w-6" /></button>
          </div>
        </div>
      </div>
      {/* Les rubriques */}
      <nav className="hidden border-b border-ligne md:block" aria-label="Rubriques">
        <div className="wrap flex h-11 items-center gap-6 overflow-x-auto scrollbar-none">
          {POLES.map((p) => (
            <NavLink key={p.to} to={p.to} className={({ isActive }) => `relative flex h-full shrink-0 items-center whitespace-nowrap text-[14px] transition ${isActive ? "font-semibold text-nuit after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-bordeaux" : "text-nuit-400 hover:text-nuit"}`}>{p.label}</NavLink>
          ))}
          <Link to="/aide" className="ml-auto shrink-0 text-[13px] text-nuit-400 hover:text-nuit">Aide</Link>
        </div>
      </nav>

      {/* Menu mobile */}
      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[950] flex flex-col bg-white sm:left-auto sm:w-[440px] sm:shadow-bar" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 34 }}>
            <div className="flex h-16 items-center justify-between border-b border-ligne px-4"><Brand /><button onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center text-nuit" aria-label="Fermer"><X className="h-6 w-6" /></button></div>
            <div className="flex-1 overflow-y-auto px-5 py-6">
              {s ? (
                <Link to="/mon-espace" className="mb-6 flex items-center gap-3 rounded border border-ligne p-3"><Avatar src={s.photo} name={s.name} size={44} /><div><div className="font-semibold">{s.name}</div><div className="text-[13px] text-ciel-600">Mon espace</div></div></Link>
              ) : (
                <div className="mb-6 grid grid-cols-2 gap-2"><Link to="/connexion" className="btn-ghost">Se connecter</Link><Link to="/inscription" className="btn-accent">Rejoindre</Link></div>
              )}
              <form onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get("q") || "").trim(); nav(q ? `/marketplace?q=${encodeURIComponent(q)}` : "/marketplace"); }} className="mb-6 flex items-center rounded-full border border-nuit-200 pl-4"><Search className="h-4 w-4 text-nuit-300" /><input name="q" placeholder="Un service, un produit…" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[15px] outline-none" /></form>
              <div className="mb-2 text-[12px] font-semibold uppercase tracking-[.14em] text-nuit-300">Les rubriques</div>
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
                <Link to={guard("/ma-boutique")} className="btn-primary"><Store className="h-4 w-4" /> Vendre sur KOINÉO</Link>
                {s && <Link to="/echanges" className="btn-ghost"><Mail className="h-4 w-4" /> Mes échanges</Link>}
                {s && <Link to="/mon-espace?tab=commandes" className="btn-ghost"><ShoppingBag className="h-4 w-4" /> Mes commandes</Link>}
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
