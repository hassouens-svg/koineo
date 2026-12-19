// Marketplace unifiée : produits, prestations et boutiques au même endroit.
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CreditCard, Info, MapPin, MessageSquare, Package, Search, ShieldCheck, ShoppingBag, Store } from "lucide-react";
import { useExampleGate } from "../components/ExampleGate";
import { Empty } from "../components/ui";
import { useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import { showVitrine, useVitrine } from "../lib/site";
import { PLACE, THEMES, eur, listProducts, listShops, useQuery, type Product } from "../lib/shop";
import { CATS, CITIES, VOFFERS, VSHOPS, catLabel, type VOffer, type VShop } from "../data/vitrine";
import { ProductCard } from "./Shop";

type Tab = "tout" | "produits" | "prestations" | "boutiques";
const TABS: [Tab, string][] = [["tout", "Tout"], ["produits", "Produits"], ["prestations", "Prestations"], ["boutiques", "Boutiques"]];
const norm = (s?: string | null) => (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const ExampleTag = ({ className = "" }: { className?: string }) => <span className={`bg-white/85 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-nuit-400 ${className}`} title="Annonce d'exemple : KOINÉO démarre">Exemple</span>;

function ExampleCard({ o }: { o: VOffer }) {
  const shop = VSHOPS.find((s) => s.id === o.shop)!;
  return (
    <Link to={`/marketplace/exemple/${o.id}`} className="group card card-hover block overflow-hidden">
      <div className="relative aspect-square overflow-hidden bg-nuit-50">
        <img src={o.photo} alt="" className="img-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" />
        <ExampleTag className="absolute left-2 top-2" />
        {o.kind === "prestation" && <span className="tag absolute right-2 top-2 bg-white/95 text-nuit">Prestation</span>}
      </div>
      <div className="p-3.5">
        <div className="line-clamp-2 text-[14px] font-medium leading-snug">{o.title}</div>
        <div className="mt-1 truncate text-[12px] text-nuit-300">{shop.name} · {shop.city}</div>
        <div className="mt-2 text-[16px] font-semibold">{o.kind === "prestation" ? "dès " : ""}{eur(o.price)}</div>
      </div>
    </Link>
  );
}

function ShopTile({ to, name, city, logo, cover, count, example }: { to: string; name: string; city?: string | null; logo?: string | null; cover?: string | null; count: number; example?: boolean }) {
  return (
    <Link to={to} className="group card card-hover block overflow-hidden">
      <div className="relative h-24 bg-nuit">{cover && <img src={cover} alt="" className="img-cover opacity-80" loading="lazy" />}{example && <ExampleTag className="absolute left-2 top-2" />}</div>
      <div className="flex items-center gap-3 p-3.5">
        <div className="-mt-9 h-14 w-14 shrink-0 overflow-hidden rounded border-2 border-white bg-nuit-50">{logo ? <img src={logo} alt="" className="img-cover" /> : <Store className="m-3.5 h-6 w-6 text-nuit-300" />}</div>
        <div className="min-w-0"><div className="truncate text-[14px] font-medium">{name}</div><div className="truncate text-[12px] text-nuit-300">{city || "—"} · {count} offre{count > 1 ? "s" : ""}</div></div>
      </div>
    </Link>
  );
}

export default function Marketplace() {
  const s = useSession();
  const mode = useVitrine();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get("tab") as Tab) || "tout";
  const city = sp.get("ville") || "";
  const cat = sp.get("cat") || "";
  const sort = sp.get("tri") || "recent";
  const term = sp.get("q") || "";
  const [q, setQ] = useState(term);
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }); };

  const [products, , loading] = useQuery(() => listProducts({ limit: 300 }), []);
  const [shops] = useQuery(() => listShops(), []);

  const match = (title: string, desc: string | null | undefined, shopName: string, c: string | null | undefined, kind: string, pcity: string | null | undefined) =>
    (!term || norm(`${title} ${desc} ${shopName}`).includes(norm(term))) &&
    (!cat || (c ?? "autre") === cat) &&
    (!city || norm(pcity).includes(norm(city))) &&
    (tab === "tout" || tab === "boutiques" || (tab === "produits" ? kind === "produit" : kind === "prestation"));

  const real = useMemo(() => {
    const list = (products ?? []).filter((p) => match(p.title, p.description, p.shops?.name ?? "", p.category, p.kind, p.shops?.city));
    if (sort === "prix") list.sort((a, b) => a.price_cents - b.price_cents);
    if (sort === "prix-desc") list.sort((a, b) => b.price_cents - a.price_cents);
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, term, cat, city, tab, sort]);
  const examples = useMemo(() => {
    if (!showVitrine(mode, real.length)) return [];
    const list = VOFFERS.filter((o) => { const sh = VSHOPS.find((x) => x.id === o.shop)!; return match(o.title, o.description, sh.name, o.cat, o.kind, sh.city); });
    if (sort === "prix") list.sort((a, b) => a.price - b.price);
    if (sort === "prix-desc") list.sort((a, b) => b.price - a.price);
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, real.length, term, cat, city, tab, sort]);

  const realShops = (shops ?? []).filter((b) => (!city || norm(b.city).includes(norm(city))) && (!term || norm(`${b.name} ${b.tagline}`).includes(norm(term))));
  const exShops = showVitrine(mode, realShops.length) ? VSHOPS.filter((b) => (!city || b.city === city) && (!term || norm(`${b.name} ${b.tagline}`).includes(norm(term))) && (!cat || VOFFERS.some((o) => o.shop === b.id && o.cat === cat))) : [];
  const nothing = tab === "boutiques" ? !realShops.length && !exShops.length : !real.length && !examples.length;

  return (
    <div>
      <section className="bg-nuit text-white">
        <div className="wrap flex flex-col gap-6 py-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="eyebrow !text-or">Marketplace KOINÉO</div>
            <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-.02em] sm:text-[42px]">Les talents de la communauté, près de chez vous</h1>
            <p className="mt-3 text-[15px] text-white/70">Produits, prestations et boutiques de membres. Vous payez sur KOINÉO, le vendeur est payé une fois la commande remise.</p>
          </div>
          <Link to={s ? "/ma-boutique" : "/connexion?next=/ma-boutique"} className="btn bg-or text-nuit hover:bg-or-400 self-start"><Store className="h-4 w-4" />Vendre sur KOINÉO</Link>
        </div>
      </section>

      <div className="sticky top-[65px] z-30 border-b border-ligne bg-white/95 backdrop-blur md:top-[110px] lg:top-[118px]">
        <div className="wrap flex gap-1 overflow-x-auto scrollbar-none">
          {TABS.map(([k, l]) => <button key={k} onClick={() => set("tab", k === "tout" ? "" : k)} className={`shrink-0 border-b-2 px-4 py-3.5 text-[14px] font-medium ${tab === k ? "border-bordeaux text-nuit" : "border-transparent text-nuit-400 hover:text-nuit"}`}>{l}</button>)}
          <button onClick={() => set("ville", s?.city && !city ? s.city : city ? "" : CITIES[0])} className={`ml-auto flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-3.5 text-[14px] font-medium ${city ? "border-bordeaux text-nuit" : "border-transparent text-nuit-400 hover:text-nuit"}`}><MapPin className="h-4 w-4" />Près de chez moi</button>
        </div>
      </div>

      <div className="wrap py-6">
        <form onSubmit={(e) => { e.preventDefault(); set("q", q.trim()); }} className="relative max-w-2xl">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-nuit-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-10" placeholder="Coiffure, traiteur, cours de piano, robe en wax…" />
        </form>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {["", ...CITIES].map((c) => <button key={c || "all"} onClick={() => set("ville", c)} className={`tag px-3 py-1.5 text-[13px] ${city === c ? "bg-nuit text-white" : "bg-nuit-50 text-nuit-500 hover:bg-nuit-100"}`}>{c || "Toutes les villes"}</button>)}
          {city && !(CITIES as readonly string[]).includes(city) && <span className="tag bg-nuit px-3 py-1.5 text-[13px] text-white">{city}</span>}
          <div className="ml-auto flex gap-2">
            <select value={cat} onChange={(e) => set("cat", e.target.value)} className="input !w-auto !py-2 text-[13px]" aria-label="Catégorie"><option value="">Toutes les catégories</option>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            {tab !== "boutiques" && <select value={sort} onChange={(e) => set("tri", e.target.value === "recent" ? "" : e.target.value)} className="input !w-auto !py-2 text-[13px]" aria-label="Trier"><option value="recent">Nouveautés</option><option value="prix">Prix croissant</option><option value="prix-desc">Prix décroissant</option></select>}
          </div>
        </div>

        {!supabase || loading ? null : nothing ? (
          <div className="mt-8"><Empty title="Rien pour cette recherche">Essayez une autre ville ou une autre catégorie. Vous proposez ce service ? <Link to="/ma-boutique" className="font-medium text-ciel-600">Ouvrez votre boutique</Link>.</Empty></div>
        ) : tab === "boutiques" ? (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0">
            {realShops.map((b) => <ShopTile key={b.id} to={`/s/${b.slug}`} name={b.name} city={b.city} logo={b.logo_url} cover={b.cover_url} count={b.products?.[0]?.count ?? 0} />)}
            {exShops.map((b) => <ShopTile key={b.id} to={`/marketplace/vitrine/${b.id}`} name={b.name} city={b.city} logo={b.logo} cover={b.cover} count={VOFFERS.filter((o) => o.shop === b.id).length} example />)}
          </div>
        ) : (
          <>
            {!!real.length && <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*]:min-w-0">{real.map((p: Product) => <ProductCard key={p.id} p={p} />)}</div>}
            {!!examples.length && (
              <>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*]:min-w-0">{examples.map((o) => <ExampleCard key={o.id} o={o} />)}</div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function VitrineNote() {
  return (
    <div className="mt-8 flex flex-col gap-3 border border-or/50 bg-or-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 text-[13px] text-nuit-600"><Info className="mt-0.5 h-4 w-4 shrink-0 text-or-700" /><span>Les offres marquées <b>Exemple</b> montrent ce que vous pouvez proposer sur KOINÉO. Elles ne sont pas en vente et disparaissent à mesure que les vrais vendeurs arrivent.</span></p>
      <Link to="/ma-boutique" className="btn-primary btn-sm shrink-0"><Store className="h-4 w-4" />Proposer mes services</Link>
    </div>
  );
}


function ExampleActions({ kind }: { kind: VOffer["kind"] }) {
  const [gate, modal] = useExampleGate("offre");
  return (
    <div className="mt-6 grid gap-2">
      <button onClick={gate} className="btn-accent w-full justify-center"><CreditCard className="h-4 w-4" />{kind === "prestation" ? "Réserver et payer" : "Acheter maintenant"}</button>
      <button onClick={gate} className="btn-ghost w-full justify-center"><ShoppingBag className="h-4 w-4" />Ajouter au panier</button>
      <button onClick={gate} className="flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium text-ciel-600"><MessageSquare className="h-4 w-4" />Poser une question au vendeur</button>
      <ul className="mt-3 grid gap-2 border-t border-ligne pt-4 text-[13px] text-nuit-400"><li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-ciel" />Paiement protégé : le vendeur est payé après la remise</li></ul>
      {modal}
    </div>
  );
}

function ShopContact() {
  const [gate, modal] = useExampleGate("boutique");
  return (
    <div className="border border-ligne bg-white p-5">
      <div className="text-[15px] font-semibold">Une question ?</div>
      <p className="mt-1 text-[13px] text-nuit-500">Écrivez au vendeur dans la messagerie KOINÉO, sans donner votre numéro.</p>
      <button onClick={gate} className="btn-primary mt-4 w-full justify-center"><MessageSquare className="h-4 w-4" />Écrire au vendeur</button>
      {modal}
    </div>
  );
}

export function OpenShopBox({ kind }: { kind: VOffer["kind"] }) {
  const s = useSession();
  return (
    <div className="border border-ligne bg-ivoire p-5">
      <div className="text-[16px] font-semibold">Vous proposez {kind === "prestation" ? "ce service" : "ce genre de produit"} ?</div>
      <p className="mt-1 text-[14px] text-nuit-500">Ouvrez votre boutique en quelques minutes : votre page, vos offres, le paiement protégé et les virements sur votre compte.</p>
      <Link to={s ? "/ma-boutique" : "/inscription?next=/ma-boutique"} className="btn-primary mt-4 w-full justify-center"><Store className="h-4 w-4" />Ouvrir ma boutique</Link>
    </div>
  );
}

export function ExampleOffer() {
  const { id } = useParams();
  const nav = useNavigate();
  const o = VOFFERS.find((x) => x.id === id);
  if (!o) return <div className="wrap py-16"><Empty title="Exemple introuvable"><Link to="/marketplace" className="text-ciel-600">Retour à la Marketplace</Link></Empty></div>;
  const shop = VSHOPS.find((x) => x.id === o.shop)!;
  return (
    <div>
      <div className="wrap py-6">
        <button onClick={() => nav(-1)} className="flex items-center gap-1 text-[13px] text-nuit-400 hover:text-nuit"><ArrowLeft className="h-4 w-4" />Retour</button>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative aspect-square overflow-hidden bg-nuit-50 sm:aspect-[4/3]"><img src={o.photo} alt="" className="img-cover" /><ExampleTag className="absolute left-3 top-3" /></div>
          <div>
            <div className="text-[13px] text-nuit-400">{catLabel(o.cat)}{o.kind === "prestation" ? " · Prestation" : ""}</div>
            <h1 className="title mt-1 text-[26px] sm:text-[32px]">{o.title}</h1>
            <div className="mt-3 text-[24px] font-semibold">{o.kind === "prestation" ? "dès " : ""}{eur(o.price)}</div>
            {o.kind === "prestation" && <div className="mt-3 flex flex-wrap gap-2 text-[13px]">{o.duration && <span className="tag bg-nuit-50 text-nuit-500">Durée : {o.duration}</span>}{o.place && <span className="tag bg-nuit-50 text-nuit-500">{PLACE[o.place]}</span>}</div>}
            <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-nuit-600">{o.description}</p>
            <Link to={`/marketplace/vitrine/${shop.id}`} className="mt-6 flex items-center gap-3 border border-ligne p-3 hover:border-nuit-200">
              <img src={shop.logo} alt="" className="h-12 w-12 rounded object-cover" />
              <div className="min-w-0"><div className="truncate text-[14px] font-medium">{shop.name}</div><div className="text-[12px] text-nuit-400">{shop.city}</div></div>
              <ArrowRight className="ml-auto h-4 w-4 text-nuit-300" />
            </Link>
            <ExampleActions kind={o.kind} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExampleShop() {
  const { id } = useParams();
  const b: VShop | undefined = VSHOPS.find((x) => x.id === id);
  if (!b) return <div className="wrap py-16"><Empty title="Exemple introuvable"><Link to="/marketplace?tab=boutiques" className="text-ciel-600">Voir les boutiques</Link></Empty></div>;
  const t = THEMES[b.theme];
  const offers = VOFFERS.filter((o) => o.shop === b.id);
  return (
    <div>
      <div className={`relative h-40 sm:h-56 ${t.bg}`}><img src={b.cover} alt="" className="img-cover opacity-70" /></div>
      <div className="wrap">
        <div className="relative z-[1] -mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
          <img src={b.logo} alt="" className="h-24 w-24 rounded border-4 border-white object-cover" />
          <div className="sm:pb-1"><h1 className="title text-[26px] sm:text-[32px]">{b.name}</h1><div className="flex items-center gap-1.5 text-[14px] text-nuit-400"><MapPin className="h-4 w-4" />{b.city}</div></div>
        </div>
        <p className="mt-4 max-w-2xl text-[16px] text-nuit-600">{b.tagline}</p>
        <div className="mt-4 flex flex-wrap gap-2">{b.highlights.map((h) => <span key={h} className={`tag border ${t.ring} bg-white text-nuit`}>{h}</span>)}</div>
        <div className="mt-8 grid gap-8 pb-12 lg:grid-cols-[2fr_1fr]">
          <div>
            <h2 className="text-[18px] font-semibold">Offres</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 [&>*]:min-w-0">{offers.map((o) => <ExampleCard key={o.id} o={o} />)}</div>
            <h2 className="mt-10 text-[18px] font-semibold">À propos</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-nuit-600">{b.about}</p>
          </div>
          <div><ShopContact /><p className="mt-3 flex items-start gap-2 text-[12px] text-nuit-400"><Package className="mt-0.5 h-4 w-4 shrink-0" />Votre page aura la même allure : couleur, logo, bannière, points forts, offres et lien à partager.</p></div>
        </div>
      </div>
    </div>
  );
}
