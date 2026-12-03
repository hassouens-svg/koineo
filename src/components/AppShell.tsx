import { AnimatePresence, motion } from "framer-motion";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, Briefcase, Building2, Church, HandHeart, Home, LogOut, Map, MessageCircle, Plus, Search, ShoppingBag, UserRound } from "lucide-react";
import { LogoMark } from "./Logo";
import { Avatar } from "./ui";
import { isDemo } from "../lib/supabase";
import { ME } from "../data/mock";

export const NAV = [
  { to: "/app", label: "Accueil", icon: Home },
  { to: "/app/map", label: "KOINÉO Map", icon: Map },
  { to: "/app/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/app/business", label: "Business", icon: Building2 },
  { to: "/app/emploi", label: "Emploi", icon: Briefcase },
  { to: "/app/solidarite", label: "Solidarité", icon: HandHeart },
  { to: "/app/eglises", label: "Églises", icon: Church },
];
const NAV2 = [
  { to: "/app/messages", label: "Messages", icon: MessageCircle, badge: 3 },
  { to: "/app/notifications", label: "Notifications", icon: Bell, badge: 5 },
  { to: "/app/moi", label: "Mon espace", icon: UserRound },
];
const TABS = [
  { to: "/app", label: "Accueil", icon: Home },
  { to: "/app/marketplace", label: "Explorer", icon: ShoppingBag },
  { to: "/app/map", label: "Carte", icon: Map, center: true },
  { to: "/app/messages", label: "Messages", icon: MessageCircle },
  { to: "/app/moi", label: "Profil", icon: UserRound },
];

function Item({ to, label, icon: Icon, badge }: { to: string; label: string; icon: typeof Home; badge?: number }) {
  return (
    <NavLink to={to} end={to === "/app"}>
      {({ isActive }) => (
        <span className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition ${isActive ? "text-white" : "text-nuit-500 hover:bg-ivoire hover:text-nuit"}`}>
          {isActive && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl bg-nuit" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          <Icon className="relative h-[19px] w-[19px]" strokeWidth={1.9} />
          <span className="relative flex-1">{label}</span>
          {badge && <span className={`relative grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold ${isActive ? "bg-white text-nuit" : "bg-bordeaux text-white"}`}>{badge}</span>}
        </span>
      )}
    </NavLink>
  );
}

export default function AppShell() {
  const loc = useLocation();
  const nav = useNavigate();
  const fullBleed = loc.pathname === "/app/map";

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col border-r border-nuit/[.07] bg-white lg:flex">
        <Link to="/" className="flex items-center gap-2.5 px-6 pb-7 pt-7">
          <LogoMark size={32} />
          <span className="text-[19px] font-extrabold tracking-[.1em]">KOINÉO</span>
        </Link>
        <div className="px-3"><button onClick={() => nav("/app/marketplace")} className="btn-primary mb-6 w-full !rounded-xl !py-2.5"><Plus className="h-4 w-4" /> Publier</button></div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 scrollbar-none">
          {NAV.map((n) => <Item key={n.to} {...n} />)}
          <div className="mx-3 my-4 h-px bg-nuit/[.07]" />
          {NAV2.map((n) => <Item key={n.to} {...n} />)}
        </nav>
        <div className="m-3 rounded-2xl bg-ivoire p-4">
          <div className="text-[13px] font-bold">Accès fondateur</div>
          <p className="mt-0.5 text-[12px] leading-relaxed text-nuit-300">Toutes les fonctionnalités sont gratuites pendant le lancement.</p>
        </div>
        <div className="flex items-center gap-3 border-t border-nuit/[.07] px-5 py-4">
          <Avatar src={ME.photo} name={ME.name} size={38} />
          <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-bold">{ME.name}</div><div className="text-[12px] text-nuit-300">{isDemo ? "Mode démo" : "Connecté"} · {ME.city}</div></div>
          <Link to="/" className="text-nuit-300 hover:text-nuit" aria-label="Déconnexion"><LogOut className="h-4 w-4" /></Link>
        </div>
      </aside>

      {!fullBleed && (
        <header className="sticky top-0 z-30 border-b border-nuit/[.06] bg-ivoire/85 backdrop-blur-xl lg:pl-[256px]">
          <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-3 px-4 sm:px-6 lg:px-10">
            <Link to="/" className="flex items-center gap-2 lg:hidden"><LogoMark size={28} /><span className="text-[17px] font-extrabold tracking-[.1em]">KOINÉO</span></Link>
            <button onClick={() => nav("/app/marketplace")} className="ml-auto hidden h-10 w-full max-w-md items-center gap-3 rounded-full bg-white px-4 text-[14px] text-nuit-300 ring-1 ring-nuit/[.08] transition hover:ring-nuit/20 sm:flex lg:ml-0">
              <Search className="h-4 w-4" /> Rechercher une personne, un service, une église…
              <kbd className="ml-auto rounded-md bg-ivoire px-1.5 py-0.5 text-[11px] font-semibold">⌘K</kbd>
            </button>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={() => nav("/app/marketplace")} className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-nuit/[.08] sm:hidden" aria-label="Rechercher"><Search className="h-[18px] w-[18px]" /></button>
              <NavLink to="/app/notifications" className="relative grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-nuit/[.08]" aria-label="Notifications"><Bell className="h-[18px] w-[18px]" /><span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-bordeaux ring-2 ring-white" /></NavLink>
              <NavLink to="/app/moi" className="hidden lg:block"><Avatar src={ME.photo} name={ME.name} size={40} /></NavLink>
            </div>
          </div>
        </header>
      )}

      <main className="lg:pl-[256px]">
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className={fullBleed ? "" : "mx-auto max-w-[1180px] px-4 pb-32 pt-8 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10"}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-nuit/[.07] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-md items-end justify-around px-2 pb-2 pt-1.5">
          {TABS.map(({ to, label, icon: Icon, center }) => (
            <NavLink key={to} to={to} end={to === "/app"} className="flex flex-1 flex-col items-center">
              {({ isActive }) => center ? (
                <span className="-mt-6 flex flex-col items-center">
                  <span className={`grid h-14 w-14 place-items-center rounded-full text-white shadow-glow ring-4 ring-white transition ${isActive ? "bg-bordeaux" : "bg-nuit"}`}><Icon className="h-6 w-6" strokeWidth={2} /></span>
                  <span className={`mt-0.5 text-[11px] font-semibold ${isActive ? "text-nuit" : "text-nuit-300"}`}>{label}</span>
                </span>
              ) : (
                <span className="flex flex-col items-center gap-0.5 py-1">
                  <Icon className={`h-[23px] w-[23px] transition ${isActive ? "text-nuit" : "text-nuit-300"}`} strokeWidth={isActive ? 2.3 : 1.8} />
                  <span className={`text-[11px] font-semibold ${isActive ? "text-nuit" : "text-nuit-300"}`}>{label}</span>
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
