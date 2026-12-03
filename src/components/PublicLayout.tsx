import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, Instagram, Facebook, Linkedin, Menu, X } from "lucide-react";
import { LogoMark } from "./Logo";

const LINKS = [
  { to: "/annonces", label: "Services" },
  { to: "/membres", label: "Professionnels" },
  { to: "/#carte", label: "KOINÉO Map" },
  { to: "/#eglises", label: "Églises" },
  { to: "/a-propos", label: "À propos" },
];

export function PublicNav() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = pathname === "/" && !scrolled;
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${overHero ? "bg-transparent" : "border-b border-nuit/[.06] bg-ivoire/85 backdrop-blur-xl"}`}>
        <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className={`grid h-9 w-9 place-items-center rounded-xl transition ${overHero ? "bg-ivoire" : ""}`}><LogoMark size={overHero ? 26 : 32} /></span>
            <span className={`text-[19px] font-extrabold tracking-[.1em] transition ${overHero ? "text-white" : "text-nuit"}`}>KOINÉO</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <NavLink key={l.label} to={l.to} className={`rounded-full px-4 py-2 text-[14px] font-medium transition ${overHero ? "text-white/80 hover:text-white" : "text-nuit-500 hover:text-nuit"}`}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/connexion" className={`hidden rounded-full px-4 py-2 text-[14px] font-semibold transition sm:block ${overHero ? "text-white" : "text-nuit"}`}>Se connecter</Link>
            <Link to="/inscription" className={`btn !px-5 !py-2.5 ${overHero ? "bg-white text-nuit hover:bg-ivoire" : "bg-nuit text-white hover:bg-nuit-500"}`}>Rejoindre</Link>
            <button onClick={() => setOpen(true)} className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${overHero ? "text-white" : "text-nuit"}`} aria-label="Menu"><Menu className="h-6 w-6" /></button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-ivoire px-6 pt-5 lg:hidden">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2"><LogoMark size={30} /><span className="text-[19px] font-extrabold tracking-[.1em]">KOINÉO</span></span>
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center" aria-label="Fermer"><X className="h-6 w-6" /></button>
            </div>
            <motion.nav initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }} className="mt-10 flex flex-col">
              {[...LINKS, { to: "/connexion", label: "Se connecter" }].map((l) => (
                <motion.div key={l.label} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}>
                  <Link to={l.to} onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-nuit/10 py-5 text-[26px] font-bold tracking-tight">{l.label}<ArrowRight className="h-5 w-5 text-nuit-300" /></Link>
                </motion.div>
              ))}
            </motion.nav>
            <Link to="/inscription" className="btn-primary mt-8 w-full !py-4">Rejoindre gratuitement</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Footer() {
  const cols = [
    ["Plateforme", [["Services", "/annonces"], ["Professionnels", "/membres"], ["KOINÉO Map", "/#carte"], ["Emploi", "/app/emploi"], ["Solidarité", "/app/solidarite"]]],
    ["Communauté", [["Églises & associations", "/#eglises"], ["Proposer un service", "/inscription"], ["Créer la page de mon église", "/inscription"]]],
    ["KOINÉO", [["À propos", "/a-propos"], ["Nous contacter", "/contact"], ["Confidentialité", "/a-propos#confidentialite"], ["Conditions d'utilisation", "/a-propos#cgu"]]],
  ] as const;
  return (
    <footer className="bg-nuit-950 text-white">
      <div className="mx-auto max-w-[1240px] px-5 pb-10 pt-20 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-ivoire"><LogoMark size={30} /></span><span className="text-[20px] font-extrabold tracking-[.1em]">KOINÉO</span></div>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/55">L'écosystème qui connecte la communauté chrétienne francophone : services, réseau professionnel, emploi, solidarité et églises.</p>
            <form onSubmit={(e) => e.preventDefault()} className="mt-7 flex max-w-sm gap-2 rounded-full bg-white/[.07] p-1.5 ring-1 ring-white/10">
              <input type="email" placeholder="Votre e-mail" className="min-w-0 flex-1 bg-transparent px-4 text-[14px] outline-none placeholder:text-white/35" />
              <button className="btn-gold !px-5 !py-2.5">S'abonner</button>
            </form>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {cols.map(([t, links]) => (
              <div key={t}>
                <div className="text-[12px] font-bold uppercase tracking-[.16em] text-or">{t}</div>
                <ul className="mt-4 space-y-3">{links.map(([l, h]) => <li key={l}><Link to={h} className="text-[14px] text-white/65 transition hover:text-white">{l}</Link></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-[13px] text-white/40 sm:flex-row">
          <span>© 2026 KOINÉO. Tous droits réservés.</span>
          <div className="flex gap-2">{[Instagram, Facebook, Linkedin].map((I, i) => <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-white/15 transition hover:bg-white/10" aria-label="Réseau social"><I className="h-4 w-4" /></a>)}</div>
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <div className="min-h-screen">
      <PublicNav />
      <main><Outlet /></main>
      <Footer />
    </div>
  );
}
