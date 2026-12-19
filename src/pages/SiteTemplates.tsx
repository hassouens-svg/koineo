import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUp, BadgeCheck, Check, ChevronDown, Clock, Eye, ImagePlus, Loader2, MapPin, Monitor, Package, Plus, Search, Share2, ShieldCheck, ShoppingBag, Smartphone, Sparkles, Star, Trash2, Truck, X,
} from "lucide-react";
import { ReportButton } from "../components/Report";
import { Toggle } from "../components/ui";
import { catLabel } from "../data/vitrine";
import { toast } from "../lib/demo";
import { useSession } from "../lib/session";
import { useBarePage } from "../lib/bare";
import { supabase } from "../lib/supabase";
import {
  CONTACT_RULE, PLACE, addToCart, avgRating, cartCount, dbError, eur, hasContact, notify, share, shopLink, uploadPhoto, useCart,
  type Product, type Review, type Shop, type SiteConfig, type SiteSections, type SiteTemplate,
} from "../lib/shop";

/* ───────────── Les modèles ───────────── */
type Font = NonNullable<SiteConfig["font"]>;
export const TEMPLATES: { key: SiteTemplate; name: string; for: string; desc: string; accent: string; font: Font; dark?: boolean }[] = [
  { key: "simple", name: "Page simple", for: "Pour démarrer", desc: "Votre page KOINÉO classique : claire, rapide, efficace.", accent: "#182B45", font: "moderne" },
  { key: "elegance", name: "Élégance", for: "Beauté, mode, bien-être, mariage", desc: "Grande photo plein écran, titres raffinés, carte des prestations façon salon.", accent: "#8E5A4F", font: "elegante" },
  { key: "atelier", name: "Atelier", for: "Artisans, travaux, services, cours", desc: "Inspire confiance : savoir-faire, étapes, réalisations et avis en avant.", accent: "#1F6F8B", font: "moderne" },
  { key: "gourmand", name: "Gourmand", for: "Traiteur, pâtisserie, épicerie, restauration", desc: "Ambiance chaleureuse : « La carte », grandes photos, horaires et retrait.", accent: "#B4452F", font: "elegante" },
  { key: "studio", name: "Studio", for: "Photo, vidéo, musique, design, créatifs", desc: "Fond sombre, grande typographie, portfolio en premier.", accent: "#C7A66A", font: "studio", dark: true },
  { key: "conseil", name: "Expert", for: "Coachs, consultants, formateurs, juristes, comptables", desc: "Sérieux et rassurant : formules claires façon tarifs, parcours en étapes, avis en avant.", accent: "#1F3A5F", font: "moderne" },
  { key: "sante", name: "Sérénité", for: "Bien-être, massage, soins, thérapeutes, sport", desc: "Douceur et calme : grands espaces, tons apaisants, prise de rendez-vous mise en avant.", accent: "#2F7D5B", font: "elegante" },
  { key: "evenement", name: "Festif", for: "DJ, décoration, mariage, location, animation", desc: "Spectaculaire : grande image plein écran, portfolio, demande de date en un clic.", accent: "#D16B8A", font: "studio", dark: true },
  { key: "domicile", name: "Proximité", for: "Ménage, dépannage, jardinage, aide à domicile, travaux", desc: "Confiance d'abord : zone d'intervention, garanties, réservation rapide d'un créneau.", accent: "#1F6F8B", font: "moderne" },
  { key: "boutique", name: "Boutique", for: "Vente de produits, créateurs, e-commerce", desc: "Un vrai site marchand : catalogue, filtres, recherche, ajout rapide au panier.", accent: "#182B45", font: "moderne" },
];
const tpl = (k?: string) => TEMPLATES.find((t) => t.key === k) ?? TEMPLATES[0];
export const SWATCHES = ["#182B45", "#762F43", "#8E5A4F", "#B4452F", "#C26A2E", "#C7A66A", "#2F7D5B", "#1F6F8B", "#4E95CF", "#5B4B8A", "#D16B8A", "#222222"];
const FONTS: Record<Font, { label: string; head: string }> = {
  moderne: { label: "Moderne", head: "'Poppins', system-ui, sans-serif" },
  elegante: { label: "Élégante", head: "'Playfair Display', Georgia, serif" },
  studio: { label: "Graphique", head: "'Space Grotesk', system-ui, sans-serif" },
};
const DEFAULT_SECTIONS: SiteSections = { services: true, products: true, gallery: true, about: true, reviews: true, faq: true, steps: true, trust: true };
export const SECTION_LABELS: Record<keyof SiteSections, string> = { services: "Prestations", products: "Produits", gallery: "Galerie photos", about: "À propos", reviews: "Avis clients", faq: "Questions fréquentes", steps: "Comment ça se passe", trust: "Bandeau confiance" };

export function resolveSite(shop: Shop, draft?: SiteConfig | null) {
  const c = draft ?? shop.site ?? { template: "simple" as const };
  const t = tpl(c.template);
  return {
    template: t.key, dark: !!t.dark, accent: c.accent || t.accent, font: FONTS[c.font || t.font] ?? FONTS.moderne,
    hero: { title: c.hero?.title || shop.name, subtitle: c.hero?.subtitle || shop.tagline || "", image: c.hero?.image || shop.cover_url || null, cta: c.hero?.cta || "" },
    about: c.about || shop.description || "", about_image: c.about_image || shop.logo_url || null, hours: c.hours || "",
    gallery: (c.gallery ?? []).filter(Boolean).slice(0, 12), faq: (c.faq ?? []).filter((f) => f.q && f.a).slice(0, 10),
    sections: { ...DEFAULT_SECTIONS, ...(c.sections ?? {}) },
  };
}
type R = ReturnType<typeof resolveSite>;

/** Texte lisible sur la couleur choisie. */
function onColor(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return "#fff";
  const n = parseInt(m[1], 16); const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 170 ? "#182B45" : "#fff";
}

/* ───────────── Le site public ───────────── */
/** Brouillon envoyé par l'éditeur « Mon site » à son aperçu (même site, fenêtre intégrée). */
export function useSiteDraft() {
  const [draft, setDraft] = useState<SiteConfig | null>(null);
  useEffect(() => {
    if (!/[?&]apercu/.test(location.search)) return;
    const on = (e: MessageEvent) => { if (e.origin === location.origin && e.data?.type === "koineo-site") setDraft(e.data.site as SiteConfig); };
    window.addEventListener("message", on);
    if (window.parent !== window) window.parent.postMessage({ type: "koineo-site-ready" }, location.origin);
    return () => window.removeEventListener("message", on);
  }, []);
  return draft;
}

export function PremiumSite({ shop, products, reviews, reloadReviews, own, draft }: { shop: Shop; products: Product[]; reviews: Review[]; reloadReviews: () => void; own: boolean; draft?: SiteConfig | null }) {
  const r = resolveSite(shop, draft);
  useBarePage();
  const services = products.filter((p) => p.kind === "prestation");
  const goods = products.filter((p) => p.kind !== "prestation");
  const s = r.sections;
  const show = { services: s.services && services.length > 0, products: s.products && goods.length > 0, gallery: s.gallery && r.gallery.length > 0, about: s.about && !!r.about, reviews: s.reviews, faq: s.faq && r.faq.length > 0, steps: s.steps, trust: s.trust };
  const first = show.services ? "prestations" : "produits";
  const cta = r.hero.cta || (show.services ? "Réserver" : "Découvrir");
  const ctx: Ctx = { shop, r, services, goods, reviews, reloadReviews, own, cta, first };
  const style = { "--acc": r.accent, "--on-acc": onColor(r.accent), "--head": r.font.head } as React.CSSProperties;

  const B: Record<string, React.ReactNode> = {
    about: show.about && <About key="about" c={ctx} />,
    services: show.services && <Services key="services" c={ctx} />,
    products: show.products && <Products key="products" c={ctx} />,
    gallery: show.gallery && <Gallery key="gallery" c={ctx} />,
    steps: show.steps && (["atelier", "conseil", "sante", "evenement", "domicile"].includes(r.template) || (r.template === "elegance" && show.services)) && <Steps key="steps" c={ctx} />,
    reviews: show.reviews && <Reviews key="reviews" c={ctx} />,
    faq: show.faq && <Faq key="faq" c={ctx} />,
    trust: show.trust && <TrustStrip key="trust" c={ctx} />,
    info: <Practical key="info" c={ctx} />,
  };
  const ORDER: Record<string, string[]> = {
    elegance: ["about", "services", "products", "gallery", "reviews", "faq", "info", "trust"],
    atelier: ["trust", "services", "steps", "gallery", "about", "products", "reviews", "faq", "info"],
    gourmand: ["products", "services", "about", "gallery", "info", "reviews", "faq", "trust"],
    studio: ["gallery", "services", "products", "about", "reviews", "faq", "info"],
    boutique: ["trust", "products", "services", "about", "gallery", "reviews", "faq", "info"],
    conseil: ["trust", "services", "steps", "about", "reviews", "gallery", "products", "faq", "info"],
    sante: ["about", "services", "steps", "gallery", "reviews", "products", "faq", "info", "trust"],
    evenement: ["gallery", "services", "steps", "reviews", "about", "products", "faq", "info"],
    domicile: ["trust", "services", "steps", "reviews", "about", "gallery", "products", "faq", "info"],
  };
  return (
    <div style={style} className={`site-${r.template} ${r.dark ? "bg-[#0f1722] text-white" : r.template === "elegance" || r.template === "gourmand" ? "bg-[#FBF8F3] text-nuit" : r.template === "sante" ? "bg-[#F4F7F5] text-nuit" : "bg-white text-nuit"}`}>
      <SiteNav c={ctx} />
      <Hero c={ctx} />
      {(ORDER[r.template] ?? ORDER.boutique).map((k) => B[k])}
      <SiteFooter c={ctx} />
    </div>
  );
}

type Ctx = { shop: Shop; r: R; services: Product[]; goods: Product[]; reviews: Review[]; reloadReviews: () => void; own: boolean; cta: string; first: string };
const H = ({ children, className = "", as: As = "h2" }: { children: React.ReactNode; className?: string; as?: "h1" | "h2" | "h3" }) => <As style={{ fontFamily: "var(--head)" }} className={className}>{children}</As>;
const Btn = ({ children, href, onClick, ghost, dark }: { children: React.ReactNode; href?: string; onClick?: () => void; ghost?: boolean; dark?: boolean }) => {
  const cls = `inline-flex items-center justify-center gap-2 px-6 py-3 text-[15px] font-semibold transition ${ghost ? (dark ? "border border-white/40 text-white hover:bg-white/10" : "border border-current hover:bg-black/5") : "bg-[var(--acc)] text-[var(--on-acc)] hover:opacity-90"}`;
  return href ? <Link to={href} className={cls}>{children}</Link> : <button type="button" onClick={onClick} className={cls}>{children}</button>;
};
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
const Eyebrow = ({ children, light }: { children: React.ReactNode; light?: boolean }) => <div className={`mb-3 text-[12px] font-semibold uppercase tracking-[0.2em] ${light ? "text-white/70" : "text-[var(--acc)]"}`}>{children}</div>;
const Sec = ({ id, children, className = "", tint }: { id?: string; children: React.ReactNode; className?: string; tint?: boolean }) => (
  <section id={id} className={`scroll-mt-32 py-14 sm:py-20 ${tint ? "bg-black/[0.03]" : ""} ${className}`}><div className="wrap">{children}</div></section>
);

function SiteNav({ c }: { c: Ctx }) {
  const cart = useCart();
  const { r, shop } = c;
  const links = [c.services.length && r.sections.services && ["prestations", "Prestations"], c.goods.length && r.sections.products && ["produits", r.template === "gourmand" ? "La carte" : "Produits"], r.gallery.length && r.sections.gallery && ["galerie", r.template === "studio" ? "Portfolio" : r.template === "sante" ? "Galerie" : "Réalisations"], r.sections.about && r.about && ["apropos", "À propos"], r.sections.reviews && ["avis", "Avis"], r.faq.length && r.sections.faq && ["faq", "FAQ"]].filter(Boolean) as [string, string][];
  return (
    <div className={`sticky z-20 border-b backdrop-blur top-0 ${r.dark ? "border-white/10 bg-[#0f1722]/90" : "border-black/5 bg-white/90"}`}>
      <div className="wrap flex h-14 items-center gap-4">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex min-w-0 items-center gap-2">
          {shop.logo_url && <img src={shop.logo_url} alt="" className="h-8 w-8 object-cover" />}
          <span style={{ fontFamily: "var(--head)" }} className="truncate text-[17px] font-semibold">{shop.name}</span>
        </button>
        <nav className="ml-auto hidden gap-5 text-[14px] md:flex">{links.map(([id, l]) => <button key={id} onClick={() => go(id)} className="opacity-75 hover:opacity-100">{l}</button>)}</nav>
        <Link to="/panier" className="relative ml-auto grid h-10 w-10 place-items-center md:ml-2" aria-label="Panier"><ShoppingBag className="h-5 w-5" />{cartCount(cart) > 0 && <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center bg-[var(--acc)] px-1 text-[11px] font-bold text-[var(--on-acc)]">{cartCount(cart)}</span>}</Link>
      </div>
    </div>
  );
}

function Hero({ c }: { c: Ctx }) {
  const { r, shop } = c;
  const img = r.hero.image;
  const sub = r.hero.subtitle && <p className="mt-4 max-w-xl text-[17px] leading-relaxed opacity-85">{r.hero.subtitle}</p>;
  const meta = (light?: boolean) => (
    <div className={`mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[13px] ${light ? "text-white/80" : "opacity-70"}`}>
      {shop.city && <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{shop.city}</span>}
      {shop.verification === "validee" && <span className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4" />Vendeur vérifié</span>}
      {c.reviews.length > 0 && <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 fill-current" />{avgRating(c.reviews).toFixed(1).replace(".", ",")} ({c.reviews.filter((x) => !x.hidden).length} avis)</span>}
    </div>
  );
  if (r.template === "elegance") return (
    <header className="relative grid min-h-[520px] place-items-center overflow-hidden bg-nuit text-center text-white sm:min-h-[620px]">
      {img && <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />}<div className="absolute inset-0 bg-black/45" />
      <div className="relative px-6 py-20">
        <Eyebrow light>{shop.city || "Bienvenue"}</Eyebrow>
        <H as="h1" className="mx-auto max-w-3xl text-[40px] font-medium leading-[1.1] sm:text-[64px]">{r.hero.title}</H>
        <div className="mx-auto my-6 h-px w-16 bg-white/60" />
        {r.hero.subtitle && <p className="mx-auto max-w-xl text-[17px] text-white/85">{r.hero.subtitle}</p>}
        <div className="mt-8 flex justify-center"><Btn onClick={() => go(c.first)}>{c.cta}</Btn></div>
      </div>
    </header>
  );
  if (r.template === "atelier") return (
    <header className="border-b border-black/5">
      <div className="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 grid-cols-1 [&>*]:min-w-0">
        <div>
          <Eyebrow>{shop.city ? `Votre artisan à ${shop.city}` : "Savoir-faire et confiance"}</Eyebrow>
          <H as="h1" className="text-[36px] font-bold leading-[1.1] sm:text-[52px]">{r.hero.title}</H>
          {sub}
          {!!shop.highlights?.length && <ul className="mt-6 grid gap-2 text-[15px]">{shop.highlights.map((h) => <li key={h} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center bg-[var(--acc)] text-[var(--on-acc)]"><Check className="h-3.5 w-3.5" /></span>{h}</li>)}</ul>}
          <div className="mt-8 flex flex-wrap gap-3"><Btn onClick={() => go(c.first)}>{c.cta}<ArrowRight className="h-4 w-4" /></Btn>{r.gallery.length > 0 && <Btn ghost onClick={() => go("galerie")}>Nos réalisations</Btn>}</div>
          {meta()}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-nuit-50 lg:aspect-[4/5]">{img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <Sparkles className="m-auto mt-24 h-10 w-10 text-nuit-200" />}<div className="absolute bottom-0 left-0 h-2 w-1/3 bg-[var(--acc)]" /></div>
      </div>
    </header>
  );
  if (r.template === "gourmand") return (
    <header className="relative">
      <div className="relative h-[440px] overflow-hidden bg-nuit sm:h-[560px]">{img && <img src={img} alt="" className="h-full w-full object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" /></div>
      <div className="wrap relative -mt-36 sm:-mt-44">
        <div className="max-w-xl bg-[#FBF8F3] p-7 shadow-lift sm:p-10">
          <Eyebrow>{shop.city ? `Fait maison · ${shop.city}` : "Fait maison"}</Eyebrow>
          <H as="h1" className="text-[34px] font-medium leading-[1.1] sm:text-[48px]">{r.hero.title}</H>
          {sub}
          {r.hours && <p className="mt-4 flex items-start gap-2 whitespace-pre-line text-[14px] opacity-80"><Clock className="mt-0.5 h-4 w-4 shrink-0" />{r.hours}</p>}
          <div className="mt-6"><Btn onClick={() => go(c.first)}>{r.hero.cta || "Voir la carte"}</Btn></div>
        </div>
      </div>
    </header>
  );
  if (r.template === "studio") return (
    <header className="border-b border-white/10">
      <div className="wrap py-16 sm:py-24">
        <Eyebrow>{shop.city ? `Studio · ${shop.city}` : "Studio"}</Eyebrow>
        <H as="h1" className="max-w-5xl text-[44px] font-bold uppercase leading-[0.95] tracking-tight sm:text-[88px]">{r.hero.title}</H>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          {r.hero.subtitle ? <p className="max-w-lg text-[17px] text-white/70">{r.hero.subtitle}</p> : <span />}
          <Btn onClick={() => go(r.gallery.length && r.sections.gallery ? "galerie" : c.first)}>{r.hero.cta || "Voir mon travail"}<ArrowRight className="h-4 w-4" /></Btn>
        </div>
      </div>
      {img && <div className="h-[260px] overflow-hidden sm:h-[420px]"><img src={img} alt="" className="h-full w-full object-cover opacity-90" /></div>}
    </header>
  );
  if (r.template === "conseil") return (
    <header style={{ background: "linear-gradient(to bottom, color-mix(in srgb, var(--acc) 7%, transparent), transparent)" }} className="border-b border-black/5">
      <div className="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] grid-cols-1 [&>*]:min-w-0">
        <div>
          <Eyebrow>{shop.city ? `Accompagnement · ${shop.city} et à distance` : "Accompagnement sur mesure"}</Eyebrow>
          <H as="h1" className="text-[36px] font-bold leading-[1.08] tracking-tight sm:text-[56px]">{r.hero.title}</H>
          {sub}
          <div className="mt-8 flex flex-wrap gap-3"><Btn onClick={() => go(c.first)}>{r.hero.cta || "Prendre rendez-vous"}<ArrowRight className="h-4 w-4" /></Btn>{r.sections.about && r.about && <Btn ghost onClick={() => go("apropos")}>Mon approche</Btn>}</div>
          <div className="mt-10 grid max-w-md grid-cols-3 divide-x divide-black/10 border-y border-black/10 py-4 text-center">
            <div><div className="text-[22px] font-bold">{c.services.length || "—"}</div><div className="text-[12px] opacity-60">formule{c.services.length > 1 ? "s" : ""}</div></div>
            <div><div className="text-[22px] font-bold">{c.reviews.length ? avgRating(c.reviews).toFixed(1).replace(".", ",") : "Nouveau"}</div><div className="text-[12px] opacity-60">{c.reviews.length ? "note moyenne" : "sur KOINÉO"}</div></div>
            <div><div className="flex justify-center text-[22px] font-bold">{shop.verification === "validee" ? <BadgeCheck className="h-7 w-7 text-[var(--acc)]" /> : <ShieldCheck className="h-7 w-7 text-[var(--acc)]" />}</div><div className="text-[12px] opacity-60">{shop.verification === "validee" ? "pro vérifié" : "paiement protégé"}</div></div>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -right-3 -top-3 h-full w-full border-2 border-[var(--acc)]" />
          <div className="relative aspect-[4/5] overflow-hidden bg-nuit-50">{img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <Sparkles className="m-auto mt-32 h-10 w-10 text-nuit-200" />}</div>
        </div>
      </div>
    </header>
  );
  if (r.template === "sante") return (
    <header className="relative">
      <div className="wrap pb-10 pt-14 text-center sm:pt-20">
        <Eyebrow>{shop.city ? `Prendre soin de soi · ${shop.city}` : "Prendre soin de soi"}</Eyebrow>
        <H as="h1" className="mx-auto max-w-3xl text-[38px] font-medium leading-[1.12] sm:text-[60px]">{r.hero.title}</H>
        {r.hero.subtitle && <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed opacity-75">{r.hero.subtitle}</p>}
        <div className="mt-8 flex justify-center"><Btn onClick={() => go(c.first)}>{r.hero.cta || "Réserver une séance"}</Btn></div>
        {r.hours && <p className="mx-auto mt-5 flex max-w-md items-start justify-center gap-2 whitespace-pre-line text-[14px] opacity-70"><Clock className="mt-0.5 h-4 w-4 shrink-0" />{r.hours}</p>}
      </div>
      {img && <div className="wrap"><div className="h-[300px] overflow-hidden sm:h-[480px]"><img src={img} alt="" className="h-full w-full object-cover" /></div></div>}
    </header>
  );
  if (r.template === "evenement") return (
    <header className="relative grid min-h-[560px] items-end overflow-hidden bg-[#0f1722] sm:min-h-[680px]">
      {img && <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-[#0f1722] via-[#0f1722]/50 to-black/20" />
      <div className="wrap relative pb-14 pt-32 sm:pb-20">
        <Eyebrow>{shop.city ? `Événements · ${shop.city} et alentours` : "Événements"}</Eyebrow>
        <H as="h1" className="max-w-4xl text-[44px] font-bold leading-[0.98] tracking-tight sm:text-[84px]">{r.hero.title}</H>
        {r.hero.subtitle && <p className="mt-5 max-w-xl text-[17px] text-white/75">{r.hero.subtitle}</p>}
        <div className="mt-8 flex flex-wrap gap-3"><Btn onClick={() => go(c.first)}>{r.hero.cta || "Réserver ma date"}<ArrowRight className="h-4 w-4" /></Btn>{r.gallery.length > 0 && r.sections.gallery && <Btn ghost dark onClick={() => go("galerie")}>Voir les réalisations</Btn>}</div>
        {meta(true)}
      </div>
    </header>
  );
  if (r.template === "domicile") return (
    <header className="border-b border-black/5">
      <div className="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 grid-cols-1 [&>*]:min-w-0">
        <div>
          {shop.city && <span style={{ background: "color-mix(in srgb, var(--acc) 12%, transparent)" }} className="inline-flex items-center gap-2 px-3 py-1.5 text-[13px] font-semibold text-[var(--acc)]"><MapPin className="h-4 w-4" />Intervient à {shop.city} et alentours</span>}
          <H as="h1" className="mt-5 text-[36px] font-bold leading-[1.1] sm:text-[52px]">{r.hero.title}</H>
          {sub}
          <ul className="mt-6 grid gap-2.5 text-[15px]">{(shop.highlights?.length ? shop.highlights : ["Réservation en ligne en 2 minutes", "Paiement protégé, versé après l'intervention", "Avis vérifiés de vrais clients"]).map((h) => <li key={h} className="flex items-center gap-2.5"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--acc)] text-[var(--on-acc)]"><Check className="h-3.5 w-3.5" /></span>{h}</li>)}</ul>
          <div className="mt-8 flex flex-wrap gap-3"><Btn onClick={() => go(c.first)}>{r.hero.cta || "Réserver un créneau"}<ArrowRight className="h-4 w-4" /></Btn></div>
          {meta()}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-nuit-50">{img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <Sparkles className="m-auto mt-24 h-10 w-10 text-nuit-200" />}
          <div className="absolute bottom-4 left-4 flex items-center gap-3 bg-white p-3 pr-5 text-nuit shadow-lift"><ShieldCheck className="h-8 w-8 text-[var(--acc)]" /><div><div className="text-[14px] font-semibold">Paiement protégé</div><div className="text-[12px] opacity-60">versé après l'intervention</div></div></div>
        </div>
      </div>
    </header>
  );
  // boutique
  return (
    <header className="relative overflow-hidden bg-nuit text-white">
      {img && <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />}<div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
      <div className="wrap relative py-16 sm:py-24">
        <H as="h1" className="max-w-2xl text-[36px] font-bold leading-[1.1] sm:text-[52px]">{r.hero.title}</H>
        {r.hero.subtitle && <p className="mt-3 max-w-xl text-[17px] text-white/85">{r.hero.subtitle}</p>}
        <div className="mt-7"><Btn onClick={() => go(c.first)}>{r.hero.cta || "Voir la boutique"}<ArrowRight className="h-4 w-4" /></Btn></div>
        {meta(true)}
      </div>
    </header>
  );
}

function TrustStrip({ c }: { c: Ctx }) {
  const { shop, r } = c;
  const items: [typeof ShieldCheck, string, string][] = [[ShieldCheck, "Paiement sécurisé", "par carte, via KOINÉO"], [Check, "Vendeur payé après la remise", "votre achat est protégé"], c.goods.length ? [Truck, shop.delivery ? "Livraison ou retrait" : "Retrait sur place", shop.delivery ? (shop.free_from_cents ? `offerte dès ${eur(shop.free_from_cents)}` : "au choix dans le panier") : shop.city || "sur rendez-vous"] : [Clock, "Réservation en ligne", "choisissez votre créneau"]];
  return (
    <div className={`border-y ${r.dark ? "border-white/10" : "border-black/5 bg-black/[0.02]"}`}>
      <div className="wrap grid gap-4 py-5 sm:grid-cols-3 grid-cols-1">{items.map(([I, a, b]) => <div key={a} className="flex items-center gap-3"><I className="h-5 w-5 shrink-0 text-[var(--acc)]" /><div><div className="text-[14px] font-semibold">{a}</div><div className="text-[12px] opacity-65">{b}</div></div></div>)}</div>
    </div>
  );
}

function About({ c }: { c: Ctx }) {
  const { r } = c;
  return (
    <Sec id="apropos" tint={r.template === "atelier"}>
      <div className={`grid items-center gap-10 ${r.about_image ? "lg:grid-cols-[1fr_1.2fr]" : ""} grid-cols-1 [&>*]:min-w-0`}>
        {r.about_image && <div className="aspect-[4/5] max-h-[520px] overflow-hidden bg-black/5"><img src={r.about_image} alt="" className="h-full w-full object-cover" /></div>}
        <div className={r.about_image ? "" : "mx-auto max-w-3xl text-center"}>
          <Eyebrow>À propos</Eyebrow>
          <H className={`${r.template === "studio" || r.template === "evenement" ? "uppercase" : ""} text-[30px] font-semibold leading-tight sm:text-[38px]`}>{r.template === "gourmand" ? "Notre histoire" : r.template === "studio" || r.template === "conseil" ? "Mon approche" : r.template === "sante" ? "Ma philosophie" : "Qui sommes-nous ?"}</H>
          <p className="mt-5 whitespace-pre-line text-[16px] leading-relaxed opacity-80">{r.about}</p>
          {!!c.shop.highlights?.length && r.template !== "atelier" && <div className={`mt-6 flex flex-wrap gap-2 ${r.about_image ? "" : "justify-center"}`}>{c.shop.highlights.map((h) => <span key={h} className="border border-[var(--acc)] px-3 py-1.5 text-[13px] font-medium">{h}</span>)}</div>}
        </div>
      </div>
    </Sec>
  );
}

function Services({ c }: { c: Ctx }) {
  const { r, services } = c;
  const title = r.template === "studio" || r.template === "evenement" ? "Services" : r.template === "atelier" ? "Nos savoir-faire" : r.template === "conseil" ? "Mes formules" : r.template === "domicile" ? "Nos interventions" : "Prestations";
  if (r.template === "conseil") return (
    <Sec id="prestations" tint>
      <div className="text-center"><Eyebrow>Tarifs clairs</Eyebrow><H className="text-[30px] font-bold sm:text-[40px]">{title}</H><p className="mx-auto mt-3 max-w-lg text-[15px] opacity-70">Choisissez la formule qui vous correspond, puis un créneau. Le paiement est protégé par KOINÉO.</p></div>
      <div className={`mx-auto mt-10 grid max-w-5xl gap-5 grid-cols-1 [&>*]:min-w-0 ${services.length >= 3 ? "lg:grid-cols-3" : services.length === 2 ? "sm:grid-cols-2" : "max-w-md"}`}>{services.slice(0, 6).map((p, i) => {
        const hot = services.length >= 3 && i === 1;
        return (
          <div key={p.id} className={`relative flex flex-col border bg-white p-7 text-nuit ${hot ? "border-[var(--acc)] shadow-lift lg:-translate-y-3" : "border-black/10"}`}>
            {hot && <span className="absolute -top-3 left-7 bg-[var(--acc)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--on-acc)]">Le plus choisi</span>}
            <h3 style={{ fontFamily: "var(--head)" }} className="text-[19px] font-semibold">{p.title}</h3>
            <div className="mt-4 flex items-baseline gap-1"><span className="text-[34px] font-bold">{eur(p.price_cents)}</span>{p.duration && <span className="text-[14px] opacity-60">/ {p.duration}</span>}</div>
            {p.description && <p className="mt-3 line-clamp-4 text-[14px] leading-relaxed opacity-75">{p.description}</p>}
            <ul className="mt-5 grid gap-2 text-[14px]">{[p.place && PLACE[p.place], "Réservation en ligne", "Paiement protégé"].filter(Boolean).map((x) => <li key={String(x)} className="flex items-center gap-2"><Check className="h-4 w-4 text-[var(--acc)]" />{x}</li>)}</ul>
            <Link to={`/produits/${p.id}`} className={`mt-auto flex items-center justify-center gap-2 pt-7`}><span className={`w-full py-3 text-center text-[15px] font-semibold ${hot ? "bg-[var(--acc)] text-[var(--on-acc)]" : "border border-nuit/20 hover:border-[var(--acc)]"}`}>Choisir cette formule</span></Link>
          </div>
        );
      })}</div>
    </Sec>
  );
  if (r.template === "atelier" || r.template === "domicile") return (
    <Sec id="prestations">
      <Eyebrow>Ce que nous faisons</Eyebrow><H className="text-[30px] font-bold sm:text-[38px]">{title}</H>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 grid-cols-1 [&>*]:min-w-0">{services.map((p, i) => (
        <Link key={p.id} to={`/produits/${p.id}`} className="group flex flex-col border border-black/10 bg-white transition hover:-translate-y-0.5 hover:shadow-lift">
          <div className="relative aspect-[16/10] overflow-hidden bg-nuit-50">{p.photos[0] ? <img src={p.photos[0]} alt="" className="h-full w-full object-cover transition group-hover:scale-105" /> : <Sparkles className="m-auto mt-14 h-8 w-8 text-nuit-200" />}<span className="absolute left-0 top-0 bg-[var(--acc)] px-3 py-1.5 text-[13px] font-bold text-[var(--on-acc)]">{String(i + 1).padStart(2, "0")}</span></div>
          <div className="flex flex-1 flex-col p-5"><h3 className="text-[17px] font-semibold leading-snug">{p.title}</h3>{p.description && <p className="mt-2 line-clamp-2 text-[14px] opacity-70">{p.description}</p>}<div className="mt-auto flex items-center justify-between pt-4"><span className="text-[17px] font-bold">{eur(p.price_cents)}</span><span className="flex items-center gap-1 text-[14px] font-semibold text-[var(--acc)]">Réserver<ArrowRight className="h-4 w-4" /></span></div></div>
        </Link>
      ))}</div>
    </Sec>
  );
  if (r.template === "studio" || r.template === "evenement") return (
    <Sec id="prestations">
      <H className="text-[34px] font-bold uppercase sm:text-[48px]">{title}</H>
      <div className="mt-8 border-t border-white/15">{services.map((p, i) => (
        <Link key={p.id} to={`/produits/${p.id}`} className="group grid grid-cols-[48px_1fr_auto] items-center gap-4 border-b border-white/15 py-6 sm:grid-cols-[80px_1fr_auto_40px]">
          <span className="text-[14px] text-white/40">{String(i + 1).padStart(2, "0")}</span>
          <div className="min-w-0"><div className="text-[20px] font-semibold group-hover:text-[var(--acc)] sm:text-[26px]">{p.title}</div>{p.duration && <div className="mt-1 text-[13px] text-white/50">{p.duration}{p.place ? ` · ${PLACE[p.place]}` : ""}</div>}</div>
          <span className="text-[17px] font-semibold">{eur(p.price_cents)}</span><ArrowRight className="hidden h-5 w-5 text-[var(--acc)] sm:block" />
        </Link>
      ))}</div>
    </Sec>
  );
  // Carte façon salon (élégance, gourmand, boutique)
  return (
    <Sec id="prestations" tint={r.template === "boutique"}>
      <div className="mx-auto max-w-3xl">
        <div className="text-center"><Eyebrow>{r.template === "gourmand" ? "Sur commande" : r.template === "sante" ? "Les soins" : "La carte"}</Eyebrow><H className="text-[30px] font-medium sm:text-[40px]">{title}</H></div>
        <div className="mt-10 grid gap-1">{services.map((p) => (
          <Link key={p.id} to={`/produits/${p.id}`} className="group flex items-center gap-4 py-4 hover:bg-black/[0.03]">
            {p.photos[0] && <img src={p.photos[0]} alt="" className="h-16 w-16 shrink-0 object-cover" />}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-3"><span style={{ fontFamily: "var(--head)" }} className="text-[18px] font-medium">{p.title}</span><span className="hidden flex-1 border-b border-dotted border-current opacity-30 sm:block" /><span className="ml-auto shrink-0 text-[17px] font-semibold text-[var(--acc)]">{eur(p.price_cents)}</span></div>
              <div className="mt-0.5 text-[13px] opacity-60">{[p.duration, p.place && PLACE[p.place]].filter(Boolean).join(" · ") || (p.description ?? "").slice(0, 90)}</div>
            </div>
          </Link>
        ))}</div>
        <div className="mt-8 text-center"><Btn href={`/produits/${services[0]?.id}`}>Réserver un créneau</Btn></div>
      </div>
    </Sec>
  );
}

function Products({ c }: { c: Ctx }) {
  const { r, goods } = c;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const cats = useMemo(() => [...new Set(goods.map((p) => p.category).filter(Boolean))] as string[], [goods]);
  const list = goods.filter((p) => (!cat || p.category === cat) && (!q || `${p.title} ${p.description ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  const big = r.template === "gourmand" || r.template === "elegance";
  const title = r.template === "gourmand" ? "La carte" : r.template === "studio" ? "Boutique" : r.template === "boutique" ? "Nos produits" : "Produits";
  return (
    <Sec id="produits" tint={r.template === "elegance"}>
      <div className={`flex flex-wrap items-end justify-between gap-4 ${big ? "text-center sm:text-left" : ""}`}>
        <div><Eyebrow>{r.template === "gourmand" ? "Fait maison" : `${goods.length} article${goods.length > 1 ? "s" : ""}`}</Eyebrow><H className={`text-[30px] sm:text-[38px] ${r.template === "studio" ? "font-bold uppercase" : "font-semibold"}`}>{title}</H></div>
        {r.template === "boutique" && goods.length > 4 && (
          <label className="flex w-full items-center gap-2 border border-black/15 px-3 sm:w-72"><Search className="h-4 w-4 opacity-50" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit" className="h-11 w-full bg-transparent text-[14px] outline-none" /></label>
        )}
      </div>
      {(r.template === "boutique" || r.template === "gourmand") && cats.length > 1 && (
        <div className="mt-6 flex gap-2 overflow-x-auto scrollbar-none">{[["", "Tout"], ...cats.map((k) => [k, catLabel(k)])].map(([k, l]) => <button key={k} onClick={() => setCat(k)} className={`shrink-0 border px-4 py-2 text-[13px] font-medium ${cat === k ? "border-[var(--acc)] bg-[var(--acc)] text-[var(--on-acc)]" : "border-black/15"}`}>{l}</button>)}</div>
      )}
      <div className={`mt-8 grid gap-x-5 gap-y-8 [&>*]:min-w-0 ${big ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 lg:grid-cols-4"}`}>
        {list.map((p) => <ProductTile key={p.id} p={p} big={big} dark={r.dark} quick={r.template === "boutique"} />)}
      </div>
      {!list.length && <p className="mt-8 opacity-60">Aucun produit ne correspond.</p>}
    </Sec>
  );
}

function ProductTile({ p, big, dark, quick }: { p: Product; big?: boolean; dark?: boolean; quick?: boolean }) {
  const canQuick = quick && !(p.options ?? []).some((o) => o.name && o.values?.length) && p.stock !== 0;
  return (
    <div className="group">
      <Link to={`/produits/${p.id}`} className={`relative block overflow-hidden ${dark ? "bg-white/5" : "bg-black/5"} ${big ? "aspect-[4/3]" : "aspect-square"}`}>
        {p.photos[0] ? <img src={p.photos[0]} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Package className="m-auto mt-[35%] h-8 w-8 opacity-30" />}
        {p.photos[1] && <img src={p.photos[1]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
        {p.stock === 0 && <span className="absolute left-2 top-2 bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">Épuisé</span>}
      </Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <Link to={`/produits/${p.id}`} className="min-w-0"><div style={big ? { fontFamily: "var(--head)" } : undefined} className={`line-clamp-2 font-medium leading-snug ${big ? "text-[18px]" : "text-[14px]"}`}>{p.title}</div>{big && p.description && <div className="mt-1 line-clamp-2 text-[13px] opacity-60">{p.description}</div>}</Link>
        <span className={`shrink-0 font-semibold ${big ? "text-[17px] text-[var(--acc)]" : "text-[14px]"}`}>{eur(p.price_cents)}</span>
      </div>
      {canQuick && <button onClick={() => { addToCart(p); toast("Ajouté au panier"); }} className="mt-3 flex w-full items-center justify-center gap-2 border border-[var(--acc)] py-2 text-[13px] font-semibold text-[var(--acc)] hover:bg-[var(--acc)] hover:text-[var(--on-acc)]"><Plus className="h-4 w-4" />Ajouter au panier</button>}
    </div>
  );
}

function Gallery({ c }: { c: Ctx }) {
  const { r } = c;
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Sec id="galerie" tint={r.template === "gourmand"}>
      <Eyebrow>{r.template === "studio" ? "Sélection" : "En images"}</Eyebrow>
      <H className={`text-[30px] sm:text-[38px] ${r.template === "studio" ? "font-bold uppercase" : "font-semibold"}`}>{r.template === "studio" ? "Portfolio" : r.template === "atelier" || r.template === "domicile" || r.template === "evenement" ? "Nos réalisations" : "Galerie"}</H>
      <div className="mt-8 columns-2 gap-3 sm:columns-3 [&>*]:mb-3">
        {r.gallery.map((u, i) => <button key={u + i} onClick={() => setOpen(i)} className="block w-full overflow-hidden"><img src={u} alt="" loading="lazy" className="w-full transition duration-500 hover:scale-[1.03]" /></button>)}
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-[950] grid place-items-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          <img src={r.gallery[open]} alt="" className="max-h-[88vh] max-w-full object-contain" />
          <button className="absolute right-4 top-4 grid h-11 w-11 place-items-center text-white" aria-label="Fermer"><X className="h-6 w-6" /></button>
        </div>
      )}
    </Sec>
  );
}

function Steps({ c }: { c: Ctx }) {
  const T: Record<string, string[][]> = {
    conseil: [["Vous choisissez une formule", "Et un créneau dans l'agenda, en visio ou en présentiel."], ["On fait le point ensemble", "Vos objectifs, votre situation, un plan d'action concret."], ["Vous avancez", "Suivi, ressources et réponses à vos questions dans la messagerie."]],
    sante: [["Vous réservez votre séance", "En ligne, au moment qui vous convient."], ["Vous prenez soin de vous", "Un moment rien que pour vous, dans le calme."], ["Vous repartez apaisé(e)", "Et vous laissez un avis si vous avez aimé."]],
    evenement: [["Vous proposez votre date", "Choisissez la prestation et le jour de votre événement."], ["On prépare tout", "Échanges dans la messagerie pour caler chaque détail."], ["Le grand jour", "Vous profitez, nous nous occupons du reste."]],
    domicile: [["Vous réservez un créneau", "En ligne, en 2 minutes, sans appel."], ["Nous intervenons chez vous", "À l'heure prévue, avec le matériel nécessaire."], ["Vous payez en sécurité", "L'argent est versé au pro après l'intervention."]],
  };
  const steps = T[c.r.template] ?? [["Vous choisissez", "Une prestation et un créneau dans l'agenda, en ligne."], ["Vous réglez en sécurité", "Le paiement est protégé par KOINÉO, rien en direct."], ["Nous réalisons", "Le jour J, puis vous laissez un avis si vous êtes satisfait."]];
  return (
    <Sec tint>
      <div className="text-center"><Eyebrow>Simple et sûr</Eyebrow><H className="text-[28px] font-semibold sm:text-[34px]">Comment ça se passe ?</H></div>
      <div className="mt-10 grid gap-6 sm:grid-cols-3 grid-cols-1">{steps.map(([a, b], i) => <div key={a} className="text-center"><div className="mx-auto grid h-12 w-12 place-items-center bg-[var(--acc)] text-[18px] font-bold text-[var(--on-acc)]">{i + 1}</div><div className="mt-4 text-[17px] font-semibold">{a}</div><p className="mt-1 text-[14px] opacity-70">{b}</p></div>)}</div>
      {c.services[0] && <div className="mt-10 text-center"><Btn href={`/produits/${c.services[0].id}`}>{c.cta}</Btn></div>}
    </Sec>
  );
}

function Practical({ c }: { c: Ctx }) {
  const { shop, r } = c;
  if (!c.goods.length && !r.hours) return null;
  return (
    <Sec className="!py-10">
      <div className={`grid gap-6 border p-6 sm:grid-cols-2 sm:p-8 grid-cols-1 ${r.dark ? "border-white/15" : "border-black/10 bg-white"}`}>
        {r.hours && <div><div className="flex items-center gap-2 text-[15px] font-semibold"><Clock className="h-4 w-4 text-[var(--acc)]" />Horaires et disponibilités</div><p className="mt-2 whitespace-pre-line text-[14px] opacity-75">{r.hours}</p></div>}
        {c.goods.length > 0 && <div><div className="flex items-center gap-2 text-[15px] font-semibold"><Truck className="h-4 w-4 text-[var(--acc)]" />Retrait et livraison</div><div className="mt-2 grid gap-1 text-[14px] opacity-75">{shop.pickup && <span>Retrait {shop.city ? `à ${shop.city}` : "sur place"}{shop.pickup_info ? ` · ${shop.pickup_info}` : ""}</span>}{shop.delivery && <span>Livraison {shop.delivery_cents ? eur(shop.delivery_cents) : "offerte"}{shop.free_from_cents ? `, offerte dès ${eur(shop.free_from_cents)}` : ""}</span>}</div></div>}
      </div>
    </Sec>
  );
}

function Faq({ c }: { c: Ctx }) {
  return (
    <Sec id="faq">
      <div className="mx-auto max-w-3xl">
        <div className="text-center"><Eyebrow>Bon à savoir</Eyebrow><H className="text-[30px] font-semibold sm:text-[36px]">Questions fréquentes</H></div>
        <div className={`mt-8 divide-y border-y ${c.r.dark ? "divide-white/10 border-white/10" : "divide-black/10 border-black/10"}`}>{c.r.faq.map((f) => (
          <details key={f.q} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium">{f.q}<ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" /></summary><p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed opacity-75">{f.a}</p></details>
        ))}</div>
      </div>
    </Sec>
  );
}

function Reviews({ c }: { c: Ctx }) {
  return (
    <Sec id="avis" tint={!c.r.dark}>
      <ReviewsBlock shop={c.shop} reviews={c.reviews} reload={c.reloadReviews} own={c.own} dark={c.r.dark} />
    </Sec>
  );
}

function SiteFooter({ c }: { c: Ctx }) {
  const { shop, r } = c;
  const doShare = async () => { const x = await share(shop.name, shopLink(shop.slug)); if (x === "copie") toast("Lien copié : collez-le où vous voulez"); };
  return (
    <footer className={`${r.dark ? "border-t border-white/10" : "bg-nuit text-white"}`}>
      <div className="wrap grid gap-8 py-12 sm:grid-cols-[1.4fr_1fr_1fr] grid-cols-1">
        <div><div style={{ fontFamily: "var(--head)" }} className="text-[22px] font-semibold">{shop.name}</div>{shop.tagline && <p className="mt-2 max-w-sm text-[14px] text-white/70">{shop.tagline}</p>}{shop.city && <p className="mt-3 flex items-center gap-1.5 text-[13px] text-white/60"><MapPin className="h-3.5 w-3.5" />{shop.city}</p>}</div>
        <div className="grid content-start gap-2 text-[14px] text-white/75"><div className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-white/50">Acheter en confiance</div><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" />Paiement protégé par KOINÉO</span><span>Échanges dans la messagerie du site</span><Link to="/aide" className="hover:text-white">Aide et questions</Link></div>
        <div className="grid content-start gap-3 text-[14px]">
          <button onClick={doShare} className="flex items-center gap-2 text-white/85 hover:text-white"><Share2 className="h-4 w-4" />Partager cette page</button>
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-2 text-white/85 hover:text-white"><ArrowUp className="h-4 w-4" />Haut de page</button>
          {!c.own && <ReportButton kind="boutique" refId={shop.id} className="!text-white/50 hover:!text-white" label="Signaler cette page" />}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-[12px] text-white/50">Site propulsé par <Link to="/" className="font-semibold text-white/80">KOINÉO</Link> · la communauté qui achète et vend en confiance</div>
    </footer>
  );
}

/* ───────────── Avis ───────────── */
const StarsRow = ({ n, size = 16 }: { n: number; size?: number }) => <span className="inline-flex gap-0.5">{[1, 2, 3, 4, 5].map((i) => <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(n) ? "fill-or text-or" : "text-current opacity-25"} />)}</span>;

export function ReviewsBlock({ shop, reviews, reload, own, dark }: { shop: Shop; reviews: Review[]; reload: () => void; own: boolean; dark?: boolean }) {
  const visible = reviews.filter((r) => !r.hidden || own);
  const avg = avgRating(reviews);
  return (
    <div id="avis" className="scroll-mt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-[var(--acc,#762F43)]">Ils ont acheté</div><h2 style={{ fontFamily: "var(--head, inherit)" }} className="text-[28px] font-semibold">Avis clients</h2></div>
        {reviews.length > 0 && <div className="flex items-center gap-3"><span className="text-[36px] font-bold leading-none">{avg.toFixed(1).replace(".", ",")}</span><div><StarsRow n={avg} /><div className="text-[13px] opacity-60">{reviews.filter((r) => !r.hidden).length} avis vérifiés</div></div></div>}
      </div>
      {!visible.length ? (
        <p className="mt-6 text-[15px] opacity-70">Pas encore d'avis. Seuls les clients qui ont reçu leur commande peuvent en laisser un : chaque avis est donc vérifié.</p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 grid-cols-1 [&>*]:min-w-0">{visible.map((r) => <ReviewCard key={r.id} r={r} own={own} dark={dark} reload={reload} shopName={shop.name} />)}</div>
      )}
    </div>
  );
}

function ReviewCard({ r, own, dark, reload, shopName }: { r: Review; own: boolean; dark?: boolean; reload: () => void; shopName: string }) {
  const [reply, setReply] = useState(r.reply ?? "");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (hasContact(reply)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const { error } = await supabase!.from("shop_reviews").update({ reply: reply.trim() || null }).eq("id", r.id);
    setBusy(false);
    if (error) { toast(dbError(error.message), "error"); return; }
    toast("Réponse publiée"); setEditing(false); reload();
  };
  return (
    <div className={`p-5 ${dark ? "border border-white/10 bg-white/5" : "border border-black/5 bg-white"} ${r.hidden ? "opacity-50" : ""}`}>
      <div className="flex items-center justify-between gap-3"><StarsRow n={r.rating} size={15} /><span className="text-[12px] opacity-50">{new Date(r.created_at).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</span></div>
      {r.comment && <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">« {r.comment} »</p>}
      <div className="mt-3 flex items-center justify-between gap-3 text-[13px]"><span className="flex items-center gap-1.5 font-medium"><BadgeCheck className="h-4 w-4 text-ciel" />{r.author_name || "Client"} · achat vérifié</span>{!own && <ReportButton kind="avis" refId={r.id} label="" />}</div>
      {r.hidden && <div className="mt-2 text-[12px] text-bordeaux">Avis masqué par l'équipe KOINÉO</div>}
      {r.reply && !editing && <div className={`mt-4 border-l-2 border-[var(--acc,#762F43)] pl-3 text-[14px] ${dark ? "text-white/80" : "text-nuit-500"}`}><div className="font-semibold">Réponse de {shopName}</div><p className="mt-1 whitespace-pre-line">{r.reply}</p></div>}
      {own && !editing && <button onClick={() => setEditing(true)} className="mt-3 text-[13px] font-medium text-ciel-600">{r.reply ? "Modifier ma réponse" : "Répondre publiquement"}</button>}
      {own && editing && (
        <div className="mt-3 grid gap-2">
          <textarea rows={3} maxLength={1000} value={reply} onChange={(e) => setReply(e.target.value)} className="input resize-none text-nuit" placeholder="Merci pour votre confiance…" />
          <div className="flex gap-2"><button disabled={busy} onClick={save} className="btn-primary btn-sm">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Publier</button><button onClick={() => setEditing(false)} className="btn-ghost btn-sm">Annuler</button></div>
        </div>
      )}
    </div>
  );
}

/** Formulaire d'avis, dans la page de commande, une fois la commande remise. */
export function ReviewForm({ partId, shopName }: { partId: string; shopName: string }) {
  const me = useSession();
  const [existing, setExisting] = useState<Review | null | undefined>(undefined);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!supabase || !me) return;
    supabase.from("shop_reviews").select("*").eq("order_shop_id", partId).maybeSingle().then(({ data }) => {
      setExisting((data as Review) ?? null);
      if (data) { setRating((data as Review).rating); setComment((data as Review).comment ?? ""); }
    });
  }, [partId, me?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (existing === undefined) return null;
  const send = async () => {
    if (!rating) { toast("Choisissez une note de 1 à 5 étoiles", "error"); return; }
    if (hasContact(comment)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const row = { rating, comment: comment.trim() || null };
    const { data, error } = existing ? await supabase!.from("shop_reviews").update(row).eq("id", existing.id).select("*").single() : await supabase!.from("shop_reviews").insert({ ...row, order_shop_id: partId }).select("*").single();
    setBusy(false);
    if (error) { toast(dbError(error.message), "error"); return; }
    if (!existing && data) notify("review", (data as Review).id);
    setExisting(data as Review);
    toast(existing ? "Avis modifié" : "Merci pour votre avis !");
  };
  return (
    <div className="mt-4 border border-or/40 bg-or-50/40 p-4">
      <div className="text-[14px] font-semibold">{existing ? "Votre avis" : `Votre avis sur ${shopName}`}</div>
      <div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((i) => <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i} étoile${i > 1 ? "s" : ""}`}><Star className={`h-7 w-7 ${i <= rating ? "fill-or text-or" : "text-nuit-200"}`} /></button>)}</div>
      <textarea rows={3} maxLength={1500} value={comment} onChange={(e) => setComment(e.target.value)} className="input mt-3 resize-none" placeholder="Qu'avez-vous apprécié ? (facultatif)" />
      <button disabled={busy} onClick={send} className="btn-primary btn-sm mt-3">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{existing ? "Modifier mon avis" : "Publier mon avis"}</button>
    </div>
  );
}

/* ───────────── Éditeur « Mon site » ───────────── */
function MiniMock({ k }: { k: SiteTemplate }) {
  const t = tpl(k);
  const a = { background: t.accent };
  if (k === "simple") return <div className="grid h-full grid-rows-[38%_1fr] bg-white"><div className="bg-nuit-100" /><div className="grid grid-cols-3 gap-1 p-2"><div className="bg-nuit-50" /><div className="bg-nuit-50" /><div className="bg-nuit-50" /></div></div>;
  if (k === "elegance") return <div className="relative grid h-full place-items-center bg-[#5b463f]"><div className="text-center"><div style={{ fontFamily: FONTS.elegante.head }} className="text-[15px] italic text-white">Élégance</div><div className="mx-auto mt-1 h-px w-6 bg-white/70" /><div className="mx-auto mt-2 h-2 w-10" style={a} /></div></div>;
  if (k === "atelier") return <div className="grid h-full grid-cols-2 gap-2 bg-white p-2"><div className="grid content-center gap-1"><div className="h-1.5 w-8" style={a} /><div className="h-2.5 w-full bg-nuit" /><div className="h-2.5 w-3/4 bg-nuit" /><div className="mt-1 h-2 w-10" style={a} /></div><div className="bg-nuit-100" /></div>;
  if (k === "gourmand") return <div className="relative h-full bg-[#8c5a3c]"><div className="absolute bottom-2 left-2 w-3/4 bg-[#FBF8F3] p-1.5"><div style={{ fontFamily: FONTS.elegante.head }} className="text-[11px] text-nuit">La carte</div><div className="mt-1 h-1.5 w-8" style={a} /></div></div>;
  if (k === "studio") return <div className="grid h-full content-center bg-[#0f1722] p-2"><div style={{ fontFamily: FONTS.studio.head }} className="text-[16px] font-bold uppercase leading-none text-white">Studio</div><div className="mt-2 grid grid-cols-3 gap-1"><div className="h-4 bg-white/20" /><div className="h-4" style={a} /><div className="h-4 bg-white/20" /></div></div>;
  if (k === "conseil") return <div className="grid h-full grid-cols-[1.2fr_1fr] gap-2 bg-white p-2"><div className="grid content-center gap-1"><div className="h-2.5 w-full bg-nuit" /><div className="h-2.5 w-2/3 bg-nuit" /><div className="mt-1 h-2 w-10" style={a} /><div className="mt-1 grid grid-cols-3 gap-0.5"><div className="h-2 bg-nuit-100" /><div className="h-2 bg-nuit-100" /><div className="h-2 bg-nuit-100" /></div></div><div className="border-2 p-0.5" style={{ borderColor: t.accent }}><div className="h-full bg-nuit-100" /></div></div>;
  if (k === "sante") return <div className="grid h-full grid-rows-[45%_1fr] gap-1 bg-[#F4F7F5] p-2 text-center"><div className="grid content-center"><div style={{ fontFamily: FONTS.elegante.head }} className="text-[12px] text-nuit">Sérénité</div><div className="mx-auto mt-1 h-1.5 w-8" style={a} /></div><div className="bg-[#cfdcd3]" /></div>;
  if (k === "evenement") return <div className="relative h-full bg-gradient-to-t from-[#0f1722] to-[#5a3a4a] p-2"><div className="absolute bottom-2 left-2"><div style={{ fontFamily: FONTS.studio.head }} className="text-[14px] font-bold uppercase leading-none text-white">Festif</div><div className="mt-1.5 h-2 w-10" style={a} /></div></div>;
  if (k === "domicile") return <div className="grid h-full grid-cols-2 gap-2 bg-white p-2"><div className="grid content-center gap-1"><div className="h-1.5 w-12 opacity-40" style={a} /><div className="h-2.5 w-full bg-nuit" /><div className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full" style={a} /><span className="h-1 w-8 bg-nuit-200" /></div><div className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full" style={a} /><span className="h-1 w-8 bg-nuit-200" /></div></div><div className="relative bg-nuit-100"><div className="absolute bottom-1 left-1 h-2 w-6 bg-white" /></div></div>;
  return <div className="grid h-full grid-rows-[35%_1fr] bg-white"><div className="bg-nuit" /><div className="grid grid-cols-4 gap-1 p-1.5">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} className="bg-nuit-50" />)}</div></div>;
}

function Photo({ value, onChange, label, uid }: { value?: string | null; onChange: (u: string | null) => void; label: string; uid: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-3">
        <div className="h-20 w-28 shrink-0 overflow-hidden bg-nuit-50">{value ? <img src={value} alt="" className="img-cover" /> : <ImagePlus className="m-6 h-7 w-7 text-nuit-200" />}</div>
        <label className="btn-ghost btn-sm cursor-pointer">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}{value ? "Changer" : "Ajouter"}<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; setBusy(true); const u = await uploadPhoto(uid, f); setBusy(false); if (u) onChange(u); else toast("Envoi de la photo impossible", "error"); }} /></label>
        {value && <button type="button" onClick={() => onChange(null)} className="text-[13px] text-nuit-400 hover:text-bordeaux">Retirer</button>}
      </div>
    </div>
  );
}

export function SiteEditor({ shop, reload }: { shop: Shop; reload: () => void }) {
  const me = useSession();
  const uid = me?.id ?? shop.owner_id;
  const [cfg, setCfg] = useState<SiteConfig>(() => shop.site ?? { template: "simple" });
  const [busy, setBusy] = useState(false);
  const [device, setDevice] = useState<"pc" | "tel">("pc");
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  const dirty = JSON.stringify(cfg) !== JSON.stringify(shop.site ?? { template: "simple" });
  const r = resolveSite(shop, cfg);
  const set = (p: Partial<SiteConfig>) => setCfg((c) => ({ ...c, ...p }));
  const setHero = (p: Partial<NonNullable<SiteConfig["hero"]>>) => setCfg((c) => ({ ...c, hero: { ...c.hero, ...p } }));
  const setSec = (k: keyof SiteSections, v: boolean) => setCfg((c) => ({ ...c, sections: { ...c.sections, [k]: v } }));

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect();
  }, []);
  // Envoie le brouillon à l'aperçu à chaque changement (et quand l'aperçu est prêt).
  useEffect(() => {
    const push = () => frame.current?.contentWindow?.postMessage({ type: "koineo-site", site: cfg }, location.origin);
    push();
    const on = (e: MessageEvent) => { if (e.origin === location.origin && e.data?.type === "koineo-site-ready") push(); };
    window.addEventListener("message", on); return () => window.removeEventListener("message", on);
  }, [cfg]);

  const save = async () => {
    if (hasContact(cfg.hero?.title, cfg.hero?.subtitle, cfg.hero?.cta, cfg.about, cfg.hours, ...(cfg.faq ?? []).flatMap((f) => [f.q, f.a]))) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const clean: SiteConfig = { ...cfg, gallery: (cfg.gallery ?? []).filter(Boolean).slice(0, 12), faq: (cfg.faq ?? []).filter((f) => f.q.trim() && f.a.trim()).slice(0, 10) };
    const { error } = await supabase!.from("shops").update({ site: clean }).eq("id", shop.id);
    setBusy(false);
    if (error) { toast("Enregistrement impossible : " + dbError(error.message), "error"); return; }
    toast(shop.published ? "Votre site est à jour" : "Enregistré. Pensez à publier votre page dans « Ma page ».");
    reload();
  };
  const W = device === "pc" ? 1280 : 390;
  const scale = Math.min(1, w / W);
  const H0 = device === "pc" ? 760 : 780;
  const premium = cfg.template !== "simple";

  return (
    <div className="grid gap-6 [&>*]:min-w-0">
      <div>
        <h2 className="title text-[22px]">Mon site</h2>
        <p className="mt-1 text-[14px] text-nuit-400">Choisissez un modèle, personnalisez-le, et votre page devient un vrai site, à votre nom, avec votre lien à partager. Les paiements et les échanges restent protégés par KOINÉO.</p>
      </div>

      <section className="card p-5">
        <h3 className="font-semibold">1. Le modèle</h3>
        <div className="mt-4 grid gap-3 grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
          {TEMPLATES.map((t) => (
            <button key={t.key} type="button" onClick={() => setCfg((c) => ({ ...c, template: t.key, accent: c.template === "simple" || !c.accent || c.accent === tpl(c.template).accent ? t.accent : c.accent, font: undefined }))} className={`border text-left transition ${cfg.template === t.key ? "border-nuit ring-2 ring-nuit" : "border-ligne hover:border-nuit-300"}`}>
              <div className="aspect-[16/9] overflow-hidden"><MiniMock k={t.key} /></div>
              <div className="p-3"><div className="flex items-center justify-between gap-2"><span className="text-[14px] font-semibold">{t.name}</span>{t.key !== "simple" && <span className="tag bg-or-50 text-or-700">Premium</span>}</div><div className="mt-0.5 text-[12px] text-nuit-400">{t.for}</div></div>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[13px] text-nuit-500">{tpl(cfg.template).desc}</p>
      </section>

      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="font-semibold">Aperçu en direct</h3>
          <div className="flex border border-ligne">{([["pc", Monitor, "Ordinateur"], ["tel", Smartphone, "Téléphone"]] as const).map(([k, I, l]) => <button key={k} onClick={() => setDevice(k)} className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] ${device === k ? "bg-nuit text-white" : ""}`}><I className="h-4 w-4" />{l}</button>)}</div>
        </div>
        {!premium && <p className="mb-3 text-[13px] text-nuit-400">Page simple : choisissez un modèle premium pour voir la différence.</p>}
        <div ref={box} className="w-full">
          <div style={{ height: H0 * scale, width: device === "tel" ? W * scale : "100%" }} className="mx-auto overflow-hidden border border-ligne bg-white">
            <iframe ref={frame} title="Aperçu de mon site" src={`/s/${shop.slug}?apercu=1`} style={{ width: W, height: H0, transform: `scale(${scale})`, transformOrigin: "top left" }} className="border-0" />
          </div>
        </div>
      </section>

      {premium && (
        <>
          <section className="card grid gap-4 p-5">
            <h3 className="font-semibold">2. Couleur et style</h3>
            <div><span className="label">Couleur principale</span><div className="flex flex-wrap items-center gap-2">{SWATCHES.map((c) => <button key={c} type="button" onClick={() => set({ accent: c })} style={{ background: c }} className={`h-9 w-9 ${r.accent.toLowerCase() === c.toLowerCase() ? "ring-2 ring-nuit ring-offset-2" : ""}`} aria-label={c} />)}<label className="flex h-9 items-center gap-2 border border-ligne px-2 text-[13px]"><input type="color" value={r.accent} onChange={(e) => set({ accent: e.target.value })} className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0" />Sur mesure</label></div></div>
            <div><span className="label">Police des titres</span><div className="flex flex-wrap gap-2">{(Object.keys(FONTS) as Font[]).map((f) => <button key={f} type="button" onClick={() => set({ font: f })} style={{ fontFamily: FONTS[f].head }} className={`border px-4 py-2 text-[15px] ${r.font === FONTS[f] ? "border-nuit font-semibold" : "border-ligne"}`}>{FONTS[f].label}</button>)}</div></div>
          </section>

          <section className="card grid gap-4 p-5">
            <h3 className="font-semibold">3. L'accueil</h3>
            <div><label className="label">Grand titre</label><input maxLength={80} value={cfg.hero?.title ?? ""} onChange={(e) => setHero({ title: e.target.value })} className="input" placeholder={shop.name} /></div>
            <div><label className="label">Phrase d'accroche</label><input maxLength={180} value={cfg.hero?.subtitle ?? ""} onChange={(e) => setHero({ subtitle: e.target.value })} className="input" placeholder={shop.tagline || "Ex. Coiffure afro à domicile, sur rendez-vous"} /></div>
            <div><label className="label">Texte du bouton</label><input maxLength={30} value={cfg.hero?.cta ?? ""} onChange={(e) => setHero({ cta: e.target.value })} className="input" placeholder="Réserver" /></div>
            <Photo uid={uid} label="Grande photo d'accueil (paysage, belle lumière)" value={cfg.hero?.image ?? shop.cover_url} onChange={(u) => setHero({ image: u })} />
          </section>

          <section className="card grid gap-4 p-5">
            <h3 className="font-semibold">4. Votre présentation</h3>
            <div><label className="label">À propos</label><textarea rows={6} maxLength={3000} value={cfg.about ?? ""} onChange={(e) => set({ about: e.target.value })} className="input resize-none" placeholder={shop.description || "Votre histoire, votre façon de travailler, ce qui vous rend unique…"} /></div>
            <Photo uid={uid} label="Photo de vous ou de votre atelier" value={cfg.about_image ?? shop.logo_url} onChange={(u) => set({ about_image: u })} />
            <div><label className="label">Horaires et infos pratiques</label><textarea rows={3} maxLength={400} value={cfg.hours ?? ""} onChange={(e) => set({ hours: e.target.value })} className="input resize-none" placeholder={"Du mardi au samedi, 9 h – 19 h\nRetrait le samedi matin"} /></div>
          </section>

          <section className="card grid gap-3 p-5">
            <div className="flex items-center justify-between"><h3 className="font-semibold">5. Galerie photos</h3><span className="text-[12px] text-nuit-400">{(cfg.gallery ?? []).length}/12</span></div>
            <p className="text-[13px] text-nuit-400">Vos réalisations, votre atelier, vos créations. Des photos nettes et lumineuses font toute la différence.</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {(cfg.gallery ?? []).map((u, i) => (
                <div key={u + i} className="group relative aspect-square overflow-hidden bg-nuit-50"><img src={u} alt="" className="img-cover" />
                  <button type="button" onClick={() => set({ gallery: (cfg.gallery ?? []).filter((_, j) => j !== i) })} className="absolute right-1 top-1 grid h-7 w-7 place-items-center bg-white/90" aria-label="Retirer"><Trash2 className="h-3.5 w-3.5" /></button>
                  {i > 0 && <button type="button" onClick={() => { const g = [...(cfg.gallery ?? [])]; [g[i - 1], g[i]] = [g[i], g[i - 1]]; set({ gallery: g }); }} className="absolute bottom-1 left-1 bg-white/90 px-1.5 text-[11px]">← Avant</button>}
                </div>
              ))}
              {(cfg.gallery ?? []).length < 12 && <GalleryAdd uid={uid} onAdd={(urls) => set({ gallery: [...(cfg.gallery ?? []), ...urls].slice(0, 12) })} />}
            </div>
          </section>

          <section className="card grid gap-3 p-5">
            <h3 className="font-semibold">6. Questions fréquentes</h3>
            {(cfg.faq ?? []).map((f, i) => (
              <div key={i} className="grid gap-2 border border-ligne p-3">
                <div className="flex gap-2"><input maxLength={150} value={f.q} onChange={(e) => set({ faq: (cfg.faq ?? []).map((x, j) => (j === i ? { ...x, q: e.target.value } : x)) })} className="input" placeholder="Question" /><button type="button" onClick={() => set({ faq: (cfg.faq ?? []).filter((_, j) => j !== i) })} className="btn-ghost btn-sm" aria-label="Retirer"><Trash2 className="h-4 w-4" /></button></div>
                <textarea rows={2} maxLength={800} value={f.a} onChange={(e) => set({ faq: (cfg.faq ?? []).map((x, j) => (j === i ? { ...x, a: e.target.value } : x)) })} className="input resize-none" placeholder="Réponse" />
              </div>
            ))}
            {(cfg.faq ?? []).length < 10 && <button type="button" onClick={() => set({ faq: [...(cfg.faq ?? []), { q: "", a: "" }] })} className="btn-ghost btn-sm justify-self-start"><Plus className="h-4 w-4" />Ajouter une question</button>}
            {!(cfg.faq ?? []).length && <button type="button" onClick={() => set({ faq: [{ q: "Quels sont vos délais ?", a: "" }, { q: "Où intervenez-vous ?", a: "" }, { q: "Comment se passe le paiement ?", a: "Le paiement se fait en ligne sur KOINÉO, par carte. Je suis payé(e) une fois la prestation réalisée ou la commande remise." }] })} className="justify-self-start text-[13px] text-ciel-600">Utiliser des questions types</button>}
          </section>

          <section className="card grid gap-3 p-5">
            <h3 className="font-semibold">7. Sections affichées</h3>
            {(Object.keys(SECTION_LABELS) as (keyof SiteSections)[]).map((k) => <div key={k} className="flex items-center justify-between gap-3 text-[14px]"><span>{SECTION_LABELS[k]}</span><Toggle on={r.sections[k]} onChange={(v) => setSec(k, v)} /></div>)}
            <p className="text-[12px] text-nuit-400">Une section vide (sans photo, sans question…) n'apparaît pas, même activée.</p>
          </section>
        </>
      )}

      <div className="sticky bottom-[70px] z-10 flex flex-wrap items-center gap-3 border border-ligne bg-white p-3 shadow-lift md:bottom-3">
        <button disabled={busy || !dirty} onClick={save} className="btn-accent disabled:opacity-50">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{dirty ? "Enregistrer mon site" : "Enregistré"}</button>
        <Link to={`/s/${shop.slug}`} className="btn-ghost"><Eye className="h-4 w-4" />Voir ma page</Link>
        {dirty && <button onClick={() => setCfg(shop.site ?? { template: "simple" })} className="text-[13px] text-nuit-400">Annuler les changements</button>}
      </div>

    </div>
  );
}

function GalleryAdd({ uid, onAdd }: { uid: string; onAdd: (u: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className="grid aspect-square cursor-pointer place-items-center border border-dashed border-nuit-200 text-nuit-400 hover:border-nuit">
      {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="grid place-items-center gap-1 text-[12px]"><ImagePlus className="h-6 w-6" />Ajouter</span>}
      <input type="file" accept="image/*" multiple className="hidden" onChange={async (e) => {
        const files = [...(e.target.files ?? [])].slice(0, 12); if (!files.length) return;
        setBusy(true); const out: string[] = [];
        for (const f of files) { const u = await uploadPhoto(uid, f); if (u) out.push(u); }
        setBusy(false); if (out.length) onAdd(out); if (out.length < files.length) toast("Certaines photos n'ont pas pu être envoyées", "error");
      }} />
    </label>
  );
}

