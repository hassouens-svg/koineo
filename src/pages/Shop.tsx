import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CalendarDays, TrendingUp, AlertTriangle, ArrowRight, BadgeCheck, Banknote, Check, Clock, Copy, CreditCard, ExternalLink, Eye, FileText, ImagePlus, Loader2, MapPin, MessageSquare, Minus, Package, Palette, Pencil, Plus, Search, Send, Share2, ShieldCheck, ShoppingBag, Sparkles, Store, Trash2, Truck, Upload, X } from "lucide-react";
import { Drawer, Empty, Toggle } from "../components/ui";
import { CATS } from "../data/vitrine";
import { AgendaTab, Dashboard, OptionsEditor, OptionsPicker, SlotPicker, VariantStockEditor } from "./Agenda";
import { stockFor } from "../lib/shop";
import { PremiumSite, ReviewForm, ReviewsBlock, SiteEditor, useSiteDraft } from "./SiteTemplates";
import { ReportButton } from "../components/Report";
import { toast } from "../lib/demo";
import { useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import {
  CONTACT_RULE, LEGAL, ORDER_STATUS, PAYOUT_STATUS, PLACE, THEMES, addToCart, api, cartCount, clearCart, dbError, eur, getOrder, getProduct, getShop, hasContact, listProducts, listShops, myOrders, myProducts, myShop,
  orderMessages, lineKey, shopReviews, notify, avgRating, serviceFee, feeSettings, hasAgenda, type ProductOption, partStatus, setQty, share, shopLink, shopOrders, slugify, toCents, uploadPhoto, useCart, useQuery, type LegalStatus, type Order, type OrderMessage, type OrderShop, type PayoutSummary, type Product, type Shop, type Theme,
} from "../lib/shop";

const Spinner = () => <div className="grid place-items-center py-20 text-nuit-300"><Loader2 className="h-6 w-6 animate-spin" /></div>;
const Badge = ({ s, d }: { s: string; d?: string }) => {
  const c = /payee|livree|a_preparer|prete|expediee/.test(s) ? "bg-ciel-50 text-ciel-700" : /attente/.test(s) ? "bg-or-50 text-or-700" : "bg-bordeaux-50 text-bordeaux";
  return <span className={`tag ${c}`}>{ORDER_STATUS[s] && !d ? ORDER_STATUS[s] : partStatus(s, d)}</span>;
};
const date = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "");

function NotLive() {
  return <div className="wrap py-16"><Empty title="Les boutiques arrivent bientôt">Cette partie fonctionne avec la base de données KOINÉO en ligne.</Empty></div>;
}

/* ───────────── Carte produit ───────────── */
export function ProductCard({ p }: { p: Product }) {
  const out = p.stock === 0;
  return (
    <Link to={`/produits/${p.id}`} className="group card card-hover block overflow-hidden">
      <div className="relative aspect-square overflow-hidden bg-nuit-50">
        {p.photos[0] ? <img src={p.photos[0]} alt="" className="img-cover transition duration-500 group-hover:scale-[1.03]" /> : <div className="grid h-full place-items-center text-nuit-200"><Package className="h-10 w-10" /></div>}
        {out && <span className="tag absolute left-2 top-2 bg-nuit text-white">{p.kind === "prestation" ? "Complet" : "Épuisé"}</span>}
        {p.kind === "prestation" && !out && <span className="tag absolute left-2 top-2 bg-white/95 text-nuit">Prestation</span>}
      </div>
      <div className="p-3.5">
        <div className="line-clamp-2 text-[14px] font-medium leading-snug">{p.title}</div>
        <div className="mt-1 truncate text-[12px] text-nuit-300">{p.shops?.name}{p.shops?.city ? ` · ${p.shops.city}` : ""}</div>
        <div className="mt-2 text-[16px] font-semibold">{eur(p.price_cents)}</div>
      </div>
    </Link>
  );
}

/* ───────────── Boutiques : vitrine ───────────── */
export function Shops() {
  const s = useSession();
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [products, , loading] = useQuery(() => listProducts({ q: term }), [term]);
  const [shops] = useQuery(() => listShops(), []);
  if (!supabase) return <NotLive />;
  return (
    <div>
      <section className="bg-nuit text-white">
        <div className="wrap flex flex-col gap-6 py-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="eyebrow !text-or">Boutiques KOINÉO</div>
            <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-.02em] sm:text-[42px]">Achetez chez les membres de la communauté</h1>
            <p className="mt-3 text-[15px] text-white/70">Produits et prestations de membres. Paiement protégé : vous payez sur KOINÉO, le vendeur est payé une fois la commande remise.</p>
          </div>
          <Link to={s ? "/ma-boutique" : "/connexion?next=/ma-boutique"} className="btn bg-or text-nuit hover:bg-or-400 self-start"><Store className="h-4 w-4" />Vendre sur KOINÉO</Link>
        </div>
      </section>
      <div className="wrap py-8">
        <form onSubmit={(e) => { e.preventDefault(); setTerm(q.trim()); }} className="relative max-w-xl">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-nuit-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-10" placeholder="Rechercher un produit ou une prestation…" />
        </form>

        {!!shops?.length && !term && (
          <div className="mt-8">
            <h2 className="text-[18px] font-semibold">Les boutiques</h2>
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {shops.map((b) => (
                <Link key={b.id} to={`/boutiques/${b.slug}`} className="card card-hover flex w-[240px] shrink-0 items-center gap-3 p-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded bg-nuit-50">{b.logo_url ? <img src={b.logo_url} alt="" className="img-cover" /> : <Store className="m-3 h-6 w-6 text-nuit-300" />}</div>
                  <div className="min-w-0"><div className="truncate text-[14px] font-medium">{b.name}</div><div className="truncate text-[12px] text-nuit-300">{b.city || "—"} · {b.products?.[0]?.count ?? 0} article{(b.products?.[0]?.count ?? 0) > 1 ? "s" : ""}</div></div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <h2 className="mt-8 text-[18px] font-semibold">{term ? `Résultats pour « ${term} »` : "Nouveautés"}</h2>
        {loading ? <Spinner /> : !products?.length ? (
          <div className="mt-4"><Empty title={term ? "Aucun produit trouvé" : "Aucun produit pour l'instant"}>{term ? "Essayez un autre mot." : "Les premières boutiques ouvrent bientôt. Vous vendez quelque chose ? Ouvrez la vôtre."}</Empty></div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*]:min-w-0">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
      </div>
    </div>
  );
}

/* ───────────── Page publique d'un vendeur (son mini-site) ───────────── */
export function ShopPage() {
  const { slug = "" } = useParams();
  const me = useSession();
  const cart = useCart();
  const [shop, , l1] = useQuery(() => getShop(slug), [slug]);
  const [products] = useQuery(() => (shop ? (shop.owner_id === me?.id ? myProducts(shop.id).then((l) => l.filter((p) => p.active)) : listProducts({ shop: shop.id, limit: 200 })) : Promise.resolve([])), [shop?.id, me?.id]);
  const [reviews, reloadReviews] = useQuery(() => (shop ? shopReviews(shop.id) : Promise.resolve([])), [shop?.id]);
  const draft = useSiteDraft();
  const apercu = /[?&]apercu/.test(location.search);
  if (!supabase) return <NotLive />;
  if (l1) return <Spinner />;
  if (!shop) return <div className="wrap py-16"><Empty title="Page introuvable">Cette page n'existe pas ou n'est pas encore publiée. <Link to="/marketplace" className="text-ciel-600">Voir la Marketplace</Link></Empty></div>;
  const th = THEMES[shop.theme] ?? THEMES.nuit;
  const services = (products ?? []).filter((p) => p.kind === "prestation");
  const goods = (products ?? []).filter((p) => p.kind !== "prestation");
  const own = me?.id === shop.owner_id;
  const doShare = async () => { const r = await share(shop.name, shopLink(shop.slug)); if (r === "copie") toast("Lien copié : collez-le où vous voulez"); };
  const sections = [services.length && ["prestations", "Prestations"], goods.length && ["produits", "Produits"], ["apropos", "À propos"], ["avis", "Avis"]].filter(Boolean) as [string, string][];
  const ownBar = own && !apercu && (
    <div className={`${shop.published ? "bg-ciel-50 text-ciel-700" : "bg-or-50 text-or-700"} px-4 py-2.5 text-center text-[13px]`}>
      {shop.published ? "C'est votre site public, tel que les visiteurs le voient." : "Brouillon : vous seul voyez cette page. Publiez-la depuis Ma boutique → Ma page."}{" "}
      <Link to="/ma-boutique?tab=site" className="font-medium underline">Modifier mon site</Link>
    </div>
  );
  const template = (draft ?? shop.site)?.template;
  if (template && template !== "simple") return <div>{ownBar}<PremiumSite shop={shop} products={products ?? []} reviews={reviews ?? []} reloadReviews={reloadReviews} own={own} draft={draft} /></div>;
  const avg = avgRating(reviews ?? []);
  return (
    <div>
      {own && !apercu && (
        <div className={`${shop.published ? "bg-ciel-50 text-ciel-700" : "bg-or-50 text-or-700"} px-4 py-2.5 text-center text-[13px]`}>
          {shop.published ? "C'est votre page publique, telle que les visiteurs la voient." : "Brouillon : vous seul voyez cette page. Publiez-la depuis Ma boutique → Ma page."}{" "}
          <Link to="/ma-boutique" className="font-medium underline">Modifier ma page</Link>
        </div>
      )}
      <header className={`relative ${th.bg}`}>
        <div className="relative h-[180px] sm:h-[260px]">{shop.cover_url && <img src={shop.cover_url} alt="" className="img-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" /></div>
      </header>
      <div className="wrap">
        <div className="relative z-[1] -mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className={`h-24 w-24 shrink-0 overflow-hidden rounded border-4 border-white bg-white shadow-lift`}>{shop.logo_url ? <img src={shop.logo_url} alt="" className="img-cover" /> : <div className={`grid h-full place-items-center ${th.bg} text-[30px] font-semibold text-white`}>{shop.name.slice(0, 1).toUpperCase()}</div>}</div>
          <div className="flex-1 pb-1">
            <h1 className="title text-[28px] leading-tight sm:pt-14">{shop.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-nuit-400">
              {shop.city && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{shop.city}</span>}
              {shop.verification === "validee" && <span className="flex items-center gap-1 text-ciel-700"><BadgeCheck className="h-4 w-4" />Vendeur vérifié</span>}
              {avg > 0 && <a href="#avis" className="flex items-center gap-1 text-nuit-500">★ {avg.toFixed(1).replace(".", ",")} ({(reviews ?? []).filter((r) => !r.hidden).length} avis)</a>}
              <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />Paiement protégé par KOINÉO</span>
            </div>
          </div>
          <div className="flex gap-2 pb-1">
            <button onClick={doShare} className="btn-ghost btn-sm"><Share2 className="h-4 w-4" />Partager</button>
            {cartCount(cart) > 0 && <Link to="/panier" className={`btn btn-sm ${th.btn}`}><ShoppingBag className="h-4 w-4" />Panier ({cartCount(cart)})</Link>}
          </div>
        </div>
        {shop.tagline && <p className={`mt-5 text-[18px] font-medium ${th.text}`}>{shop.tagline}</p>}
        {!!shop.highlights?.length && <ul className="mt-4 flex flex-wrap gap-2">{shop.highlights.map((h) => <li key={h} className={`flex items-center gap-1.5 border-l-2 ${th.ring} bg-white px-3 py-1.5 text-[13px] font-medium shadow-sm`}><Check className={`h-3.5 w-3.5 ${th.text}`} />{h}</li>)}</ul>}

        {sections.length > 1 && (
          <nav className="sticky top-[65px] z-10 -mx-4 md:top-[110px] lg:top-[118px] mt-6 flex gap-1 overflow-x-auto border-b border-ligne bg-white/95 px-4 backdrop-blur scrollbar-none lg:top-[72px]">
            {sections.map(([id, l]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="shrink-0 px-3 py-3 text-[14px] font-medium text-nuit-500 hover:text-nuit">{l}</a>)}
          </nav>
        )}

        {!!services.length && (
          <section id="prestations" className="scroll-mt-32 pt-8">
            <h2 className="text-[20px] font-semibold">Prestations</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 [&>*]:min-w-0">{services.map((p) => <ServiceRow key={p.id} p={{ ...p, shops: p.shops ?? shop }} btn={th.btn} own={own} />)}</div>
          </section>
        )}
        {!!goods.length && (
          <section id="produits" className="scroll-mt-32 pt-8">
            <h2 className="text-[20px] font-semibold">Produits</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*]:min-w-0">{goods.map((p) => <ProductCard key={p.id} p={{ ...p, shops: p.shops ?? shop }} />)}</div>
          </section>
        )}
        {products && !products.length && <div className="pt-8"><Empty title="Rien en vente pour l'instant">Revenez bientôt.</Empty></div>}

        <section id="apropos" className="scroll-mt-32 grid gap-8 py-10 lg:grid-cols-[1.4fr_1fr] grid-cols-1 [&>*]:min-w-0">
          <div>
            <h2 className="text-[20px] font-semibold">À propos</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-nuit-500">{shop.description || "Ce vendeur n'a pas encore écrit sa présentation."}</p>
            {!!goods.length && <div className="mt-5 grid gap-1 text-[14px] text-nuit-500">{shop.pickup && <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-nuit-300" />Retrait {shop.city ? `à ${shop.city}` : "sur place"}{shop.pickup_info ? ` · ${shop.pickup_info}` : ""}</div>}{shop.delivery && <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-nuit-300" />Livraison {shop.delivery_cents ? eur(shop.delivery_cents) : "offerte"}{shop.free_from_cents ? `, offerte dès ${eur(shop.free_from_cents)}` : ""}</div>}</div>}
          </div>
          <TrustBox />
        </section>
        <section className="border-t border-ligne py-10"><ReviewsBlock shop={shop} reviews={reviews ?? []} reload={reloadReviews} own={own} /></section>
        {!own && <div className="pb-10 text-center"><ReportButton kind="boutique" refId={shop.id} label="Signaler cette page" /></div>}
      </div>
    </div>
  );
}

function TrustBox() {
  return (
    <div className="border border-ligne bg-ivoire p-5 text-[14px] text-nuit-500">
      <h3 className="flex items-center gap-2 font-semibold text-nuit"><ShieldCheck className="h-4 w-4 text-ciel" />Tout se passe sur KOINÉO</h3>
      <ul className="mt-3 grid gap-2">
        <li>• Vous payez par carte sur KOINÉO, jamais en direct.</li>
        <li>• Vous échangez avec le vendeur dans la messagerie de votre commande : pas besoin de donner votre numéro.</li>
        <li>• Le vendeur est payé une fois la commande remise ou la prestation réalisée.</li>
        <li>• Un souci ? <Link to="/contact" className="text-ciel-600">Écrivez à l'équipe</Link>.</li>
      </ul>
    </div>
  );
}

function ServiceRow({ p, btn, own }: { p: Product; btn: string; own: boolean }) {
  const nav = useNavigate();
  return (
    <div className="card flex gap-4 p-4">
      <Link to={`/produits/${p.id}`} className="h-20 w-20 shrink-0 overflow-hidden rounded bg-nuit-50">{p.photos[0] ? <img src={p.photos[0]} alt="" className="img-cover" /> : <Sparkles className="m-6 h-8 w-8 text-nuit-200" />}</Link>
      <div className="min-w-0 flex-1">
        <Link to={`/produits/${p.id}`} className="line-clamp-2 text-[15px] font-medium leading-snug">{p.title}</Link>
        <div className="mt-1 flex flex-wrap gap-x-3 text-[12px] text-nuit-400">{p.duration && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.duration}</span>}{p.place && <span>{PLACE[p.place]}</span>}</div>
        <div className="mt-2 flex items-center justify-between gap-2"><span className="text-[16px] font-semibold">{eur(p.price_cents)}</span>{!own && p.stock !== 0 && <button onClick={() => { addToCart(p); nav("/panier"); }} className={`btn btn-sm ${btn}`}>Réserver</button>}</div>
      </div>
    </div>
  );
}

/* ───────────── Fiche produit ───────────── */
export function ProductPage() {
  const { id = "" } = useParams();
  const s = useSession();
  const nav = useNavigate();
  const [p, , loading] = useQuery(() => getProduct(id), [id]);
  const [img, setImg] = useState(0);
  const [qty, setQ] = useState(1);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [shopFull] = useQuery(async () => (p?.shop_id && supabase ? ((await supabase.from("shops").select("*").eq("id", p.shop_id).maybeSingle()).data as Shop | null) : null), [p?.shop_id]);
  if (!supabase) return <NotLive />;
  if (loading) return <Spinner />;
  if (!p) return <div className="wrap py-16"><Empty title="Produit introuvable"><Link to="/marketplace" className="text-ciel-600">Voir la Marketplace</Link></Empty></div>;
  const own = !!s?.id && (p.shops as { owner_id?: string } | undefined)?.owner_id === s.id;
  const svc = p.kind === "prestation";
  const buyable = (p.shops as { published?: boolean } | undefined)?.published !== false && p.stock !== 0 && p.active;
  const options = (p.options ?? []).filter((o: ProductOption) => o.name && o.values?.length);
  const missing = options.find((o) => !choice[o.name]);
  const left = stockFor(p, missing ? undefined : choice);
  const outOf = (c: Record<string, string>) => options.every((o) => c[o.name]) && stockFor(p, c) === 0;
  const agenda = svc && hasAgenda(shopFull);
  const add = (go: boolean) => { if (missing) { toast(`Choisissez « ${missing.name} »`, "error"); return; } if (left === 0) { toast("Ce choix est épuisé", "error"); return; } addToCart(p, qty, { choice: options.length ? choice : undefined }); toast("Ajouté au panier"); if (go) nav("/panier"); };
  return (
    <div className="wrap py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[12px] text-nuit-300"><Link to="/marketplace">Marketplace</Link> / <Link to={`/boutiques/${p.shops?.slug}`}>{p.shops?.name}</Link> / <span className="text-nuit-500">{p.title}</span></nav>
      <div className="grid gap-10 lg:grid-cols-[1fr_400px] grid-cols-1 [&>*]:min-w-0">
        <div>
          <div className="aspect-square overflow-hidden rounded bg-nuit-50 sm:aspect-[4/3]">{p.photos[img] ? <img src={p.photos[img]} alt={p.title} className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-nuit-200"><Package className="h-14 w-14" /></div>}</div>
          {p.photos.length > 1 && <div className="mt-2 flex gap-2 overflow-x-auto">{p.photos.map((u, i) => <button key={u} onClick={() => setImg(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded border-2 ${i === img ? "border-nuit" : "border-transparent"}`}><img src={u} alt="" className="img-cover" /></button>)}</div>}
          {p.description && <section className="mt-8 border-t border-ligne pt-6"><h2 className="text-[18px] font-semibold">Description</h2><p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-nuit-500">{p.description}</p></section>}
        </div>
        <aside className="lg:sticky lg:top-[140px] lg:self-start">
          <div className="card p-6">
            <h1 className="title text-[24px] leading-tight">{p.title}</h1>
            <Link to={`/boutiques/${p.shops?.slug}`} className="mt-1 inline-flex items-center gap-1 text-[13px] text-ciel-600"><Store className="h-3.5 w-3.5" />{p.shops?.name}</Link>
            <div className="mt-4 text-[28px] font-semibold">{eur(p.price_cents)}</div>
            {svc ? (
              <div className="mt-2 grid gap-1 text-[13px] text-nuit-500">{p.duration && <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-nuit-300" />{p.duration}</span>}{p.place && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-nuit-300" />{PLACE[p.place]}</span>}{p.stock !== null && <span>{p.stock === 0 ? "Complet" : `${p.stock} place${p.stock > 1 ? "s" : ""} disponible${p.stock > 1 ? "s" : ""}`}</span>}</div>
            ) : <div className="mt-1 text-[13px] text-nuit-400">{p.stock === null ? "En stock" : p.stock === 0 ? "Épuisé" : `${p.stock} disponible${p.stock > 1 ? "s" : ""}`}</div>}
            {buyable && !own && agenda && shopFull ? <SlotPicker p={p} shop={shopFull} btn="btn-accent" /> : buyable && !own ? (
              <>
                {!!options.length && <OptionsPicker options={options} value={choice} onChange={(c) => { setChoice(c); setQ(1); }} out={p.variant_stock ? outOf : undefined} />}
                {!missing && p.variant_stock && left !== null && <p className={`mt-2 text-[13px] ${left === 0 ? "text-bordeaux" : "text-nuit-400"}`}>{left === 0 ? "Épuisé dans ce choix" : `${left} disponible${left > 1 ? "s" : ""} dans ce choix`}</p>}
                <div className="mt-5 flex items-center gap-3">
                  <span className="text-[13px] text-nuit-400">Quantité</span>
                  <div className="flex items-center border border-ligne"><button onClick={() => setQ(Math.max(1, qty - 1))} className="grid h-10 w-10 place-items-center" aria-label="Moins"><Minus className="h-4 w-4" /></button><span className="w-8 text-center text-[15px] font-medium">{qty}</span><button onClick={() => setQ(Math.min(left ?? 99, qty + 1))} className="grid h-10 w-10 place-items-center" aria-label="Plus"><Plus className="h-4 w-4" /></button></div>
                </div>
                <div className="mt-5 grid gap-2">
                  <button onClick={() => add(true)} className="btn-accent w-full"><CreditCard className="h-4 w-4" />{svc ? "Réserver et payer" : "Acheter maintenant"}</button>
                  <button onClick={() => add(false)} className="btn-ghost w-full"><ShoppingBag className="h-4 w-4" />Ajouter au panier</button>
                </div>
              </>
            ) : (
              <div className="mt-5 bg-nuit-50 px-4 py-3 text-[13px] text-nuit-500">{own ? "C'est un article de votre boutique." : p.stock === 0 ? (svc ? "Cette prestation est complète." : "Cet article est épuisé.") : "Cet article n'est pas disponible en ce moment."}</div>
            )}
            <ul className="mt-6 grid gap-2 border-t border-ligne pt-5 text-[13px] text-nuit-400">
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-ciel" />Paiement protégé : le vendeur est payé après la remise</li>
              <li className="flex items-center gap-2"><MessageSquare className="h-4 w-4 text-ciel" />{svc ? (agenda ? "Vous choisissez votre créneau dans l'agenda du vendeur" : "Vous fixez le rendez-vous dans la messagerie de la commande") : "Retrait ou livraison au choix dans le panier"}</li>
            </ul>
            {!own && <div className="mt-4 text-right"><ReportButton kind="produit" refId={p.id} label="Signaler cette offre" /></div>}
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ───────────── Panier ───────────── */
export function CartPage() {
  const cart = useCart();
  const s = useSession();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [shops, setShops] = useState<Record<string, Shop>>({});
  const [delivery, setDelivery] = useState<Record<string, "retrait" | "livraison" | "prestation">>({});
  const [busy, setBusy] = useState(false);
  const shopIds = useMemo(() => [...new Set(cart.map((l) => l.shop_id))], [cart]);
  useEffect(() => {
    if (!supabase || !shopIds.length) return;
    supabase.from("shops").select("*").in("id", shopIds).then(({ data }) => setShops(Object.fromEntries((data ?? []).map((x) => [x.id, x as Shop]))));
  }, [shopIds.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (params.get("paiement") === "annule") toast("Paiement annulé : votre panier est conservé", "info"); }, [params]);

  const groups = shopIds.map((id) => {
    const lines = cart.filter((l) => l.shop_id === id);
    const shop = shops[id];
    const subtotal = lines.reduce((n, l) => n + l.price_cents * l.qty, 0);
    const svcOnly = lines.every((l) => l.kind === "prestation");
    const mode = svcOnly ? "prestation" : delivery[id] ?? (shop && !shop.pickup ? "livraison" : "retrait");
    const ship = shop && mode === "livraison" && !(shop.free_from_cents && subtotal >= shop.free_from_cents) ? shop.delivery_cents : 0;
    return { id, lines, shop, subtotal, mode, ship, svcOnly };
  });
  const [fs] = useQuery(feeSettings, []);
  const clientBase = groups.filter((g) => g.shop && (g.shop.fees_payer ?? "client") === "client").reduce((n, g) => n + g.subtotal + g.ship, 0);
  const service = serviceFee(clientBase, fs);
  const total = groups.reduce((n, g) => n + g.subtotal + g.ship, 0) + service;

  const pay = async () => {
    if (!s) { nav("/connexion?next=/panier"); return; }
    setBusy(true);
    try {
      const r = await api<{ url: string }>("checkout", { items: cart.map((l) => ({ id: l.id, qty: l.qty, choice: l.choice, booking: l.booking })), delivery: Object.fromEntries(groups.map((g) => [g.id, g.mode])) });
      location.href = r.url;
    } catch (e) { toast((e as Error).message, "error"); setBusy(false); }
  };

  if (!cart.length) return <div className="wrap py-16"><Empty title="Votre panier est vide"><Link to="/marketplace" className="btn-primary mt-4">Voir la Marketplace</Link></Empty></div>;
  return (
    <div className="wrap py-8">
      <h1 className="title text-[28px]">Mon panier <span className="text-nuit-300">({cartCount(cart)})</span></h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px] grid-cols-1 [&>*]:min-w-0">
        <div className="grid gap-5">
          {groups.map((g) => (
            <section key={g.id} className="card">
              <div className="flex items-center justify-between border-b border-ligne px-5 py-3"><Link to={`/boutiques/${g.shop?.slug ?? ""}`} className="flex items-center gap-2 text-[14px] font-semibold"><Store className="h-4 w-4 text-nuit-300" />{g.lines[0].shop_name}</Link><span className="text-[13px] text-nuit-400">{eur(g.subtotal)}</span></div>
              {g.lines.map((l) => (
                <div key={lineKey(l)} className="flex items-center gap-3 border-b border-ligne px-5 py-3 last:border-0">
                  <Link to={`/produits/${l.id}`} className="h-16 w-16 shrink-0 overflow-hidden rounded bg-nuit-50">{l.photo ? <img src={l.photo} alt="" className="img-cover" /> : <Package className="m-5 h-6 w-6 text-nuit-200" />}</Link>
                  <div className="min-w-0 flex-1"><Link to={`/produits/${l.id}`} className="line-clamp-2 text-[14px] font-medium">{l.title}</Link>{l.variant && <div className="text-[12px] text-nuit-500">{l.variant}</div>}<div className="text-[13px] text-nuit-400">{eur(l.price_cents)}</div></div>
                  <div className="flex items-center border border-ligne"><button onClick={() => setQty(lineKey(l), l.qty - 1)} className="grid h-9 w-9 place-items-center" aria-label="Moins"><Minus className="h-3.5 w-3.5" /></button><span className="w-7 text-center text-[14px]">{l.qty}</span><button onClick={() => setQty(lineKey(l), l.qty + 1)} className="grid h-9 w-9 place-items-center" aria-label="Plus"><Plus className="h-3.5 w-3.5" /></button></div>
                  <button onClick={() => setQty(lineKey(l), 0)} className="grid h-9 w-9 place-items-center text-nuit-300 hover:text-bordeaux" aria-label="Retirer"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              {g.shop && g.svcOnly && <div className="bg-nuit-50/60 px-5 py-3 text-[13px] text-nuit-500">{g.lines.some((l) => l.booking) ? "Prestation : votre rendez-vous est réservé, il sera confirmé dès le paiement." : "Prestation : après le paiement, vous fixez le rendez-vous avec le vendeur dans la messagerie de la commande."}</div>}
              {g.shop && !g.svcOnly && (
                <div className="grid gap-2 bg-nuit-50/60 px-5 py-3 sm:grid-cols-2">
                  {g.shop.pickup && <label className={`chip cursor-pointer ${g.mode === "retrait" ? "chip-on" : "chip-off"}`}><input type="radio" className="sr-only" checked={g.mode === "retrait"} onChange={() => setDelivery((d) => ({ ...d, [g.id]: "retrait" }))} /><MapPin className="h-3.5 w-3.5" />Retrait {g.shop.city ? `à ${g.shop.city}` : "sur place"} · gratuit</label>}
                  {g.shop.delivery && <label className={`chip cursor-pointer ${g.mode === "livraison" ? "chip-on" : "chip-off"}`}><input type="radio" className="sr-only" checked={g.mode === "livraison"} onChange={() => setDelivery((d) => ({ ...d, [g.id]: "livraison" }))} /><Truck className="h-3.5 w-3.5" />Livraison · {g.ship || g.mode !== "livraison" ? eur(g.shop.delivery_cents) : "offerte"}</label>}
                </div>
              )}
            </section>
          ))}
          <button onClick={clearCart} className="justify-self-start text-[13px] text-nuit-400 hover:text-bordeaux">Vider le panier</button>
        </div>
        <aside className="lg:sticky lg:top-[140px] lg:self-start">
          <div className="card p-6">
            <div className="flex justify-between text-[14px] text-nuit-500"><span>Articles</span><span>{eur(groups.reduce((n, g) => n + g.subtotal, 0))}</span></div>
            <div className="mt-2 flex justify-between text-[14px] text-nuit-500"><span>Livraison</span><span>{eur(groups.reduce((n, g) => n + g.ship, 0))}</span></div>
            {!!service && <div className="mt-2 flex justify-between text-[14px] text-nuit-500"><span title="Paiement sécurisé et fonctionnement de KOINÉO">Frais de service</span><span>{eur(service)}</span></div>}
            <div className="mt-4 flex justify-between border-t border-ligne pt-4 text-[18px] font-semibold"><span>Total</span><span>{eur(total)}</span></div>
            {!!service && <p className="mt-2 text-[12px] text-nuit-400">Les frais de service couvrent le paiement sécurisé par carte et le fonctionnement de KOINÉO. Le vendeur reçoit le prix affiché.</p>}
            <button onClick={pay} disabled={busy} className="btn-accent mt-5 w-full disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}{s ? "Payer" : "Se connecter pour payer"}</button>
            <p className="mt-3 flex items-center gap-1.5 text-[12px] text-nuit-400"><ShieldCheck className="h-4 w-4 text-ciel" />Paiement protégé par KOINÉO (Stripe) : le vendeur n'est payé qu'une fois la commande remise.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ───────────── Confirmation et détail d'une commande ───────────── */
export function OrderPage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const justPaid = params.get("paiement") === "ok";
  const [order, reload, loading] = useQuery(() => getOrder(id), [id]);
  useEffect(() => { if (justPaid) clearCart(); }, [justPaid]);
  // Le paiement est confirmé par Stripe quelques secondes après le retour : on actualise.
  useEffect(() => {
    if (!order || order.status !== "en_attente" || !justPaid) return;
    const t = setTimeout(reload, 2500);
    return () => clearTimeout(t);
  }, [order, justPaid, reload]);
  if (loading && !order) return <Spinner />;
  if (!order) return <div className="wrap py-16"><Empty title="Commande introuvable" /></div>;
  return (
    <div className="wrap max-w-3xl py-10">
      {order.status === "payee" ? (
        <div className="flex items-center gap-3 bg-ciel-50 px-5 py-4 text-ciel-700"><Check className="h-5 w-5" /><div><div className="font-semibold">Merci, votre commande est payée.</div><div className="text-[13px]">Le vendeur est prévenu. Échangez avec lui ci-dessous, dans la messagerie de la commande. Un reçu vous a été envoyé par e-mail.</div></div></div>
      ) : order.status === "en_attente" ? (
        <div className="flex items-center gap-3 bg-or-50 px-5 py-4 text-or-700"><Loader2 className="h-5 w-5 animate-spin" /><div className="font-medium">Confirmation du paiement en cours…</div></div>
      ) : <div className="bg-nuit-50 px-5 py-4 text-nuit-500">{ORDER_STATUS[order.status]}</div>}
      <OrderCard o={order} />
      <Link to="/mon-espace?tab=commandes" className="mt-6 inline-flex items-center gap-1 text-[14px] text-ciel-600">Toutes mes commandes <ArrowRight className="h-4 w-4" /></Link>
    </div>
  );
}

export function OrderCard({ o }: { o: Order }) {
  return (
    <div className="card mt-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ligne px-5 py-3"><div className="text-[14px] font-semibold">Commande n° {o.number}<span className="ml-2 font-normal text-nuit-300">{date(o.created_at)}</span></div><div className="flex items-center gap-3"><Badge s={o.status} /><span className="text-[15px] font-semibold">{eur(o.total_cents)}</span></div></div>
      {o.order_shops?.map((part) => (
        <div key={part.id} className="border-b border-ligne px-5 py-4 last:border-0">
          <div className="flex flex-wrap items-center justify-between gap-2"><Link to={`/boutiques/${part.shops?.slug}`} className="flex items-center gap-2 text-[14px] font-medium"><Store className="h-4 w-4 text-nuit-300" />{part.shops?.name}</Link>{o.status === "payee" && <Badge s={part.status} d={part.delivery} />}</div>
          {part.order_items?.map((it) => <div key={it.id} className="mt-2 flex items-center gap-3 text-[14px]"><div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-nuit-50">{it.photo && <img src={it.photo} alt="" className="img-cover" />}</div><span className="flex-1">{it.qty} × {it.title}{it.variant && <span className="block text-[12px] text-nuit-400">{it.variant}</span>}</span><span className="text-nuit-500">{eur(it.unit_cents * it.qty)}</span></div>)}
          <div className="mt-2 text-[13px] text-nuit-400">{part.delivery === "prestation" ? "Prestation : fixez le rendez-vous dans la messagerie" : part.delivery === "retrait" ? `Retrait${part.shops?.city ? ` à ${part.shops.city}` : ""}${part.shops?.pickup_info ? ` · ${part.shops.pickup_info}` : ""}` : `Livraison ${part.shipping_cents ? eur(part.shipping_cents) : "offerte"}`}{part.tracking ? ` · Suivi : ${part.tracking}` : ""}</div>
          {o.status === "payee" && part.status === "livree" && <ReviewForm partId={part.id} shopName={part.shops?.name ?? "ce vendeur"} />}
          {o.status === "payee" && <OrderChat partId={part.id} who="acheteur" />}
        </div>
      ))}
    </div>
  );
}

/** Messagerie de la commande : acheteur et vendeur échangent sans se donner leurs coordonnées. */
export function OrderChat({ partId, who }: { partId: string; who: "acheteur" | "vendeur" }) {
  const me = useSession();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<OrderMessage[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => orderMessages(partId).then(setMsgs);
  useEffect(() => { if (!open) return; void load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !supabase) return;
    if (hasContact(body)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const { data: sent, error } = await supabase.from("order_messages").insert({ order_shop_id: partId, body }).select("id").single();
    setBusy(false);
    if (error) { toast(dbError(error.message), "error"); return; }
    if (sent) notify("order_message", sent.id);
    setText(""); void load();
  };
  return (
    <div className="mt-3">
      <button onClick={() => setOpen(!open)} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ciel-600"><MessageSquare className="h-4 w-4" />{open ? "Fermer la messagerie" : who === "acheteur" ? "Écrire au vendeur" : "Écrire à l'acheteur"}</button>
      {open && (
        <div className="mt-2 border border-ligne">
          <div className="max-h-64 space-y-2 overflow-y-auto bg-nuit-50/50 p-3">
            {msgs === null ? <div className="text-[13px] text-nuit-300">Chargement…</div> : !msgs.length ? <div className="text-[13px] text-nuit-400">Aucun message. {who === "acheteur" ? "Posez votre question ou proposez un créneau." : "Prévenez l'acheteur, proposez un créneau ou un lieu de remise."}</div> :
              msgs.map((m) => <div key={m.id} className={`max-w-[85%] px-3 py-2 text-[14px] ${m.sender_id === me?.id ? "ml-auto bg-nuit text-white" : "bg-white"}`}><div className="whitespace-pre-line">{m.body}</div><div className={`mt-0.5 text-[11px] ${m.sender_id === me?.id ? "text-white/60" : "text-nuit-300"}`}>{new Date(m.created_at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div></div>)}
          </div>
          <form onSubmit={send} className="flex border-t border-ligne"><input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} className="min-w-0 flex-1 px-3 py-2.5 text-[14px] outline-none" placeholder="Votre message…" /><button disabled={busy || !text.trim()} className="grid w-12 place-items-center text-ciel-600 disabled:opacity-40" aria-label="Envoyer">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</button></form>
          <p className="border-t border-ligne px-3 py-2 text-[11px] text-nuit-400">Pas de numéro, d'e-mail ni de lien WhatsApp : tout reste sur KOINÉO, c'est ce qui vous protège.</p>
        </div>
      )}
    </div>
  );
}

/** Onglet « Mes commandes » de Mon espace. */
export function MyOrdersTab() {
  const s = useSession();
  const [orders, , loading] = useQuery(() => (s?.id ? myOrders(s.id) : Promise.resolve([])), [s?.id]);
  if (!supabase || !s?.id) return <Empty title="Aucune commande">Vos achats dans les boutiques apparaîtront ici.</Empty>;
  if (loading) return <Spinner />;
  const list = (orders ?? []).filter((o) => o.status !== "en_attente" || Date.now() - +new Date(o.created_at) < 3600e3);
  if (!list.length) return <Empty title="Aucune commande"><Link to="/marketplace" className="text-ciel-600">Découvrir la Marketplace</Link></Empty>;
  return <div>{list.map((o) => <OrderCard key={o.id} o={o} />)}</div>;
}

/* ───────────── Espace vendeur : Ma boutique ───────────── */
const SHOP_TABS = [["tableau", "Tableau de bord", TrendingUp], ["boutique", "Ma page", Palette], ["site", "Mon site premium", Sparkles], ["produits", "Produits et prestations", Package], ["commandes", "Commandes", ShoppingBag], ["agenda", "Agenda et rendez-vous", CalendarDays], ["paiements", "Argent et virements", Banknote], ["statut", "Mon statut", FileText]] as const;

export function MyShop() {
  const s = useSession();
  const [params, setParams] = useSearchParams();
  const [shop, reload, loading] = useQuery(() => (s?.id ? myShop(s.id) : Promise.resolve(null)), [s?.id]);
  const tab = params.get("tab") ?? "tableau";
  // Retour du formulaire Stripe : on met à jour l'état des paiements.
  useEffect(() => {
    const st = params.get("stripe");
    if (!st || !shop) return;
    api("shop-onboard", { action: "status" }).then(reload).catch(() => undefined);
    setParams({ tab: "paiements" }, { replace: true });
    if (st === "retour") toast("Merci ! Stripe vérifie vos informations.");
  }, [params.get("stripe"), shop?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!supabase || !s?.id) return <NotLive />;
  if (loading) return <Spinner />;
  if (!shop) return <div className="wrap max-w-3xl py-10"><h1 className="title text-[28px]">Ouvrir ma boutique</h1><p className="mt-2 text-[15px] text-nuit-400">Vendez vos produits ou vos services aux membres de KOINÉO. C'est gratuit. Vous avez votre propre page, avec un lien à partager, et vous demandez vos virements quand vous voulez.</p><Steps /><LimitsInfo /><ShopForm onSaved={reload} /></div>;
  const doShare = async () => { const r = await share(shop.name, shopLink(shop.slug)); if (r === "copie") toast("Lien copié : collez-le où vous voulez"); };

  return (
    <div className="wrap py-8">
      <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-ligne pb-5">
        <div className="h-14 w-14 overflow-hidden rounded bg-nuit-50">{shop.logo_url ? <img src={shop.logo_url} alt="" className="img-cover" /> : <Store className="m-4 h-6 w-6 text-nuit-300" />}</div>
        <div className="min-w-0 flex-1"><h1 className="title text-[24px]">{shop.name}</h1><div className="mt-0.5 flex flex-wrap items-center gap-3 text-[13px]"><Link to={`/s/${shop.slug}`} className="inline-flex items-center gap-1 text-ciel-600"><Eye className="h-3.5 w-3.5" />Voir ma page</Link><button onClick={doShare} className="inline-flex items-center gap-1 text-ciel-600"><Share2 className="h-3.5 w-3.5" />Partager le lien</button></div></div>
        <div className="flex flex-wrap gap-2">
          {shop.status === "suspendue" ? <span className="tag bg-bordeaux-50 text-bordeaux">Suspendue par l'équipe</span> : shop.published ? <span className="tag bg-ciel-50 text-ciel-700">Page publiée</span> : <button onClick={() => setParams({ tab: "boutique" })} className="tag bg-or-50 text-or-700">Brouillon, à publier</button>}
          {!shop.charges_enabled && <button onClick={() => setParams({ tab: "paiements" })} className="tag bg-or-50 text-or-700">RIB à enregistrer</button>}
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr] grid-cols-1 [&>*]:min-w-0">
        <nav className="flex gap-1 overflow-x-auto scrollbar-none lg:flex-col">
          {SHOP_TABS.map(([k, l, I]) => <button key={k} onClick={() => setParams({ tab: k })} className={`flex shrink-0 items-center gap-3 rounded px-3 py-2.5 text-left text-[14px] ${tab === k ? "bg-nuit-50 font-medium text-nuit" : "text-nuit-400 hover:text-nuit"}`}><I className="h-4 w-4" strokeWidth={1.7} />{l}</button>)}
        </nav>
        <div className="min-w-0">
          {tab === "tableau" && <Dashboard shop={shop} go={(t) => setParams({ tab: t })} />}
          {tab === "agenda" && <AgendaTab shop={shop} reload={reload} />}
          {tab === "boutique" && <ShopForm shop={shop} onSaved={reload} />}
          {tab === "site" && <SiteEditor shop={shop} reload={reload} />}
          {tab === "produits" && <ProductsTab shop={shop} />}
          {tab === "commandes" && <SellerOrders shop={shop} />}
          {tab === "paiements" && <Payments shop={shop} reload={reload} goStatus={() => setParams({ tab: "statut" })} />}
          {tab === "statut" && <StatusTab shop={shop} reload={reload} />}
        </div>
      </div>
    </div>
  );
}

function Steps() {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-3">
      {[["1", "Créez votre page", "Nom, présentation, couleurs. Vous la publiez quand elle est prête."], ["2", "Ajoutez vos offres", "Produits ou prestations : photos, prix, durée."], ["3", "Encaissez", "Enregistrez votre RIB, puis demandez vos virements."]].map(([n, t, d]) => (
        <li key={n} className="border-l-2 border-or pl-4"><div className="text-[22px] font-semibold text-or">{n}</div><div className="text-[14px] font-medium">{t}</div><div className="text-[13px] text-nuit-400">{d}</div></li>
      ))}
    </ol>
  );
}

/** Ce que l'on peut encaisser, selon son statut. Affiché à la création et dans « Mon statut ». */
export function LimitsInfo({ limit = 200000 }: { limit?: number }) {
  return (
    <div className="mt-6 border border-ligne bg-ivoire p-5 text-[14px] text-nuit-500">
      <h3 className="font-semibold text-nuit">Combien puis-je encaisser ?</h3>
      <ul className="mt-3 grid gap-2.5">
        <li><b className="text-nuit">Pour démarrer, sans justificatif :</b> jusqu'à {eur(limit)} de virements au total. Il suffit d'enregistrer votre RIB.</li>
        <li><b className="text-nuit">Au-delà :</b> déposez un justificatif dans « Mon statut » (avis de situation SIRENE ou attestation URSSAF pour une micro-entreprise, extrait Kbis pour une société, statuts pour une association). L'équipe le vérifie et lève le plafond.</li>
        <li><b className="text-nuit">Vous vendez vos affaires personnelles de temps en temps ?</b> Pas besoin de statut. Comme toutes les plateformes, KOINÉO doit déclarer chaque année aux impôts les vendeurs qui dépassent 30 ventes ou 2 000 € (règle européenne DAC7).</li>
        <li><b className="text-nuit">Vous proposez des services ou vendez régulièrement ?</b> C'est une activité : il faut un statut. Le plus simple est la micro-entreprise, gratuite et créée en ligne sur autoentrepreneur.urssaf.fr. Elle a un plafond de chiffre d'affaires par an (en 2025 : 77 700 € pour les services, 188 700 € pour la vente de marchandises ; vérifiez les montants à jour sur urssaf.fr).</li>
      </ul>
    </div>
  );
}

function TrustRule() {
  return <p className="flex gap-2 border-l-2 border-ciel bg-ciel-50 px-4 py-3 text-[13px] text-nuit-500"><ShieldCheck className="h-4 w-4 shrink-0 text-ciel-600" /><span><b className="text-nuit">Règle de confiance :</b> pas de numéro de téléphone, d'e-mail ni de lien WhatsApp dans vos textes. Les clients paient et vous écrivent sur KOINÉO, ce qui protège tout le monde. Les textes qui en contiennent sont refusés.</span></p>;
}

function PhotoInput({ value, onChange, label }: { value: string | null; onChange: (u: string | null) => void; label: string }) {
  const s = useSession();
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <span className="label">{label}</span>
      <label className="relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded border border-dashed border-nuit-200 bg-nuit-50 text-nuit-300 hover:border-nuit">
        {value ? <img src={value} alt="" className="img-cover" /> : busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
        <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f || !s?.id) return; setBusy(true); const u = await uploadPhoto(s.id, f); setBusy(false); if (u) onChange(u); else toast("Photo non envoyée", "error"); }} />
      </label>
      {value && <button type="button" onClick={() => onChange(null)} className="mt-1 text-[12px] text-nuit-400 hover:text-bordeaux">Retirer</button>}
    </div>
  );
}

function ShopForm({ shop, onSaved }: { shop?: Shop; onSaved: () => void }) {
  const s = useSession();
  const [f, setF] = useState({
    name: shop?.name ?? "", tagline: shop?.tagline ?? "", description: shop?.description ?? "", city: shop?.city ?? s?.city ?? "",
    logo_url: shop?.logo_url ?? null, cover_url: shop?.cover_url ?? null, pickup: shop?.pickup ?? true, pickup_info: shop?.pickup_info ?? "", delivery: shop?.delivery ?? false,
    delivery_price: (shop ? shop.delivery_cents / 100 : 5).toString().replace(".", ","), free: shop?.free_from_cents ? (shop.free_from_cents / 100).toString().replace(".", ",") : "",
    theme: shop?.theme ?? "nuit", h1: shop?.highlights?.[0] ?? "", h2: shop?.highlights?.[1] ?? "", h3: shop?.highlights?.[2] ?? "", published: shop?.published ?? false,
  } as Record<string, string | boolean | null>);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: string | boolean | null) => setF((x) => ({ ...x, [k]: v }));
  const txt = (k: string) => String(f[k] ?? "");
  const save = async (e?: React.FormEvent, publish?: boolean) => {
    e?.preventDefault();
    if (!f.pickup && !f.delivery) { toast("Choisissez au moins le retrait ou la livraison (pour une prestation, gardez le retrait : il ne s'applique qu'aux produits)", "error"); return; }
    const highlights = [txt("h1"), txt("h2"), txt("h3")].map((x) => x.trim()).filter(Boolean);
    if (hasContact(txt("name"), txt("tagline"), txt("description"), txt("pickup_info"), ...highlights)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const row = {
      name: txt("name").trim(), slug: shop?.slug || slugify(txt("name")) || `boutique-${Date.now()}`, tagline: f.tagline || null, description: f.description || null, city: f.city || null,
      logo_url: f.logo_url, cover_url: f.cover_url, pickup: !!f.pickup, pickup_info: f.pickup_info || null, delivery: !!f.delivery,
      delivery_cents: f.delivery ? toCents(txt("delivery_price")) : 0, free_from_cents: f.free ? toCents(txt("free")) : null, owner_id: s!.id,
      theme: f.theme, highlights, published: publish ?? !!f.published,
    };
    let { error } = shop ? await supabase!.from("shops").update(row).eq("id", shop.id) : await supabase!.from("shops").insert(row);
    if (error?.code === "23505" && !shop) ({ error } = await supabase!.from("shops").insert({ ...row, slug: `${row.slug}-${Math.random().toString(36).slice(2, 6)}` }));
    setBusy(false);
    if (error) { toast(error.code === "23505" ? "Vous avez déjà une boutique" : "Enregistrement impossible : " + dbError(error.message), "error"); return; }
    if (publish !== undefined) set("published")(publish);
    toast(!shop ? "Page créée ! Ajoutez vos produits ou prestations, puis publiez-la." : publish === true ? "Votre page est en ligne. Partagez son lien !" : publish === false ? "Page retirée : elle n'est plus visible" : "Modifications enregistrées");
    onSaved();
  };
  const link = shop ? shopLink(shop.slug) : "";
  return (
    <form onSubmit={save} className="mt-6 grid gap-5">
      {shop && (
        <div className={`card flex flex-col gap-3 p-5 sm:flex-row sm:items-center ${f.published ? "" : "border-or"}`}>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-semibold">{f.published ? "Votre page est en ligne" : "Votre page est en brouillon"}</div>
            <div className="mt-1 flex items-center gap-2 text-[13px] text-nuit-400"><span className="truncate">{link}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(link); toast("Lien copié"); } catch { toast(link, "info"); } }} className="shrink-0 text-ciel-600" aria-label="Copier le lien"><Copy className="h-4 w-4" /></button></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/s/${shop.slug}`} className="btn-ghost btn-sm"><Eye className="h-4 w-4" />Aperçu</Link>
            {f.published ? <button type="button" disabled={busy} onClick={() => save(undefined, false)} className="btn-ghost btn-sm">Retirer la page</button> : <button type="button" disabled={busy} onClick={() => save(undefined, true)} className="btn-accent btn-sm">Publier ma page</button>}
          </div>
        </div>
      )}
      <TrustRule />
      <section className="card grid gap-4 p-5 sm:p-6">
        <h3 className="font-semibold">Présentation</h3>
        <div><label className="label">Nom de votre boutique ou activité *</label><input required minLength={2} maxLength={60} value={txt("name")} onChange={(e) => set("name")(e.target.value)} className="input" placeholder="Ex. Les Douceurs de Ruth, Marc Coiffure à domicile" /></div>
        <div><label className="label">En une phrase</label><input maxLength={140} value={txt("tagline")} onChange={(e) => set("tagline")(e.target.value)} className="input" placeholder="Pâtisseries maison pour vos fêtes et événements" /></div>
        <div><label className="label">À propos de vous</label><textarea rows={5} maxLength={2000} value={txt("description")} onChange={(e) => set("description")(e.target.value)} className="input resize-none" placeholder="Votre parcours, ce que vous proposez, comment vous travaillez…" /></div>
        <div><label className="label">Vos 3 points forts (facultatif)</label><div className="grid gap-2 sm:grid-cols-3">{["h1", "h2", "h3"].map((k, i) => <input key={k} maxLength={40} value={txt(k)} onChange={(e) => set(k)(e.target.value)} className="input" placeholder={["Fait main", "Devis gratuit", "15 ans d'expérience"][i]} />)}</div></div>
        <div><label className="label">Ville</label><input value={txt("city")} onChange={(e) => set("city")(e.target.value)} className="input" placeholder="Dijon" /></div>
      </section>
      <section className="card grid gap-4 p-5 sm:p-6">
        <h3 className="font-semibold">Apparence</h3>
        <div className="flex flex-wrap gap-6"><PhotoInput label="Logo ou photo" value={f.logo_url as string | null} onChange={set("logo_url")} /><PhotoInput label="Bannière" value={f.cover_url as string | null} onChange={set("cover_url")} /></div>
        <div><span className="label">Couleur de votre page</span><div className="flex flex-wrap gap-2">{(Object.keys(THEMES) as Theme[]).map((k) => <button type="button" key={k} onClick={() => set("theme")(k)} className={`flex items-center gap-2 border px-3 py-2 text-[13px] ${f.theme === k ? "border-nuit font-medium" : "border-ligne"}`}><span className={`h-4 w-4 ${THEMES[k].bg}`} />{THEMES[k].label}</button>)}</div></div>
      </section>
      <section className="card grid gap-3 p-5 sm:p-6">
        <h3 className="font-semibold">Remise des produits <span className="font-normal text-nuit-400">(ne concerne pas les prestations)</span></h3>
        <div className="flex items-center justify-between"><div><div className="text-[14px] font-medium">Retrait sur place</div><div className="text-[12px] text-nuit-400">L'acheteur vient chercher sa commande.</div></div><Toggle on={!!f.pickup} onChange={set("pickup")} /></div>
        {f.pickup && <input maxLength={300} value={txt("pickup_info")} onChange={(e) => set("pickup_info")(e.target.value)} className="input" placeholder="Où et quand ? Ex. à l'église après le culte, ou sur rendez-vous" />}
        <div className="flex items-center justify-between"><div><div className="text-[14px] font-medium">Livraison</div><div className="text-[12px] text-nuit-400">Vous envoyez la commande à l'adresse de l'acheteur.</div></div><Toggle on={!!f.delivery} onChange={set("delivery")} /></div>
        {f.delivery && <div className="grid gap-3 sm:grid-cols-2"><div><label className="label">Frais de livraison (€)</label><input inputMode="decimal" value={txt("delivery_price")} onChange={(e) => set("delivery_price")(e.target.value)} className="input" /></div><div><label className="label">Offerte à partir de (€, facultatif)</label><input inputMode="decimal" value={txt("free")} onChange={(e) => set("free")(e.target.value)} className="input" /></div></div>}
      </section>
      <button disabled={busy} className="btn-primary justify-self-start disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{shop ? "Enregistrer" : "Créer ma page"}</button>
    </form>
  );
}

function FeesChoice({ shop, reload }: { shop: Shop; reload: () => void }) {
  const [fs] = useQuery(feeSettings, []);
  const [busy, setBusy] = useState(false);
  if (!fs || fs.stripe_pct === undefined || shop.fees_payer === undefined) return null;
  const ex = 5000, sv = serviceFee(ex, fs), pct = Number(fs.fee_percent);
  const set = async (v: "client" | "vendeur") => {
    setBusy(true);
    const { error } = await supabase!.from("shops").update({ fees_payer: v }).eq("id", shop.id);
    setBusy(false);
    if (error) toast(dbError(error.message), "error"); else { toast("Choix enregistré"); reload(); }
  };
  const opts: ["client" | "vendeur", string, string][] = [
    ["client", "Le client paie les frais (conseillé)", `Vous recevez 100 % de votre prix. Le client voit des frais de service au panier : ${eur(sv)} pour un achat de ${eur(ex)}.`],
    ["vendeur", "Je prends les frais à ma charge", `Le client paie seulement votre prix. KOINÉO retient ${pct} % et les frais de carte (environ ${fs.stripe_pct} % + ${eur(fs.stripe_fixed_cents ?? 25)}) sur votre part.`],
  ];
  return (
    <section className="border border-ligne p-5">
      <h3 className="text-[15px] font-semibold">Qui paie les frais ?</h3>
      <div className="mt-3 grid gap-2">{opts.map(([k, l, d]) => <button key={k} disabled={busy} onClick={() => set(k)} className={`flex items-start gap-3 border p-3 text-left ${shop.fees_payer === k ? "border-nuit bg-nuit-50" : "border-ligne hover:border-nuit-200"}`}><span className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${shop.fees_payer === k ? "border-nuit" : "border-nuit-200"}`}>{shop.fees_payer === k && <span className="h-2 w-2 rounded-full bg-nuit" />}</span><span><span className="block text-[14px] font-medium">{l}</span><span className="block text-[12px] text-nuit-400">{d}</span></span></button>)}</div>
    </section>
  );
}

function Payments({ shop, reload, goStatus }: { shop: Shop; reload: () => void; goStatus: () => void }) {
  const [busy, setBusy] = useState("");
  const [sum, reloadSum, loading] = useQuery(() => api<PayoutSummary>("payout", { action: "summary" }), [shop.id]);
  const go = async (action: string) => {
    setBusy(action);
    try { const r = await api<{ url: string }>("shop-onboard", { action }); if (r.url) location.href = r.url; else { reload(); reloadSum(); setBusy(""); } }
    catch (e) { toast((e as Error).message, "error"); setBusy(""); }
  };
  const ask = async () => {
    setBusy("request");
    try { const r = await api<{ message: string }>("payout", { action: "request" }); toast(r.message); reloadSum(); }
    catch (e) { toast((e as Error).message, "error"); }
    setBusy("");
  };
  const rib = shop.charges_enabled;
  const limit = sum?.limit_cents ?? null;
  const pct = limit ? Math.min(100, Math.round(((sum?.used_cents ?? 0) / limit) * 100)) : 0;
  return (
    <div className="grid gap-5">
      <FeesChoice shop={shop} reload={reload} />
      {/* Messages automatiques */}
      {shop.verification === "refusee" && <Notice tone="red" title="Justificatif refusé">{shop.verification_note || "Votre justificatif n'a pas pu être validé."} <button onClick={goStatus} className="font-medium underline">Déposer un nouveau justificatif</button></Notice>}
      {limit !== null && sum && pct >= 100 && <Notice tone="red" title="Plafond sans justificatif atteint">Vous avez encaissé {eur(sum.used_cents)} sur {eur(limit)} autorisés. Pour continuer à recevoir vos virements, déposez vos justificatifs. <button onClick={goStatus} className="font-medium underline">Mon statut</button></Notice>}
      {limit !== null && sum && pct >= 80 && pct < 100 && <Notice tone="or" title="Vous approchez du plafond">Vous avez encaissé {eur(sum.used_cents)} sur {eur(limit)} autorisés sans justificatif. Pensez à déposer vos justificatifs dès maintenant pour ne pas être bloqué. <button onClick={goStatus} className="font-medium underline">Mon statut</button></Notice>}

      <section className="card p-6">
        <div className="flex items-start gap-4">
          <div className={`grid h-12 w-12 shrink-0 place-items-center rounded ${rib ? "bg-ciel-50 text-ciel-700" : "bg-or-50 text-or-700"}`}>{rib ? <Check className="h-6 w-6" /> : <Banknote className="h-6 w-6" />}</div>
          <div className="flex-1">
            <h2 className="text-[18px] font-semibold">{rib ? "Votre RIB est enregistré" : shop.details_submitted ? "Vérification de votre RIB en cours" : "1. Enregistrez votre RIB"}</h2>
            <p className="mt-1 text-[14px] text-nuit-400">{rib ? (sum?.bank ?? "Vos virements arriveront sur ce compte.") : shop.details_submitted ? "Stripe, notre partenaire de paiement, vérifie vos informations. Cela prend en général quelques minutes." : "Votre identité et votre IBAN sont saisis sur le formulaire sécurisé de Stripe, notre partenaire de paiement (le même que de nombreux sites de vente). KOINÉO ne voit jamais votre RIB complet."}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {!rib && <button onClick={() => go("onboard")} disabled={!!busy} className="btn-accent disabled:opacity-60">{busy === "onboard" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}{shop.stripe_account_id ? "Continuer sur Stripe" : "Enregistrer mon RIB"}</button>}
              {shop.stripe_account_id && <button onClick={() => go("dashboard")} disabled={!!busy} className="btn-ghost disabled:opacity-60">{busy === "dashboard" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}Modifier mon RIB</button>}
              {shop.stripe_account_id && !rib && <button onClick={() => go("status")} disabled={!!busy} className="btn-soft">Actualiser</button>}
            </div>
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-[18px] font-semibold">2. Mon argent</h2>
        {loading && !sum ? <Spinner /> : !sum ? <p className="mt-2 text-[14px] text-nuit-400">Solde indisponible pour le moment. <button onClick={reloadSum} className="text-ciel-600">Réessayer</button></p> : (
          <>
            <div className="mt-4 grid grid-cols-2 gap-px border border-ligne bg-ligne sm:grid-cols-4">
              {[["Disponible", sum.available_cents, "text-ciel-700"], ["En cours", sum.pending_cents, ""], ["Demandé", sum.requested_cents, ""], ["Déjà viré", sum.paid_cents, ""]].map(([l, v, c]) => <div key={l as string} className="bg-white px-4 py-3"><div className="text-[12px] text-nuit-400">{l}</div><div className={`text-[18px] font-semibold ${c}`}>{eur(v as number)}</div></div>)}
            </div>
            <p className="mt-3 text-[13px] text-nuit-400"><b>En cours</b> : ventes payées mais pas encore remises. L'argent devient <b>disponible</b> quand vous marquez la commande « remise » ou la prestation « réalisée » dans l'onglet Commandes.</p>
            {limit !== null ? (
              <div className="mt-4"><div className="flex justify-between text-[12px] text-nuit-400"><span>Plafond sans justificatif</span><span>{eur(sum.used_cents)} / {eur(limit)}</span></div><div className="mt-1 h-2 bg-nuit-50"><div className={`h-2 ${pct >= 100 ? "bg-bordeaux" : pct >= 80 ? "bg-or" : "bg-ciel"}`} style={{ width: `${pct}%` }} /></div></div>
            ) : <p className="mt-4 flex items-center gap-1.5 text-[13px] text-ciel-700"><BadgeCheck className="h-4 w-4" />Statut vérifié : pas de plafond KOINÉO sur vos virements.</p>}
            <button onClick={ask} disabled={!!busy || !sum.available_cents || !rib} className="btn-accent mt-5 disabled:opacity-50">{busy === "request" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Banknote className="h-4 w-4" />}Demander un virement{sum.available_cents ? ` de ${eur(sum.available_cents)}` : ""}</button>
            {!!sum.payout_fee_cents && !!sum.available_cents && <p className="mt-2 text-[12px] text-nuit-400">{eur(sum.payout_fee_cents)} de frais de virement sont déduits à chaque demande : regroupez vos ventes pour en payer moins.</p>}
            {!rib && <p className="mt-2 text-[12px] text-nuit-400">Enregistrez d'abord votre RIB (étape 1).</p>}
          </>
        )}
      </section>

      {!!sum?.requests.length && (
        <section className="card p-6">
          <h2 className="text-[18px] font-semibold">Mes demandes de virement</h2>
          <div className="mt-3 divide-y divide-ligne">
            {sum.requests.map((r) => (
              <div key={r.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[14px] font-medium">{eur(r.amount_cents)} <span className="font-normal text-nuit-300">· demandé le {date(r.created_at)}</span></div><span className={`tag ${r.status === "payee" ? "bg-ciel-50 text-ciel-700" : r.status === "refusee" ? "bg-bordeaux-50 text-bordeaux" : "bg-or-50 text-or-700"}`}>{PAYOUT_STATUS[r.status]}</span></div>
                {r.note && <p className="mt-1 text-[13px] text-nuit-500">Message de l'équipe : {r.note}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card p-6 text-[14px] text-nuit-500">
        <h3 className="font-semibold text-nuit">Comment je suis payé ?</h3>
        <ol className="mt-3 grid gap-2">
          <li>1. Le client paie sur KOINÉO. L'argent est gardé en sécurité par KOINÉO.</li>
          <li>2. Vous remettez la commande ou réalisez la prestation, puis vous la marquez comme faite.</li>
          <li>3. Vous demandez votre virement. L'équipe le valide, en général sous 48 h.</li>
          <li>4. L'argent arrive sur votre compte bancaire sous 2 à 5 jours ouvrés.</li>
        </ol>
      </section>
    </div>
  );
}

function Notice({ tone, title, children }: { tone: "red" | "or"; title: string; children: React.ReactNode }) {
  return <div className={`flex gap-3 px-4 py-3 text-[14px] ${tone === "red" ? "bg-bordeaux-50 text-bordeaux" : "bg-or-50 text-or-700"}`}><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><div><div className="font-semibold">{title}</div><div className="mt-0.5">{children}</div></div></div>;
}

/* ───────────── Statut et justificatifs ───────────── */
function StatusTab({ shop, reload }: { shop: Shop; reload: () => void }) {
  const s = useSession();
  const [legal, setLegal] = useState<LegalStatus>(shop.legal_status ?? "particulier");
  const [siret, setSiret] = useState(shop.siret ?? "");
  const [docs, setDocs] = useState(shop.documents ?? []);
  const [busy, setBusy] = useState(false);
  const [limit] = useQuery(async () => (await supabase!.from("marketplace_settings").select("payout_limit_cents").eq("id", 1).single()).data?.payout_limit_cents as number | undefined, []);
  const upload = async (files: FileList | null) => {
    if (!files || !s?.id) return;
    setBusy(true);
    const added: Shop["documents"] = [];
    for (const file of Array.from(files).slice(0, 5)) {
      if (file.size > 10e6) { toast(`« ${file.name} » dépasse 10 Mo`, "error"); continue; }
      const path = `${s.id}/${Date.now()}-${file.name.normalize("NFD").replace(/[^\w.-]/g, "_")}`;
      const { error } = await supabase!.storage.from("justificatifs").upload(path, file, { contentType: file.type });
      if (error) toast("Envoi impossible : " + error.message, "error"); else added.push({ path, name: file.name, at: new Date().toISOString() });
    }
    setBusy(false);
    setDocs((d) => [...d, ...added]);
  };
  const removeDoc = async (path: string) => { await supabase!.storage.from("justificatifs").remove([path]); setDocs((d) => d.filter((x) => x.path !== path)); };
  const submit = async (send: boolean) => {
    const clean = siret.replace(/\s/g, "");
    if (clean && !/^\d{14}$/.test(clean)) { toast("Le SIRET compte 14 chiffres", "error"); return; }
    if (send && !docs.length) { toast("Ajoutez au moins un justificatif", "error"); return; }
    setBusy(true);
    const { error } = await supabase!.from("shops").update({ legal_status: legal, siret: clean || null, documents: docs, ...(send ? { verification: "en_attente" } : {}) }).eq("id", shop.id);
    setBusy(false);
    if (error) { toast("Enregistrement impossible : " + error.message, "error"); return; }
    toast(send ? "Justificatifs envoyés. L'équipe vous répond ici, en général sous 48 h." : "Enregistré");
    reload();
  };
  const V = { aucune: ["Aucun justificatif envoyé", "bg-nuit-50 text-nuit-500"], en_attente: ["En cours de vérification", "bg-or-50 text-or-700"], validee: ["Statut vérifié", "bg-ciel-50 text-ciel-700"], refusee: ["Justificatif refusé", "bg-bordeaux-50 text-bordeaux"] }[shop.verification ?? "aucune"];
  return (
    <div className="grid gap-5">
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-[18px] font-semibold">Mon statut de vendeur</h2><span className={`tag ${V[1]}`}>{V[0]}</span></div>
        {shop.verification_note && <p className="mt-2 text-[13px] text-nuit-500">Message de l'équipe : {shop.verification_note}</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className="label">Je vends en tant que</label><select value={legal} onChange={(e) => setLegal(e.target.value as LegalStatus)} className="input">{(Object.keys(LEGAL) as LegalStatus[]).map((k) => <option key={k} value={k}>{LEGAL[k]}</option>)}</select></div>
          {legal !== "particulier" && <div><label className="label">Numéro SIRET</label><input inputMode="numeric" value={siret} onChange={(e) => setSiret(e.target.value)} className="input" placeholder="14 chiffres" /></div>}
        </div>
        <div className="mt-5">
          <span className="label">Justificatifs (PDF ou photo, 10 Mo maximum)</span>
          <p className="mb-2 text-[13px] text-nuit-400">{legal === "micro" ? "Avis de situation au répertoire SIRENE (sur avis-situation-sirene.insee.fr) ou attestation d'immatriculation URSSAF." : legal === "societe" ? "Extrait Kbis de moins de 3 mois." : legal === "association" ? "Statuts et récépissé de déclaration en préfecture (ou extrait du Journal officiel)." : "Pour dépasser le plafond en tant que particulier, écrivez-nous depuis la page Contact : nous vous dirons quoi fournir."}</p>
          {!!docs.length && <ul className="mb-3 grid gap-1.5">{docs.map((d) => <li key={d.path} className="flex items-center gap-2 border border-ligne px-3 py-2 text-[13px]"><FileText className="h-4 w-4 text-nuit-300" /><span className="min-w-0 flex-1 truncate">{d.name}</span>{shop.verification !== "en_attente" && <button onClick={() => removeDoc(d.path)} className="text-nuit-300 hover:text-bordeaux" aria-label="Retirer"><X className="h-4 w-4" /></button>}</li>)}</ul>}
          <label className="btn-ghost btn-sm cursor-pointer">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}Ajouter un document<input type="file" accept="application/pdf,image/*" multiple className="sr-only" onChange={(e) => upload(e.target.files)} /></label>
          <p className="mt-2 text-[12px] text-nuit-400">Vos documents restent privés : seuls vous et l'équipe KOINÉO pouvez les voir.</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-ligne pt-5">
          {shop.verification !== "en_attente" && shop.verification !== "validee" && <button onClick={() => submit(true)} disabled={busy} className="btn-accent disabled:opacity-60"><Send className="h-4 w-4" />Envoyer pour vérification</button>}
          <button onClick={() => submit(false)} disabled={busy} className="btn-ghost disabled:opacity-60">Enregistrer</button>
        </div>
      </section>
      <LimitsInfo limit={limit ?? 200000} />
    </div>
  );
}

const EMPTY_P = { title: "", description: "", price: "", stock: "", photos: [] as string[], active: true, kind: "produit" as "produit" | "prestation", duration: "", place: "sur_place", category: "", options: [] as ProductOption[], variant_stock: null as Record<string, number> | null };
function ProductsTab({ shop }: { shop: Shop }) {
  const s = useSession();
  const [list, reload, loading] = useQuery(() => myProducts(shop.id), [shop.id]);
  const [edit, setEdit] = useState<Product | "new" | null>(null);
  const [f, setF] = useState(EMPTY_P);
  const [busy, setBusy] = useState(false);
  const open = (p: Product | "new") => { setEdit(p); setF(p === "new" ? EMPTY_P : { title: p.title, description: p.description ?? "", price: (p.price_cents / 100).toString().replace(".", ","), stock: p.stock === null ? "" : String(p.stock), photos: p.photos, active: p.active, kind: p.kind ?? "produit", duration: p.duration ?? "", place: p.place ?? "sur_place", category: p.category ?? "", options: p.options ?? [], variant_stock: p.variant_stock ?? null }); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const price_cents = toCents(f.price);
    if (price_cents < 50) { toast("Prix minimum : 0,50 €", "error"); return; }
    if (hasContact(f.title, f.description, f.duration)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const svc = f.kind === "prestation";
    const row = { shop_id: shop.id, title: f.title.trim(), description: f.description || null, price_cents, stock: f.stock === "" ? null : Math.max(0, parseInt(f.stock) || 0), photos: f.photos, active: f.active, kind: f.kind, duration: svc ? f.duration.trim() || null : null, place: svc ? f.place : null, category: f.category || null, ...(f.options.length || (edit !== "new" && (edit as Product).options?.length) ? { options: f.options.map((o) => ({ name: o.name.trim(), values: o.values.map((v) => v.trim()).filter(Boolean) })).filter((o) => o.name && o.values.length), variant_stock: f.options.length ? f.variant_stock : null } : {}) };
    const { error } = edit === "new" ? await supabase!.from("products").insert(row) : await supabase!.from("products").update(row).eq("id", (edit as Product).id);
    setBusy(false);
    if (error) { toast("Enregistrement impossible : " + dbError(error.message), "error"); return; }
    toast(edit === "new" ? (svc ? "Prestation ajoutée" : "Produit ajouté") : "Modifications enregistrées"); setEdit(null); reload();
  };
  const remove = async (p: Product) => {
    if (!confirm(`Supprimer « ${p.title} » ?`)) return;
    const { error } = await supabase!.from("products").delete().eq("id", p.id);
    if (error) { await supabase!.from("products").update({ active: false }).eq("id", p.id); toast("Produit déjà commandé : il a été retiré de la vente", "info"); } else toast("Produit supprimé");
    reload();
  };
  const addPhotos = async (files: FileList | null) => {
    if (!files || !s?.id) return;
    setBusy(true);
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, 6 - f.photos.length)) { const u = await uploadPhoto(s.id, file); if (u) urls.push(u); }
    setBusy(false);
    setF((x) => ({ ...x, photos: [...x.photos, ...urls] }));
  };
  return (
    <div>
      <div className="flex items-center justify-between"><h2 className="text-[18px] font-semibold">Produits et prestations</h2><button onClick={() => open("new")} className="btn-primary btn-sm"><Plus className="h-4 w-4" />Ajouter</button></div>
      {!shop.published && <p className="mt-3 bg-or-50 px-4 py-2.5 text-[13px] text-or-700">Votre page est en brouillon : publiez-la (onglet « Ma page ») pour que les membres puissent acheter.</p>}
      {loading ? <Spinner /> : !list?.length ? <div className="mt-4"><Empty title="Rien pour l'instant">Ajoutez un produit (objet, création, plat…) ou une prestation (coiffure, cours, ménage, photo…).</Empty></div> : (
        <div className="mt-4 divide-y divide-ligne border-y border-ligne">
          {list.map((p) => (
            <div key={p.id} className="flex items-center gap-3 py-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-nuit-50">{p.photos[0] ? <img src={p.photos[0]} alt="" className="img-cover" /> : <Package className="m-4 h-6 w-6 text-nuit-200" />}</div>
              <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-medium">{p.title}</div><div className="text-[13px] text-nuit-400">{p.kind === "prestation" ? "Prestation · " : ""}{eur(p.price_cents)} · {p.stock === null ? (p.kind === "prestation" ? "places illimitées" : "stock illimité") : `${p.stock} ${p.kind === "prestation" ? "place(s)" : "en stock"}`}</div></div>
              {!p.active && <span className="tag bg-nuit-50 text-nuit-400">Masqué</span>}
              <button onClick={() => open(p)} className="grid h-9 w-9 place-items-center text-nuit-400 hover:text-nuit" aria-label="Modifier"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(p)} className="grid h-9 w-9 place-items-center text-nuit-400 hover:text-bordeaux" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? "Ajouter une offre" : "Modifier"}>
        <form onSubmit={save} className="grid gap-4 p-5">
          <div className="grid grid-cols-2 gap-2">{([["produit", "Un produit", Package], ["prestation", "Une prestation", Sparkles]] as const).map(([k, l, I]) => <button type="button" key={k} onClick={() => setF({ ...f, kind: k })} className={`flex items-center justify-center gap-2 border px-3 py-3 text-[14px] ${f.kind === k ? "border-nuit bg-nuit text-white" : "border-ligne"}`}><I className="h-4 w-4" />{l}</button>)}</div>
          <TrustRule />
          <div><span className="label">Photos (6 maximum)</span>
            <div className="flex flex-wrap gap-2">
              {f.photos.map((u, i) => <div key={u} className={`relative h-20 w-20 overflow-hidden rounded ${i === 0 ? "ring-2 ring-bordeaux" : ""}`}><img src={u} alt="" className="img-cover" /><button type="button" onClick={() => setF((x) => ({ ...x, photos: x.photos.filter((y) => y !== u) }))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90" aria-label="Retirer"><X className="h-3.5 w-3.5" /></button>{i === 0 ? <span className="absolute inset-x-0 bottom-0 bg-bordeaux py-0.5 text-center text-[10px] text-white">Principale</span> : <button type="button" onClick={() => setF((x) => ({ ...x, photos: [u, ...x.photos.filter((y) => y !== u)] }))} className="absolute inset-x-0 bottom-0 bg-nuit/80 py-0.5 text-center text-[10px] text-white">Mettre en 1er</button>}</div>)}
              {f.photos.length < 6 && <label className="grid h-20 w-20 cursor-pointer place-items-center rounded border border-dashed border-nuit-200 bg-nuit-50 text-nuit-300 hover:border-nuit">{busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addPhotos(e.target.files)} /></label>}
            </div>
          </div>
          <div><label className="label">{f.kind === "prestation" ? "Nom de la prestation *" : "Nom du produit *"}</label><input required minLength={2} maxLength={100} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input" placeholder={f.kind === "prestation" ? "Ex. Tresses africaines, cours de piano (1 h)" : ""} /></div>
          <div><label className="label">Description</label><textarea rows={4} maxLength={3000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="input resize-none" placeholder={f.kind === "prestation" ? "Ce qui est compris, comment ça se passe, ce qu'il faut prévoir…" : "Taille, matière, état, conditions…"} /></div>
          <div><label className="label">Catégorie</label><select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="input"><option value="">Choisir…</option>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><p className="mt-1 text-[12px] text-nuit-400">Elle aide les membres à vous trouver dans la Marketplace.</p></div>
          {f.kind === "produit" && <OptionsEditor value={f.options} onChange={(options) => setF({ ...f, options })} />}
          {f.kind === "produit" && <VariantStockEditor options={f.options} value={f.variant_stock} onChange={(variant_stock) => setF({ ...f, variant_stock })} />}
          {f.kind === "prestation" && <div className="grid grid-cols-2 gap-3"><div><label className="label">Durée</label><input maxLength={60} value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} className="input" placeholder="Ex. 1 h 30" /></div><div><label className="label">Où ?</label><select value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} className="input">{Object.entries(PLACE).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div></div>}
          <div className="grid grid-cols-2 gap-3"><div><label className="label">Prix (€) *</label><input required inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} className="input" placeholder="12,50" /></div><div><label className="label">{f.kind === "prestation" ? "Places" : "Stock"}</label><input inputMode="numeric" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value.replace(/\D/g, "") })} className="input" placeholder="Illimité" /></div></div>
          <div className="flex items-center justify-between"><span className="text-[14px]">En vente</span><Toggle on={f.active} onChange={(v) => setF({ ...f, active: v })} /></div>
          <button disabled={busy} className="btn-primary disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Enregistrer</button>
        </form>
      </Drawer>
    </div>
  );
}

function SellerOrders({ shop }: { shop: Shop }) {
  const [list, reload, loading] = useQuery(() => shopOrders(shop.id), [shop.id]);
  const [track, setTrack] = useState<Record<string, string>>({});
  const update = async (o: OrderShop, status: string) => {
    const { error } = await supabase!.from("order_shops").update({ status, tracking: track[o.id] ?? o.tracking }).eq("id", o.id);
    if (error) toast("Mise à jour impossible", "error"); else { toast("Commande mise à jour"); notify("order_status", o.id); reload(); }
  };
  const paid = (list ?? []).filter((o) => o.orders?.status === "payee");
  const revenue = paid.reduce((n, o) => n + o.payout_cents, 0);
  return (
    <div>
      <div className="grid grid-cols-3 divide-x divide-ligne border border-ligne text-center">{[[String(paid.length), "Commandes"], [eur(revenue), "Vos gains"], [String(paid.filter((o) => o.status === "a_preparer").length), "À préparer"]].map(([v, l]) => <div key={l} className="px-3 py-3"><div className="text-[18px] font-semibold">{v}</div><div className="text-[12px] text-nuit-400">{l}</div></div>)}</div>
      {loading ? <Spinner /> : !list?.length ? <div className="mt-5"><Empty title="Pas encore de commande">Vos ventes apparaîtront ici dès le premier paiement.</Empty></div> : (
        <div className="mt-5 grid gap-4">
          {list.map((o) => {
            const a = o.orders?.shipping_address?.address;
            return (
              <div key={o.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[14px] font-semibold">Commande n° {o.orders?.number} <span className="font-normal text-nuit-300">· {date(o.orders?.paid_at || o.created_at)}</span></div><Badge s={o.orders?.status === "payee" ? o.status : o.orders?.status ?? o.status} d={o.orders?.status === "payee" ? o.delivery : undefined} /></div>
                {o.order_items?.map((it) => <div key={it.id} className="mt-2 text-[14px]">{it.qty} × {it.title} <span className="text-nuit-400">· {eur(it.unit_cents * it.qty)}</span>{it.variant && <div className="text-[13px] font-medium text-bordeaux">{it.variant}</div>}</div>)}
                <div className="mt-3 grid gap-1 text-[13px] text-nuit-500">
                  {o.orders?.shipping_address?.name && <div>Acheteur : {o.orders.shipping_address.name}</div>}
                  <div>{o.delivery === "prestation" ? "Prestation : fixez le rendez-vous avec l'acheteur dans la messagerie" : o.delivery === "retrait" ? "Retrait sur place" : `Livraison : ${a ? [a.line1, a.line2, a.postal_code, a.city, a.country].filter(Boolean).join(", ") : "adresse en attente"}`}</div>
                  <div>Vous recevez <b>{eur(o.payout_cents)}</b>{o.fee_cents || o.stripe_fee_cents ? ` (commission KOINÉO ${eur(o.fee_cents)}${o.stripe_fee_cents ? ` · frais de paiement ${eur(o.stripe_fee_cents)}` : ""})` : ""}{o.transfer_id ? " · virement envoyé" : o.status === "livree" ? " · disponible : demandez votre virement" : " · disponible une fois la commande remise"}</div>
                </div>
                {o.orders?.status === "payee" && o.status !== "livree" && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ligne pt-4">
                    {o.delivery === "livraison" && o.status === "a_preparer" && <input value={track[o.id] ?? o.tracking ?? ""} onChange={(e) => setTrack({ ...track, [o.id]: e.target.value })} className="input !w-auto !py-2 text-[13px]" placeholder="N° de suivi (facultatif)" />}
                    {o.status === "a_preparer" && <button onClick={() => update(o, o.delivery === "livraison" ? "expediee" : "prete")} className="btn-primary btn-sm">{o.delivery === "prestation" ? "Rendez-vous fixé" : o.delivery === "retrait" ? "Prête à retirer" : "Marquer expédiée"}</button>}
                    <button onClick={() => update(o, "livree")} className="btn-ghost btn-sm">{o.delivery === "prestation" ? "Prestation réalisée" : o.delivery === "retrait" ? "Remise à l'acheteur" : "Livrée"}</button>
                  </div>
                )}
                {o.orders?.status === "payee" && <OrderChat partId={o.id} who="vendeur" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
