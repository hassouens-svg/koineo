import { toast } from "../lib/demo";
import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import Header, { POLES } from "./Header";
import { LogoMark } from "./Logo";
import PopupHost from "./Popup";
import { CATEGORIES } from "../data/mock";
import { useExamples } from "../lib/site";
import { supabase } from "../lib/supabase";
import { useBareFlag } from "../lib/bare";

export function Footer() {
  const examples = useExamples();
  const cols: [string, [string, string][]][] = [
    ["Les pôles", POLES.map((p) => [p.label, p.to])],
    examples ? ["Services", CATEGORIES.slice(0, 6).map((c) => [c.short, `/annonces?cat=${c.slug}`])] : ["Marketplace", [["Produits et prestations", "/marketplace"], ["Les boutiques", "/marketplace?tab=boutiques"], ["Ouvrir ma boutique", "/ma-boutique"], ["Donner un objet", "/solidarite"], ["Mon panier", "/panier"], ["Mes commandes", "/mon-espace?tab=commandes"]]],
    ["KOINÉO", [["La vision", "/a-propos"], ["Événements", "/evenements"], ["Entreprises", "/entreprises"], ["KOINÉO Tremplin", "/tremplin"], ["Aide et FAQ", "/aide"], ["Nous contacter", "/contact"], ...(examples ? [["Proposer un service", "/proposer"] as [string, string]] : []), ["Créer la page de mon église", "/inscription"]]],
    ["Informations", [["Confidentialité et RGPD", "/legal#confidentialite"], ["Conditions d'utilisation", "/legal#cgu"], ["Mentions légales", "/legal#mentions"], ["Charte de la communauté", "/legal#charte"]]],
  ];
  return (
    <footer className="bg-nuit text-white">
      <div className="wrap grid gap-8 py-10 sm:gap-12 sm:py-16 lg:grid-cols-[1.2fr_2.4fr] grid-cols-1 [&>*]:min-w-0">
        <div>
          <div className="flex items-center gap-2.5"><span className="grid h-10 w-10 place-items-center rounded bg-white"><LogoMark size={30} /></span><span className="text-[19px] font-semibold tracking-[.14em]">KOINÉO</span></div>
          <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-white/60">Le nom s'inspire de <em>Koinonia</em>, un terme grec associé à la communion, au partage et à la fraternité.</p>
          <form onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget as HTMLFormElement; const email = (new FormData(f).get("email") as string || "").trim(); const { error } = supabase ? await supabase.from("contact_messages").insert({ name: "Newsletter", email, subject: "Newsletter", message: "Inscription à la newsletter" }) : { error: null }; if (error) { toast("Inscription impossible pour le moment", "error"); return; } f.reset(); toast("Inscription à la newsletter confirmée"); }} className="mt-6 flex max-w-xs border border-white/20">
            <input name="email" type="email" required placeholder="Votre adresse e-mail" className="min-w-0 flex-1 bg-transparent px-3.5 py-3 text-[13px] outline-none placeholder:text-white/40" />
            <button className="bg-ciel px-4 text-[13px] font-medium transition hover:bg-ciel-600">S'inscrire</button>
          </form>
          {examples && <div className="mt-6 flex gap-2">{[Instagram, Facebook, Linkedin, Youtube].map((I, i) => <a key={i} href="#" className="grid h-9 w-9 place-items-center border border-white/15 transition hover:border-white/50" aria-label="Réseau social"><I className="h-4 w-4" /></a>)}</div>}
        </div>
        {/* Sur téléphone : rubriques repliables, pour ne pas faire défiler 30 liens */}
        <div className="divide-y divide-white/10 border-y border-white/10 sm:hidden">
          {cols.map(([t, links]) => (
            <details key={t} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-[12px] font-semibold uppercase tracking-[.16em] text-ciel-300">{t}<span className="text-[18px] font-light text-white/60 transition group-open:rotate-45">+</span></summary>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 pb-4">{links.map(([l, h]) => <li key={l}><Link to={h} className="text-[14px] text-white/70">{l}</Link></li>)}</ul>
            </details>
          ))}
        </div>
        <div className="hidden grid-cols-4 gap-8 sm:grid">
          {cols.map(([t, links]) => (
            <div key={t}>
              <div className="text-[12px] font-semibold uppercase tracking-[.16em] text-ciel-300">{t}</div>
              <ul className="mt-4 space-y-2.5">{links.map(([l, h]) => <li key={l}><Link to={h} className="text-[14px] text-white/65 transition hover:text-white">{l}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col items-center justify-between gap-2 py-6 text-[12px] text-white/45 sm:flex-row">
          <span>© 2026 KOINÉO — L'écosystème qui nous connecte.</span>
          <span>France · Belgique · Suisse · Afrique francophone · Canada francophone</span>
        </div>
      </div>
    </footer>
  );
}

export default function SiteLayout({ footer = true }: { footer?: boolean }) {
  const { pathname, hash, search } = useLocation();
  const apercu = new URLSearchParams(search).has("apercu");
  const bare = useBareFlag();
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 50);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  // Aperçu du site d'un vendeur (dans l'éditeur « Mon site ») : la page seule, sans le cadre KOINÉO.
  if (apercu) return <main className="min-h-screen bg-white"><Outlet /></main>;
  return (
    <div className="flex min-h-screen flex-col">
      {!bare && <Header />}
      <main className="flex-1"><Outlet /></main>
      {footer && !bare && <Footer />}
      {!bare && <PopupHost />}
    </div>
  );
}

