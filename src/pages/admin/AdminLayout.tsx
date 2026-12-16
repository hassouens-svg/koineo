import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Handshake, HeartHandshake, Megaphone, Rocket, ShoppingBag } from "lucide-react";
import { useExamples } from "../../lib/site";
import { Activity, BadgeCheck, BarChart3, Bell, Building2, Church, ExternalLink, FileText, Flag, FolderTree, Gauge, Globe2, KeyRound, LayoutList, Menu, MessagesSquare, ScrollText, Search, Settings, ShieldAlert, Shield, Users, UserCheck, X } from "lucide-react";
import { LogoMark } from "../../components/Logo";
import { Avatar } from "../../components/ui";
import { signIn, useSession } from "../../lib/session";

export const ADMIN_NAV: [string, [string, string, typeof Gauge, number?][]][] = [
  ["Pilotage", [["lancement", "Lancement", Rocket], ["", "Tableau de bord", Gauge], ["statistiques", "Statistiques", BarChart3], ["boutiques", "Boutiques et paiements", ShoppingBag]]],
  ["Comptes", [["utilisateurs", "Utilisateurs", Users], ["professionnels", "Professionnels", UserCheck], ["verifications", "Vérifications", BadgeCheck, 6], ["entreprises", "Entreprises", Building2], ["structures", "Églises et associations", Church]]],
  ["Contenus", [["annonces", "Annonces", LayoutList, 4], ["publications", "Publications", MessagesSquare], ["tremplin", "Projets Tremplin", Handshake], ["solidarite", "Solidarité", HeartHandshake], ["signalements", "Signalements", Flag], ["editorial", "Contenus éditoriaux", FileText], ["popups", "Pop-ups", Megaphone], ["categories", "Catégories", FolderTree]]],
  ["Plateforme", [["zones", "Pays et villes", Globe2], ["suspect", "Activités suspectes", ShieldAlert, 3], ["roles", "Rôles et accès", KeyRound], ["journal", "Journal d'administration", ScrollText], ["parametres", "Paramètres", Settings]]],
];

const REAL = ["lancement", "boutiques", "tremplin", "solidarite", "signalements", "popups"];
function Side({ onNav }: { onNav?: () => void }) {
  const examples = useExamples();
  const nav = examples ? ADMIN_NAV : ADMIN_NAV.map(([g, items]) => [g, items.filter(([to]) => REAL.includes(to))] as (typeof ADMIN_NAV)[number]).filter(([, items]) => items.length);
  return (
    <div className="flex h-full flex-col bg-nuit-900 text-white">
      <Link to="/admin" className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4" onClick={onNav}>
        <span className="grid h-9 w-9 place-items-center rounded bg-white"><LogoMark size={26} /></span>
        <span><span className="block text-[15px] font-semibold tracking-[.14em]">KOINÉO</span><span className="block text-[10px] uppercase tracking-[.16em] text-ciel-300">Back-office</span></span>
      </Link>
      <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-none">
        {nav.map(([g, items]) => (
          <div key={g} className="mb-5">
            <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[.18em] text-white/35">{g}</div>
            {items.map(([to, l, I, n]) => (
              <NavLink key={to} to={`/admin${to ? "/" + to : ""}`} end={!to} onClick={onNav} className={({ isActive }) => `relative flex items-center gap-3 rounded px-2.5 py-2 text-[13px] transition ${isActive ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"}`}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="adm-ind" className="absolute inset-y-1.5 left-0 w-[3px] bg-ciel" />}
                    <I className="h-4 w-4" strokeWidth={1.7} />{l}
                    {n ? <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-sm bg-bordeaux px-1 text-[10px] font-semibold">{n}</span> : null}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <Link to="/" className="flex items-center gap-2 border-t border-white/10 px-5 py-3.5 text-[12px] text-white/55 hover:text-white"><ExternalLink className="h-4 w-4" />Voir le site</Link>
    </div>
  );
}

export default function AdminLayout() {
  const s = useSession();
  const loc = useLocation();
  const [mob, setMob] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

  if (s?.role !== "admin")
    return (
      <div className="grid min-h-screen place-items-center bg-nuit-50 p-6">
        <div className="w-full max-w-md border border-ligne bg-white p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-nuit" strokeWidth={1.4} />
          <h1 className="title mt-4 text-[22px]">Accès réservé aux administrateurs</h1>
          <p className="mt-2 text-[14px] text-nuit-400">Super administrateur, modérateur, gestionnaire professionnel ou gestionnaire de communauté.</p>
          <button onClick={() => signIn("admin")} className="btn-primary mt-6 w-full">Ouvrir en démo (super administrateur)</button>
          <Link to="/connexion?next=/admin" className="link mt-4 justify-center">Se connecter avec un compte administrateur</Link>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] lg:block"><Side /></aside>
      <AnimatePresence>
        {mob && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-nuit-950/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMob(false)} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-[260px] lg:hidden" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", stiffness: 320, damping: 34 }}><Side onNav={() => setMob(false)} /></motion.aside>
          </>
        )}
      </AnimatePresence>
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[60px] items-center gap-3 border-b border-ligne bg-white px-4 sm:px-6">
          <button onClick={() => setMob(true)} className="grid h-9 w-9 place-items-center lg:hidden" aria-label="Menu">{mob ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <div className="flex max-w-md flex-1 items-center gap-2 border border-ligne bg-nuit-50/60 px-3"><Search className="h-4 w-4 text-nuit-300" /><input placeholder="Rechercher un membre, une annonce, une transaction…" className="w-full bg-transparent py-2 text-[13px] outline-none" /><kbd className="hidden border border-ligne bg-white px-1.5 text-[10px] text-nuit-300 sm:block">⌘K</kbd></div>
          <div className="ml-auto flex items-center gap-4">
            <span className="hidden items-center gap-1.5 text-[12px] text-nuit-400 md:flex"><Activity className="h-3.5 w-3.5 text-ciel" />Tous les systèmes opérationnels</span>
            <button className="relative grid h-9 w-9 place-items-center text-nuit-400 hover:text-nuit" aria-label="Alertes"><Bell className="h-5 w-5" /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-bordeaux" /></button>
            <div className="flex items-center gap-2.5 border-l border-ligne pl-4"><Avatar src={s.photo} name={s.name} size={32} /><div className="hidden leading-tight sm:block"><div className="text-[13px] font-medium">{s.name}</div><div className="text-[11px] text-ciel-700">Super administrateur</div></div></div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
