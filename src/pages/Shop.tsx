import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Banknote, Check, CreditCard, ExternalLink, ImagePlus, Loader2, MapPin, Minus, Package, Pencil, Plus, Search, ShieldCheck, ShoppingBag, Store, Trash2, Truck, X } from "lucide-react";
import { Drawer, Empty, Toggle } from "../components/ui";
import { toast } from "../lib/demo";
import { useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import {
  ORDER_STATUS, PART_STATUS, addToCart, api, cartCount, clearCart, eur, getOrder, getProduct, getShop, listProducts, listShops, myOrders, myProducts, myShop,
  setQty, shopOrders, slugify, toCents, uploadPhoto, useCart, useQuery, type Order, type OrderShop, type Product, type Shop,
} from "../lib/shop";

const Spinner = () => <div className="grid place-items-center py-20 text-nuit-300"><Loader2 className="h-6 w-6 animate-spin" /></div>;
const Badge = ({ s }: { s: string }) => {
  const c = /payee|livree|a_preparer|prete|expediee/.test(s) ? "bg-ciel-50 text-ciel-700" : /attente/.test(s) ? "bg-or-50 text-or-700" : "bg-bordeaux-50 text-bordeaux";
  return <span className={`tag ${c}`}>{PART_STATUS[s] ?? ORDER_STATUS[s] ?? s}</span>;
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
        {out && <span className="tag absolute left-2 top-2 bg-nuit text-white">Épuisé</span>}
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
            <p className="mt-3 text-[15px] text-white/70">Paiement sécurisé par carte. Le vendeur reçoit son argent automatiquement.</p>
          </div>
          <Link to={s ? "/ma-boutique" : "/connexion?next=/ma-boutique"} className="btn bg-or text-nuit hover:bg-or-400 self-start"><Store className="h-4 w-4" />Ouvrir ma boutique</Link>
        </div>
      </section>
      <div className="wrap py-8">
        <form onSubmit={(e) => { e.preventDefault(); setTerm(q.trim()); }} className="relative max-w-xl">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-nuit-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-10" placeholder="Rechercher un produit…" />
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

/* ───────────── Page d'une boutique ───────────── */
export function ShopPage() {
  const { slug = "" } = useParams();
  const [shop, , l1] = useQuery(() => getShop(slug), [slug]);
  const [products] = useQuery(() => (shop ? listProducts({ shop: shop.id, limit: 200 }) : Promise.resolve([])), [shop?.id]);
  if (!supabase) return <NotLive />;
  if (l1) return <Spinner />;
  if (!shop) return <div className="wrap py-16"><Empty title="Boutique introuvable"><Link to="/boutiques" className="text-ciel-600">Voir les boutiques</Link></Empty></div>;
  return (
    <div>
      <div className="relative h-[160px] bg-nuit sm:h-[220px]">{shop.cover_url && <img src={shop.cover_url} alt="" className="img-cover opacity-80" />}</div>
      <div className="wrap">
        <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded border-4 border-white bg-nuit-50 shadow-lift">{shop.logo_url ? <img src={shop.logo_url} alt="" className="img-cover" /> : <Store className="m-5 h-8 w-8 text-nuit-300" />}</div>
          <div className="flex-1 pb-1">
            <h1 className="title text-[26px]">{shop.name}</h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-nuit-400">{shop.city && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{shop.city}</span>}{shop.pickup && <span>Retrait sur place</span>}{shop.delivery && <span>Livraison {shop.delivery_cents ? eur(shop.delivery_cents) : "offerte"}{shop.free_from_cents ? `, offerte dès ${eur(shop.free_from_cents)}` : ""}</span>}</div>
          </div>
        </div>
        {shop.tagline && <p className="mt-4 text-[15px] font-medium text-nuit-500">{shop.tagline}</p>}
        {shop.description && <p className="mt-2 max-w-3xl whitespace-pre-line text-[14px] leading-relaxed text-nuit-400">{shop.description}</p>}
        {!shop.charges_enabled && <div className="mt-5 bg-or-50 px-4 py-3 text-[13px] text-or-700">Cette boutique finalise l'activation de ses paiements. Les achats seront possibles très bientôt.</div>}
        <div className="mb-12 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*]:min-w-0">
          {products?.map((p) => <ProductCard key={p.id} p={{ ...p, shops: p.shops ?? shop }} />)}
        </div>
        {products && !products.length && <div className="mb-12"><Empty title="Pas encore d'article en vente" /></div>}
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
  if (!supabase) return <NotLive />;
  if (loading) return <Spinner />;
  if (!p) return <div className="wrap py-16"><Empty title="Produit introuvable"><Link to="/boutiques" className="text-ciel-600">Voir les boutiques</Link></Empty></div>;
  const own = !!s?.id && (p.shops as { owner_id?: string } | undefined)?.owner_id === s.id;
  const buyable = p.shops?.charges_enabled && p.stock !== 0 && p.active;
  const add = (go: boolean) => { addToCart(p, qty); toast("Ajouté au panier"); if (go) nav("/panier"); };
  return (
    <div className="wrap py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[12px] text-nuit-300"><Link to="/boutiques">Boutiques</Link> / <Link to={`/boutiques/${p.shops?.slug}`}>{p.shops?.name}</Link> / <span className="text-nuit-500">{p.title}</span></nav>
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
            <div className="mt-1 text-[13px] text-nuit-400">{p.stock === null ? "En stock" : p.stock === 0 ? "Épuisé" : `${p.stock} disponible${p.stock > 1 ? "s" : ""}`}</div>
            {buyable && !own ? (
              <>
                <div className="mt-5 flex items-center gap-3">
                  <span className="text-[13px] text-nuit-400">Quantité</span>
                  <div className="flex items-center border border-ligne"><button onClick={() => setQ(Math.max(1, qty - 1))} className="grid h-10 w-10 place-items-center" aria-label="Moins"><Minus className="h-4 w-4" /></button><span className="w-8 text-center text-[15px] font-medium">{qty}</span><button onClick={() => setQ(Math.min(p.stock ?? 99, qty + 1))} className="grid h-10 w-10 place-items-center" aria-label="Plus"><Plus className="h-4 w-4" /></button></div>
                </div>
                <div className="mt-5 grid gap-2">
                  <button onClick={() => add(true)} className="btn-accent w-full"><CreditCard className="h-4 w-4" />Acheter maintenant</button>
                  <button onClick={() => add(false)} className="btn-ghost w-full"><ShoppingBag className="h-4 w-4" />Ajouter au panier</button>
                </div>
              </>
            ) : (
              <div className="mt-5 bg-nuit-50 px-4 py-3 text-[13px] text-nuit-500">{own ? "C'est un article de votre boutique." : p.stock === 0 ? "Cet article est épuisé." : "Cette boutique finalise l'activation de ses paiements."}</div>
            )}
            <ul className="mt-6 grid gap-2 border-t border-ligne pt-5 text-[13px] text-nuit-400">
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-ciel" />Paiement sécurisé par Stripe</li>
              <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-ciel" />Retrait ou livraison au choix dans le panier</li>
            </ul>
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
  const [delivery, setDelivery] = useState<Record<string, "retrait" | "livraison">>({});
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
    const mode = delivery[id] ?? (shop && !shop.pickup ? "livraison" : "retrait");
    const ship = shop && mode === "livraison" && !(shop.free_from_cents && subtotal >= shop.free_from_cents) ? shop.delivery_cents : 0;
    return { id, lines, shop, subtotal, mode, ship };
  });
  const total = groups.reduce((n, g) => n + g.subtotal + g.ship, 0);

  const pay = async () => {
    if (!s) { nav("/connexion?next=/panier"); return; }
    setBusy(true);
    try {
      const r = await api<{ url: string }>("checkout", { items: cart.map((l) => ({ id: l.id, qty: l.qty })), delivery: Object.fromEntries(groups.map((g) => [g.id, g.mode])) });
      location.href = r.url;
    } catch (e) { toast((e as Error).message, "error"); setBusy(false); }
  };

  if (!cart.length) return <div className="wrap py-16"><Empty title="Votre panier est vide"><Link to="/boutiques" className="btn-primary mt-4">Voir les boutiques</Link></Empty></div>;
  return (
    <div className="wrap py-8">
      <h1 className="title text-[28px]">Mon panier <span className="text-nuit-300">({cartCount(cart)})</span></h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px] grid-cols-1 [&>*]:min-w-0">
        <div className="grid gap-5">
          {groups.map((g) => (
            <section key={g.id} className="card">
              <div className="flex items-center justify-between border-b border-ligne px-5 py-3"><Link to={`/boutiques/${g.shop?.slug ?? ""}`} className="flex items-center gap-2 text-[14px] font-semibold"><Store className="h-4 w-4 text-nuit-300" />{g.lines[0].shop_name}</Link><span className="text-[13px] text-nuit-400">{eur(g.subtotal)}</span></div>
              {g.lines.map((l) => (
                <div key={l.id} className="flex items-center gap-3 border-b border-ligne px-5 py-3 last:border-0">
                  <Link to={`/produits/${l.id}`} className="h-16 w-16 shrink-0 overflow-hidden rounded bg-nuit-50">{l.photo ? <img src={l.photo} alt="" className="img-cover" /> : <Package className="m-5 h-6 w-6 text-nuit-200" />}</Link>
                  <div className="min-w-0 flex-1"><Link to={`/produits/${l.id}`} className="line-clamp-2 text-[14px] font-medium">{l.title}</Link><div className="text-[13px] text-nuit-400">{eur(l.price_cents)}</div></div>
                  <div className="flex items-center border border-ligne"><button onClick={() => setQty(l.id, l.qty - 1)} className="grid h-9 w-9 place-items-center" aria-label="Moins"><Minus className="h-3.5 w-3.5" /></button><span className="w-7 text-center text-[14px]">{l.qty}</span><button onClick={() => setQty(l.id, l.qty + 1)} className="grid h-9 w-9 place-items-center" aria-label="Plus"><Plus className="h-3.5 w-3.5" /></button></div>
                  <button onClick={() => setQty(l.id, 0)} className="grid h-9 w-9 place-items-center text-nuit-300 hover:text-bordeaux" aria-label="Retirer"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              {g.shop && (
                <div className="grid gap-2 bg-nuit-50/60 px-5 py-3 sm:grid-cols-2">
                  {g.shop.pickup && <label className={`chip cursor-pointer ${g.mode === "retrait" ? "chip-on" : "chip-off"}`}><input type="radio" className="sr-only" checked={g.mode === "retrait"} onChange={() => setDelivery((d) => ({ ...d, [g.id]: "retrait" }))} /><MapPin className="h-3.5 w-3.5" />Retrait {g.shop.city ? `à ${g.shop.city}` : "sur place"} · gratuit</label>}
                  {g.shop.delivery && <label className={`chip cursor-pointer ${g.mode === "livraison" ? "chip-on" : "chip-off"}`}><input type="radio" className="sr-only" checked={g.mode === "livraison"} onChange={() => setDelivery((d) => ({ ...d, [g.id]: "livraison" }))} /><Truck className="h-3.5 w-3.5" />Livraison · {g.ship || g.mode !== "livraison" ? eur(g.shop.delivery_cents) : "offerte"}</label>}
                  {!g.shop.charges_enabled && <div className="text-[12px] text-bordeaux sm:col-span-2">Cette boutique n'accepte pas encore les paiements.</div>}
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
            <div className="mt-4 flex justify-between border-t border-ligne pt-4 text-[18px] font-semibold"><span>Total</span><span>{eur(total)}</span></div>
            <button onClick={pay} disabled={busy} className="btn-accent mt-5 w-full disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}{s ? "Payer" : "Se connecter pour payer"}</button>
            <p className="mt-3 flex items-center gap-1.5 text-[12px] text-nuit-400"><ShieldCheck className="h-4 w-4 text-ciel" />Paiement sécurisé par Stripe. Carte bancaire, Apple Pay, Google Pay.</p>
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
        <div className="flex items-center gap-3 bg-ciel-50 px-5 py-4 text-ciel-700"><Check className="h-5 w-5" /><div><div className="font-semibold">Merci, votre commande est payée.</div><div className="text-[13px]">Le vendeur est prévenu et prépare votre commande. Un reçu vous a été envoyé par e-mail.</div></div></div>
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
          <div className="flex flex-wrap items-center justify-between gap-2"><Link to={`/boutiques/${part.shops?.slug}`} className="flex items-center gap-2 text-[14px] font-medium"><Store className="h-4 w-4 text-nuit-300" />{part.shops?.name}</Link>{o.status === "payee" && <Badge s={part.status} />}</div>
          {part.order_items?.map((it) => <div key={it.id} className="mt-2 flex items-center gap-3 text-[14px]"><div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-nuit-50">{it.photo && <img src={it.photo} alt="" className="img-cover" />}</div><span className="flex-1">{it.qty} × {it.title}</span><span className="text-nuit-500">{eur(it.unit_cents * it.qty)}</span></div>)}
          <div className="mt-2 text-[13px] text-nuit-400">{part.delivery === "retrait" ? `Retrait${part.shops?.city ? ` à ${part.shops.city}` : ""}${part.shops?.pickup_info ? ` · ${part.shops.pickup_info}` : ""}` : `Livraison ${part.shipping_cents ? eur(part.shipping_cents) : "offerte"}`}{part.tracking ? ` · Suivi : ${part.tracking}` : ""}</div>
        </div>
      ))}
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
  if (!list.length) return <Empty title="Aucune commande"><Link to="/boutiques" className="text-ciel-600">Découvrir les boutiques</Link></Empty>;
  return <div>{list.map((o) => <OrderCard key={o.id} o={o} />)}</div>;
}

/* ───────────── Espace vendeur : Ma boutique ───────────── */
const SHOP_TABS = [["boutique", "Ma boutique", Store], ["produits", "Produits", Package], ["commandes", "Commandes", ShoppingBag], ["paiements", "Paiements", Banknote]] as const;

export function MyShop() {
  const s = useSession();
  const [params, setParams] = useSearchParams();
  const [shop, reload, loading] = useQuery(() => (s?.id ? myShop(s.id) : Promise.resolve(null)), [s?.id]);
  const tab = params.get("tab") ?? "boutique";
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
  if (!shop) return <div className="wrap max-w-3xl py-10"><h1 className="title text-[28px]">Ouvrir ma boutique</h1><p className="mt-2 text-[15px] text-nuit-400">Vendez vos produits aux membres de KOINÉO. C'est gratuit, et vous recevez vos ventes directement sur votre compte bancaire.</p><Steps /><ShopForm onSaved={reload} /></div>;

  return (
    <div className="wrap py-8">
      <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-ligne pb-5">
        <div className="h-14 w-14 overflow-hidden rounded bg-nuit-50">{shop.logo_url ? <img src={shop.logo_url} alt="" className="img-cover" /> : <Store className="m-4 h-6 w-6 text-nuit-300" />}</div>
        <div className="flex-1"><h1 className="title text-[24px]">{shop.name}</h1><Link to={`/boutiques/${shop.slug}`} className="inline-flex items-center gap-1 text-[13px] text-ciel-600">Voir ma boutique <ExternalLink className="h-3.5 w-3.5" /></Link></div>
        {shop.status === "suspendue" ? <span className="tag bg-bordeaux-50 text-bordeaux">Suspendue par l'équipe</span> : shop.charges_enabled ? <span className="tag bg-ciel-50 text-ciel-700">Paiements actifs</span> : <button onClick={() => setParams({ tab: "paiements" })} className="tag bg-or-50 text-or-700">Paiements à activer</button>}
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr] grid-cols-1 [&>*]:min-w-0">
        <nav className="flex gap-1 overflow-x-auto scrollbar-none lg:flex-col">
          {SHOP_TABS.map(([k, l, I]) => <button key={k} onClick={() => setParams({ tab: k })} className={`flex shrink-0 items-center gap-3 rounded px-3 py-2.5 text-left text-[14px] ${tab === k ? "bg-nuit-50 font-medium text-nuit" : "text-nuit-400 hover:text-nuit"}`}><I className="h-4 w-4" strokeWidth={1.7} />{l}</button>)}
        </nav>
        <div className="min-w-0">
          {tab === "boutique" && <ShopForm shop={shop} onSaved={reload} />}
          {tab === "produits" && <ProductsTab shop={shop} />}
          {tab === "commandes" && <SellerOrders shop={shop} />}
          {tab === "paiements" && <Payments shop={shop} reload={reload} />}
        </div>
      </div>
    </div>
  );
}

function Steps() {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-3">
      {[["1", "Créez votre boutique", "Nom, description, retrait ou livraison."], ["2", "Activez les paiements", "Stripe vérifie votre identité et votre IBAN."], ["3", "Ajoutez vos produits", "Photos, prix, stock. Vous vendez."]].map(([n, t, d]) => (
        <li key={n} className="border-l-2 border-or pl-4"><div className="text-[22px] font-semibold text-or">{n}</div><div className="text-[14px] font-medium">{t}</div><div className="text-[13px] text-nuit-400">{d}</div></li>
      ))}
    </ol>
  );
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
    name: shop?.name ?? "", slug: shop?.slug ?? "", tagline: shop?.tagline ?? "", description: shop?.description ?? "", city: shop?.city ?? s?.city ?? "",
    logo_url: shop?.logo_url ?? null, cover_url: shop?.cover_url ?? null, pickup: shop?.pickup ?? true, pickup_info: shop?.pickup_info ?? "", delivery: shop?.delivery ?? false,
    delivery_price: (shop ? shop.delivery_cents / 100 : 5).toString().replace(".", ","), free: shop?.free_from_cents ? (shop.free_from_cents / 100).toString().replace(".", ",") : "",
  } as Record<string, string | boolean | null>);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (v: string | boolean | null) => setF((x) => ({ ...x, [k]: v }));
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.pickup && !f.delivery) { toast("Choisissez au moins le retrait ou la livraison", "error"); return; }
    setBusy(true);
    const row = {
      name: String(f.name).trim(), slug: shop?.slug || slugify(String(f.name)) || `boutique-${Date.now()}`, tagline: f.tagline || null, description: f.description || null, city: f.city || null,
      logo_url: f.logo_url, cover_url: f.cover_url, pickup: !!f.pickup, pickup_info: f.pickup_info || null, delivery: !!f.delivery,
      delivery_cents: f.delivery ? toCents(String(f.delivery_price)) : 0, free_from_cents: f.free ? toCents(String(f.free)) : null, owner_id: s!.id,
    };
    let { error } = shop ? await supabase!.from("shops").update(row).eq("id", shop.id) : await supabase!.from("shops").insert(row);
    if (error?.code === "23505" && !shop) ({ error } = await supabase!.from("shops").insert({ ...row, slug: `${row.slug}-${Math.random().toString(36).slice(2, 6)}` }));
    setBusy(false);
    if (error) { toast(error.code === "23505" ? "Vous avez déjà une boutique" : "Enregistrement impossible : " + error.message, "error"); return; }
    toast(shop ? "Boutique mise à jour" : "Boutique créée ! Activez maintenant les paiements.");
    onSaved();
  };
  return (
    <form onSubmit={save} className="card mt-6 grid gap-4 p-5 sm:p-6">
      <div><label className="label">Nom de la boutique *</label><input required minLength={2} maxLength={60} value={String(f.name)} onChange={(e) => set("name")(e.target.value)} className="input" placeholder="Ex. Les Douceurs de Ruth" /></div>
      <div><label className="label">En une phrase</label><input maxLength={140} value={String(f.tagline ?? "")} onChange={(e) => set("tagline")(e.target.value)} className="input" placeholder="Pâtisseries maison, commandes pour vos fêtes" /></div>
      <div><label className="label">Présentation</label><textarea rows={4} maxLength={2000} value={String(f.description ?? "")} onChange={(e) => set("description")(e.target.value)} className="input resize-none" /></div>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]"><div><label className="label">Ville</label><input value={String(f.city ?? "")} onChange={(e) => set("city")(e.target.value)} className="input" placeholder="Dijon" /></div><PhotoInput label="Logo" value={f.logo_url as string | null} onChange={set("logo_url")} /><PhotoInput label="Bannière" value={f.cover_url as string | null} onChange={set("cover_url")} /></div>
      <div className="grid gap-3 border-t border-ligne pt-4">
        <div className="flex items-center justify-between"><div><div className="text-[14px] font-medium">Retrait sur place</div><div className="text-[12px] text-nuit-400">L'acheteur vient chercher sa commande.</div></div><Toggle on={!!f.pickup} onChange={set("pickup")} /></div>
        {f.pickup && <input maxLength={300} value={String(f.pickup_info ?? "")} onChange={(e) => set("pickup_info")(e.target.value)} className="input" placeholder="Où et quand ? Ex. à l'église après le culte, ou sur rendez-vous" />}
        <div className="flex items-center justify-between"><div><div className="text-[14px] font-medium">Livraison</div><div className="text-[12px] text-nuit-400">Vous envoyez la commande à l'adresse de l'acheteur.</div></div><Toggle on={!!f.delivery} onChange={set("delivery")} /></div>
        {f.delivery && <div className="grid gap-3 sm:grid-cols-2"><div><label className="label">Frais de livraison (€)</label><input inputMode="decimal" value={String(f.delivery_price ?? "")} onChange={(e) => set("delivery_price")(e.target.value)} className="input" /></div><div><label className="label">Offerte à partir de (€, facultatif)</label><input inputMode="decimal" value={String(f.free ?? "")} onChange={(e) => set("free")(e.target.value)} className="input" /></div></div>}
      </div>
      <button disabled={busy} className="btn-primary justify-self-start disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{shop ? "Enregistrer" : "Créer ma boutique"}</button>
    </form>
  );
}

function Payments({ shop, reload }: { shop: Shop; reload: () => void }) {
  const [busy, setBusy] = useState("");
  const go = async (action: string) => {
    setBusy(action);
    try { const r = await api<{ url: string }>("shop-onboard", { action }); if (r.url) location.href = r.url; else reload(); }
    catch (e) { toast((e as Error).message, "error"); setBusy(""); }
  };
  const ok = shop.charges_enabled && shop.payouts_enabled;
  return (
    <div className="grid gap-5">
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className={`grid h-12 w-12 shrink-0 place-items-center rounded ${ok ? "bg-ciel-50 text-ciel-700" : "bg-or-50 text-or-700"}`}>{ok ? <Check className="h-6 w-6" /> : <Banknote className="h-6 w-6" />}</div>
          <div className="flex-1">
            <h2 className="text-[18px] font-semibold">{ok ? "Vos paiements sont actifs" : shop.details_submitted ? "Vérification en cours" : "Activez vos paiements"}</h2>
            <p className="mt-1 text-[14px] text-nuit-400">{ok ? "Chaque vente payée est virée automatiquement sur votre compte Stripe, puis sur votre compte bancaire." : shop.details_submitted ? "Stripe vérifie vos informations. Cela prend en général quelques minutes. Il peut demander un document en plus." : "Pour recevoir l'argent de vos ventes, renseignez votre identité et votre IBAN sur le formulaire sécurisé de Stripe, notre partenaire de paiement. KOINÉO ne voit jamais vos coordonnées bancaires."}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {!ok && <button onClick={() => go("onboard")} disabled={!!busy} className="btn-accent disabled:opacity-60">{busy === "onboard" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}{shop.stripe_account_id ? "Continuer sur Stripe" : "Activer les paiements"}</button>}
              {shop.stripe_account_id && <button onClick={() => go("dashboard")} disabled={!!busy} className="btn-ghost disabled:opacity-60">{busy === "dashboard" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}Mes virements et mon IBAN</button>}
              {shop.stripe_account_id && !ok && <button onClick={() => go("status")} disabled={!!busy} className="btn-soft">Actualiser</button>}
            </div>
          </div>
        </div>
      </div>
      <div className="card p-6 text-[14px] text-nuit-500">
        <h3 className="font-semibold text-nuit">Comment je suis payé ?</h3>
        <ol className="mt-3 grid gap-2">
          <li>1. L'acheteur paie sa commande par carte sur KOINÉO.</li>
          <li>2. Dès que le paiement est confirmé, votre part est virée automatiquement sur votre compte Stripe.</li>
          <li>3. Stripe la verse ensuite sur votre compte bancaire, chaque jour ouvré (comptez quelques jours pour le premier virement).</li>
        </ol>
      </div>
    </div>
  );
}

const EMPTY_P = { title: "", description: "", price: "", stock: "", photos: [] as string[], active: true };
function ProductsTab({ shop }: { shop: Shop }) {
  const s = useSession();
  const [list, reload, loading] = useQuery(() => myProducts(shop.id), [shop.id]);
  const [edit, setEdit] = useState<Product | "new" | null>(null);
  const [f, setF] = useState(EMPTY_P);
  const [busy, setBusy] = useState(false);
  const open = (p: Product | "new") => { setEdit(p); setF(p === "new" ? EMPTY_P : { title: p.title, description: p.description ?? "", price: (p.price_cents / 100).toString().replace(".", ","), stock: p.stock === null ? "" : String(p.stock), photos: p.photos, active: p.active }); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const price_cents = toCents(f.price);
    if (price_cents < 50) { toast("Prix minimum : 0,50 €", "error"); return; }
    setBusy(true);
    const row = { shop_id: shop.id, title: f.title.trim(), description: f.description || null, price_cents, stock: f.stock === "" ? null : Math.max(0, parseInt(f.stock) || 0), photos: f.photos, active: f.active };
    const { error } = edit === "new" ? await supabase!.from("products").insert(row) : await supabase!.from("products").update(row).eq("id", (edit as Product).id);
    setBusy(false);
    if (error) { toast("Enregistrement impossible : " + error.message, "error"); return; }
    toast(edit === "new" ? "Produit ajouté" : "Produit mis à jour"); setEdit(null); reload();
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
      <div className="flex items-center justify-between"><h2 className="text-[18px] font-semibold">Mes produits</h2><button onClick={() => open("new")} className="btn-primary btn-sm"><Plus className="h-4 w-4" />Ajouter un produit</button></div>
      {!shop.charges_enabled && <p className="mt-3 bg-or-50 px-4 py-2.5 text-[13px] text-or-700">Vos produits sont visibles, mais les achats ne seront possibles qu'une fois vos paiements activés.</p>}
      {loading ? <Spinner /> : !list?.length ? <div className="mt-4"><Empty title="Aucun produit">Ajoutez votre premier article : photo, prix, stock.</Empty></div> : (
        <div className="mt-4 divide-y divide-ligne border-y border-ligne">
          {list.map((p) => (
            <div key={p.id} className="flex items-center gap-3 py-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-nuit-50">{p.photos[0] ? <img src={p.photos[0]} alt="" className="img-cover" /> : <Package className="m-4 h-6 w-6 text-nuit-200" />}</div>
              <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-medium">{p.title}</div><div className="text-[13px] text-nuit-400">{eur(p.price_cents)} · {p.stock === null ? "stock illimité" : `${p.stock} en stock`}</div></div>
              {!p.active && <span className="tag bg-nuit-50 text-nuit-400">Masqué</span>}
              <button onClick={() => open(p)} className="grid h-9 w-9 place-items-center text-nuit-400 hover:text-nuit" aria-label="Modifier"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(p)} className="grid h-9 w-9 place-items-center text-nuit-400 hover:text-bordeaux" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? "Nouveau produit" : "Modifier le produit"}>
        <form onSubmit={save} className="grid gap-4 p-5">
          <div><span className="label">Photos (6 maximum)</span>
            <div className="flex flex-wrap gap-2">
              {f.photos.map((u) => <div key={u} className="relative h-20 w-20 overflow-hidden rounded"><img src={u} alt="" className="img-cover" /><button type="button" onClick={() => setF((x) => ({ ...x, photos: x.photos.filter((y) => y !== u) }))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90" aria-label="Retirer"><X className="h-3.5 w-3.5" /></button></div>)}
              {f.photos.length < 6 && <label className="grid h-20 w-20 cursor-pointer place-items-center rounded border border-dashed border-nuit-200 bg-nuit-50 text-nuit-300 hover:border-nuit">{busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addPhotos(e.target.files)} /></label>}
            </div>
          </div>
          <div><label className="label">Nom du produit *</label><input required minLength={2} maxLength={100} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input" /></div>
          <div><label className="label">Description</label><textarea rows={4} maxLength={3000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="input resize-none" placeholder="Taille, matière, état, conditions…" /></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label">Prix (€) *</label><input required inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} className="input" placeholder="12,50" /></div><div><label className="label">Stock</label><input inputMode="numeric" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value.replace(/\D/g, "") })} className="input" placeholder="Illimité" /></div></div>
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
    if (error) toast("Mise à jour impossible", "error"); else { toast("Commande mise à jour"); reload(); }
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
                <div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[14px] font-semibold">Commande n° {o.orders?.number} <span className="font-normal text-nuit-300">· {date(o.orders?.paid_at || o.created_at)}</span></div><Badge s={o.orders?.status === "payee" ? o.status : o.orders?.status ?? o.status} /></div>
                {o.order_items?.map((it) => <div key={it.id} className="mt-2 text-[14px]">{it.qty} × {it.title} <span className="text-nuit-400">· {eur(it.unit_cents * it.qty)}</span></div>)}
                <div className="mt-3 grid gap-1 text-[13px] text-nuit-500">
                  <div>Acheteur : {o.orders?.shipping_address?.name || o.orders?.buyer_email}{o.orders?.shipping_address?.phone ? ` · ${o.orders.shipping_address.phone}` : ""}</div>
                  <div>{o.delivery === "retrait" ? "Retrait sur place" : `Livraison : ${a ? [a.line1, a.line2, a.postal_code, a.city, a.country].filter(Boolean).join(", ") : "adresse en attente"}`}</div>
                  <div>Vous recevez <b>{eur(o.payout_cents)}</b>{o.fee_cents ? ` (commission KOINÉO ${eur(o.fee_cents)})` : ""}{o.transfer_id ? " · virement envoyé" : o.transfer_error ? " · virement en attente, l'équipe est prévenue" : ""}</div>
                </div>
                {o.orders?.status === "payee" && o.status !== "livree" && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ligne pt-4">
                    {o.delivery === "livraison" && o.status === "a_preparer" && <input value={track[o.id] ?? o.tracking ?? ""} onChange={(e) => setTrack({ ...track, [o.id]: e.target.value })} className="input !w-auto !py-2 text-[13px]" placeholder="N° de suivi (facultatif)" />}
                    {o.status === "a_preparer" && <button onClick={() => update(o, o.delivery === "retrait" ? "prete" : "expediee")} className="btn-primary btn-sm">{o.delivery === "retrait" ? "Prête à retirer" : "Marquer expédiée"}</button>}
                    <button onClick={() => update(o, "livree")} className="btn-ghost btn-sm">{o.delivery === "retrait" ? "Remise à l'acheteur" : "Livrée"}</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
