// Espace pro du vendeur : tableau de bord, agenda, rendez-vous, options d'articles.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Check, Clock, Loader2, Plus, ShoppingBag, TrendingUp, Wallet, X } from "lucide-react";
import { Empty } from "../components/ui";
import { toast } from "../lib/demo";
import { useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import { BOOKING_STATUS, CONTACT_RULE, DAYS, addToCart, daySlots, dbError, eur, fmtSlot, getProduct, hasContact, notify, shopOrders, takenSlots, useQuery, variantKey, type Booking, type Product, type ProductOption, type Shop } from "../lib/shop";

const SQL = "Il manque la mise à jour de la base : lancez le fichier 0011_pro.sql dans Supabase → SQL Editor.";
const Spinner = () => <div className="grid place-items-center py-12 text-nuit-300"><Loader2 className="h-6 w-6 animate-spin" /></div>;
const statusTag = (s: string) => <span className={`tag ${s === "payee" || s === "terminee" ? "bg-ciel-50 text-ciel-700" : s === "demandee" || s === "acceptee" ? "bg-or-50 text-or-700" : "bg-nuit-50 text-nuit-400"}`}>{BOOKING_STATUS[s]}</span>;

/* ───────── Choisir un créneau (fiche prestation) ───────── */
export function SlotPicker({ p, shop, btn }: { p: Product; shop: Shop; btn: string }) {
  const s = useSession();
  const nav = useNavigate();
  const [taken, setTaken] = useState<Set<number>>(new Set());
  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; }), []);
  useEffect(() => { takenSlots(shop.id).then(setTaken); }, [shop.id]);
  const open = days.filter((d) => daySlots(shop, d, taken).length);
  const [day, setDay] = useState<number | null>(null);
  const [slot, setSlot] = useState<Date | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const cur = day !== null ? open.find((d) => d.getTime() === day) ?? null : open[0] ?? null;
  const slots = cur ? daySlots(shop, cur, taken) : [];
  const direct = shop.booking_mode === "direct";
  const book = async () => {
    if (!s?.id) { nav(`/connexion?next=${encodeURIComponent(location.pathname)}`); return; }
    if (!slot) return;
    if (hasContact(note)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const { data, error } = await supabase!.from("bookings").insert({ product_id: p.id, starts_at: slot.toISOString(), note: note.trim() || null }).select("*").single();
    setBusy(false);
    if (error) { toast(/duplicate|unique/.test(error.message) ? "Ce créneau vient d'être pris. Choisissez-en un autre." : dbError(error.message), "error"); takenSlots(shop.id).then(setTaken); setSlot(null); return; }
    const b = data as Booking;
    notify("booking", b.id);
    if (b.status === "acceptee") { addToCart(p, 1, { booking: b.id, when: `Rendez-vous : ${fmtSlot(b.starts_at)}` }); toast("Créneau réservé : il reste à payer"); nav("/panier"); }
    else { toast("Demande envoyée. Vous serez prévenu dès que le vendeur répond."); nav("/mon-espace?tab=rendez-vous"); }
  };
  if (!open.length) return <p className="mt-5 bg-nuit-50 px-4 py-3 text-[13px] text-nuit-500">Aucun créneau libre dans les 3 prochaines semaines.</p>;
  return (
    <div className="mt-5">
      <div className="text-[13px] font-semibold">Choisissez un jour</div>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {open.map((d) => <button key={d.getTime()} onClick={() => { setDay(d.getTime()); setSlot(null); }} className={`shrink-0 border px-3 py-2 text-center text-[12px] ${cur?.getTime() === d.getTime() ? "border-nuit bg-nuit text-white" : "border-ligne hover:border-nuit-200"}`}><div className="capitalize">{d.toLocaleDateString("fr-FR", { weekday: "short" })}</div><div className="text-[15px] font-semibold">{d.getDate()}</div><div>{d.toLocaleDateString("fr-FR", { month: "short" })}</div></button>)}
      </div>
      <div className="mt-3 text-[13px] font-semibold">Heure</div>
      <div className="mt-2 grid grid-cols-4 gap-2">{slots.map((x) => <button key={x.getTime()} onClick={() => setSlot(x)} className={`border py-2 text-[13px] ${slot?.getTime() === x.getTime() ? "border-nuit bg-nuit text-white" : "border-ligne hover:border-nuit-200"}`}>{x.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</button>)}</div>
      <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={2} className="input mt-3 resize-none text-[13px]" placeholder="Un détail pour le vendeur (facultatif)" />
      <button onClick={book} disabled={!slot || busy} className={`mt-3 w-full disabled:opacity-50 ${btn}`}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" />}{slot ? (direct ? `Réserver le ${fmtSlot(slot)}` : `Demander le ${fmtSlot(slot)}`) : "Choisissez une heure"}</button>
      <p className="mt-2 text-[12px] text-nuit-400">{direct ? "Le créneau est bloqué pour vous, puis vous payez pour confirmer." : "Le vendeur accepte votre demande, puis vous payez sur KOINÉO pour confirmer."}</p>
    </div>
  );
}

/* ───────── Mes rendez-vous (client) ───────── */
export function MyBookings() {
  const s = useSession();
  const nav = useNavigate();
  const [list, reload, loading] = useQuery(async () => {
    if (!supabase || !s?.id) return [] as Booking[];
    const { data } = await supabase.from("bookings").select("*, shops(name,slug)").eq("buyer_id", s.id).order("starts_at", { ascending: false }).limit(100);
    return (data ?? []) as Booking[];
  }, [s?.id]);
  const cancel = async (b: Booking) => {
    if (!confirm("Annuler ce rendez-vous ?")) return;
    const { error } = await supabase!.from("bookings").update({ status: "annulee" }).eq("id", b.id);
    if (error) toast(dbError(error.message), "error"); else { toast("Rendez-vous annulé"); notify("booking", b.id); reload(); }
  };
  const pay = async (b: Booking) => {
    const p = b.product_id && (await getProduct(b.product_id));
    if (!p) { toast("Cette prestation n'est plus en ligne", "error"); return; }
    addToCart(p, 1, { booking: b.id, when: `Rendez-vous : ${fmtSlot(b.starts_at)}` }); nav("/panier");
  };
  if (loading) return <Spinner />;
  if (!list?.length) return <Empty title="Aucun rendez-vous">Réservez une prestation dans la <Link to="/marketplace?tab=prestations" className="text-ciel-600">Marketplace</Link>.</Empty>;
  return (
    <div className="divide-y divide-ligne border-y border-ligne">
      {list.map((b) => (
        <div key={b.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-medium">{b.title}</div>
            <div className="text-[13px] capitalize text-nuit-500">{fmtSlot(b.starts_at)}</div>
            <div className="text-[12px] text-nuit-400">{b.shops ? <Link to={`/s/${b.shops.slug}`} className="text-ciel-600">{b.shops.name}</Link> : null}{b.seller_note ? ` · « ${b.seller_note} »` : ""}</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {statusTag(b.status)}
            {b.status === "acceptee" && <button onClick={() => pay(b)} className="btn-accent btn-sm">Payer</button>}
            {(b.status === "demandee" || b.status === "acceptee") && <button onClick={() => cancel(b)} className="btn-ghost btn-sm">Annuler</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────── Agenda du vendeur ───────── */
export function AgendaTab({ shop, reload }: { shop: Shop; reload: () => void }) {
  const [list, reloadList, loading] = useQuery(async () => {
    const { data, error } = await supabase!.from("bookings").select("*").eq("shop_id", shop.id).order("starts_at").limit(300);
    if (error) throw error;
    return (data ?? []) as Booking[];
  }, [shop.id]);
  const now = Date.now();
  const pending = (list ?? []).filter((b) => b.status === "demandee");
  const upcoming = (list ?? []).filter((b) => ["acceptee", "payee"].includes(b.status) && new Date(b.starts_at).getTime() > now - 3 * 3600e3);
  const past = (list ?? []).filter((b) => !pending.includes(b) && !upcoming.includes(b)).reverse().slice(0, 30);
  const act = async (b: Booking, status: string, ask?: string) => {
    let seller_note: string | undefined;
    if (ask) { const v = prompt(ask) ?? undefined; if (v === undefined) return; seller_note = v; if (hasContact(v)) { toast(CONTACT_RULE, "error"); return; } }
    const { error } = await supabase!.from("bookings").update({ status, ...(seller_note ? { seller_note } : {}) }).eq("id", b.id);
    if (error) toast(dbError(error.message), "error"); else { toast("C'est noté, le client est prévenu par e-mail et dans son espace"); notify("booking", b.id); reloadList(); }
  };
  const Row = ({ b }: { b: Booking }) => (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
      <div className="w-36 shrink-0 text-[13px] font-semibold capitalize">{new Date(b.starts_at).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · {new Date(b.starts_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</div>
      <div className="min-w-0 flex-1"><div className="text-[14px]">{b.title}</div>{b.note && <div className="text-[12px] text-nuit-400">« {b.note} »</div>}</div>
      <div className="flex flex-wrap items-center gap-2">
        {statusTag(b.status)}
        {b.status === "demandee" && <><button onClick={() => act(b, "acceptee")} className="btn-primary btn-sm"><Check className="h-4 w-4" />Accepter</button><button onClick={() => act(b, "refusee", "Un mot pour le client (facultatif) :")} className="btn-ghost btn-sm"><X className="h-4 w-4" />Refuser</button></>}
        {b.status === "acceptee" && <button onClick={() => act(b, "annulee", "Pourquoi annulez-vous ? (le client le verra)")} className="btn-ghost btn-sm">Annuler</button>}
        {b.status === "payee" && new Date(b.starts_at).getTime() < now && <button onClick={() => act(b, "terminee")} className="btn-primary btn-sm">C'est fait</button>}
      </div>
    </div>
  );
  return (
    <div className="grid gap-8">
      <div>
        <h2 className="text-[18px] font-semibold">Mon agenda</h2>
        <p className="mt-1 text-[13px] text-nuit-400">Vos clients choisissent un créneau directement sur la fiche de vos prestations. Le rendez-vous est confirmé quand il est payé.</p>
        {loading ? <Spinner /> : !list ? <p className="mt-4 bg-bordeaux-50 px-4 py-3 text-[13px] text-bordeaux">{SQL}</p> : (
          <>
            <h3 className="mt-5 text-[14px] font-semibold">Demandes à traiter ({pending.length})</h3>
            {pending.length ? <div className="divide-y divide-ligne border-y border-ligne">{pending.map((b) => <Row key={b.id} b={b} />)}</div> : <p className="mt-1 text-[13px] text-nuit-400">Aucune demande en attente.</p>}
            <h3 className="mt-5 text-[14px] font-semibold">À venir ({upcoming.length})</h3>
            {upcoming.length ? <div className="divide-y divide-ligne border-y border-ligne">{upcoming.map((b) => <Row key={b.id} b={b} />)}</div> : <p className="mt-1 text-[13px] text-nuit-400">Rien de prévu pour l'instant.</p>}
            {!!past.length && <details className="mt-5"><summary className="cursor-pointer text-[14px] font-semibold">Historique ({past.length})</summary><div className="divide-y divide-ligne border-y border-ligne">{past.map((b) => <Row key={b.id} b={b} />)}</div></details>}
          </>
        )}
      </div>
      <AgendaSettings shop={shop} onSaved={reload} />
    </div>
  );
}

function AgendaSettings({ shop, onSaved }: { shop: Shop; onSaved: () => void }) {
  const [av, setAv] = useState<Record<string, string>>(() => Object.fromEntries(DAYS.map((_, i) => [String(i + 1), (shop.availability?.[String(i + 1)] ?? []).join(", ")])));
  const [step, setStep] = useState(shop.slot_minutes ?? 60);
  const [mode, setMode] = useState(shop.booking_mode ?? "demande");
  const [notice, setNotice] = useState(shop.booking_notice_hours ?? 24);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const availability: Record<string, string[]> = {};
    for (const [d, txt] of Object.entries(av)) {
      const ranges = txt.split(/[,;]/).map((x) => x.trim().replace(/h/gi, ":").replace(/\s/g, "")).filter(Boolean).map((x) => x.replace(/^(\d):/, "0$1:").replace(/-(\d):/, "-0$1:").replace(/:(?=-|$)/g, ":00"));
      for (const r of ranges) if (!/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(r) || r.slice(0, 5) >= r.slice(6)) { toast(`${DAYS[+d - 1]} : écrivez les horaires comme « 09:00-12:00, 14:00-18:00 »`, "error"); return; }
      if (ranges.length) availability[d] = ranges;
    }
    setBusy(true);
    const { error } = await supabase!.from("shops").update({ availability, slot_minutes: step, booking_mode: mode, booking_notice_hours: notice }).eq("id", shop.id);
    setBusy(false);
    if (error) { toast(/availability|slot_minutes|booking/.test(error.message) ? SQL : dbError(error.message), "error"); return; }
    toast(Object.keys(availability).length ? "Agenda enregistré : vos clients peuvent réserver" : "Agenda fermé : vos clients fixent le rendez-vous par message"); onSaved();
  };
  return (
    <section className="border border-ligne p-5">
      <h3 className="text-[16px] font-semibold">Mes horaires et mes règles</h3>
      <p className="mt-1 text-[13px] text-nuit-400">Laissez un jour vide s'il est fermé. Tous les jours vides : l'agenda est fermé, et le rendez-vous se fixe par message après l'achat.</p>
      <div className="mt-4 grid gap-2">
        {DAYS.map((d, i) => <label key={d} className="grid grid-cols-[90px_1fr] items-center gap-3 text-[14px]"><span>{d}</span><input value={av[String(i + 1)]} onChange={(e) => setAv({ ...av, [String(i + 1)]: e.target.value })} className="input !py-2" placeholder="Fermé — ou ex. 09:00-12:00, 14:00-18:00" /></label>)}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div><label className="label">Durée d'un créneau</label><select value={step} onChange={(e) => setStep(+e.target.value)} className="input">{[15, 30, 45, 60, 90, 120, 180, 240].map((m) => <option key={m} value={m}>{m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? " 30" : ""}`}</option>)}</select></div>
        <div><label className="label">Délai minimum avant un rendez-vous</label><select value={notice} onChange={(e) => setNotice(+e.target.value)} className="input">{[[2, "2 heures"], [12, "12 heures"], [24, "24 heures"], [48, "2 jours"], [72, "3 jours"], [168, "1 semaine"]].map(([h, l]) => <option key={h} value={h}>{l}</option>)}</select></div>
      </div>
      <div className="mt-4 grid gap-2">
        <span className="label">Comment les clients réservent</span>
        {([["demande", "Sur demande", "Le client demande un créneau, vous acceptez ou refusez, puis il paie."], ["direct", "Réservation directe", "Le client choisit un créneau libre et paie tout de suite."]] as const).map(([k, l, d]) => (
          <button key={k} type="button" onClick={() => setMode(k)} className={`flex items-start gap-3 border p-3 text-left ${mode === k ? "border-nuit bg-nuit-50" : "border-ligne"}`}><span className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${mode === k ? "border-nuit" : "border-nuit-200"}`}>{mode === k && <span className="h-2 w-2 rounded-full bg-nuit" />}</span><span><span className="block text-[14px] font-medium">{l}</span><span className="block text-[12px] text-nuit-400">{d}</span></span></button>
        ))}
      </div>
      <p className="mt-3 text-[12px] text-nuit-400">Le paiement se fait toujours sur KOINÉO, au moment de la réservation. Vous recevez l'argent sur votre solde une fois la prestation réalisée.</p>
      <button onClick={save} disabled={busy} className="btn-primary mt-4">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Enregistrer mon agenda</button>
    </section>
  );
}

/* ───────── Tableau de bord du vendeur ───────── */
export function Dashboard({ shop, go }: { shop: Shop; go: (tab: string) => void }) {
  const [parts, , loading] = useQuery(() => shopOrders(shop.id), [shop.id]);
  const [next] = useQuery(async () => ((await supabase!.from("bookings").select("*").eq("shop_id", shop.id).in("status", ["demandee", "acceptee", "payee"]).gte("starts_at", new Date().toISOString()).order("starts_at").limit(5)).data ?? []) as Booking[], [shop.id]);
  if (loading) return <Spinner />;
  const paid = (parts ?? []).filter((p) => !["en_attente", "annulee"].includes(p.status) && p.orders?.status === "payee");
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const ca = (l: typeof paid) => l.reduce((n, p) => n + p.subtotal_cents + p.shipping_cents, 0);
  const thisMonth = paid.filter((p) => new Date(p.orders?.paid_at ?? p.created_at) >= month);
  const toDo = paid.filter((p) => ["a_preparer", "prete", "expediee"].includes(p.status)).length;
  const best = Object.entries(paid.flatMap((p) => p.order_items ?? []).reduce<Record<string, number>>((m, i) => ({ ...m, [i.title]: (m[i.title] ?? 0) + i.unit_cents * i.qty }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const Stat = ({ I, l, v, sub }: { I: typeof Wallet; l: string; v: string; sub?: string }) => <div className="border border-ligne p-4"><I className="h-5 w-5 text-bordeaux" strokeWidth={1.7} /><div className="mt-2 text-[22px] font-semibold">{v}</div><div className="text-[13px] text-nuit-500">{l}</div>{sub && <div className="text-[12px] text-nuit-400">{sub}</div>}</div>;
  return (
    <div>
      <h2 className="text-[18px] font-semibold">Tableau de bord</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat I={TrendingUp} l="Chiffre d'affaires ce mois-ci" v={eur(ca(thisMonth))} sub={`${thisMonth.length} commande(s)`} />
        <Stat I={Wallet} l="Chiffre d'affaires total" v={eur(ca(paid))} sub={`${paid.length} commande(s)`} />
        <Stat I={ShoppingBag} l="Panier moyen" v={paid.length ? eur(Math.round(ca(paid) / paid.length)) : "—"} />
        <Stat I={Clock} l="Commandes à traiter" v={String(toDo)} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="border border-ligne p-5">
          <div className="flex items-center justify-between"><h3 className="text-[15px] font-semibold">Prochains rendez-vous</h3><button onClick={() => go("agenda")} className="text-[13px] text-ciel-600">Mon agenda</button></div>
          {next?.length ? <ul className="mt-3 grid gap-2 text-[14px]">{next.map((b) => <li key={b.id} className="flex items-center justify-between gap-2"><span className="capitalize">{fmtSlot(b.starts_at)} · {b.title}</span>{statusTag(b.status)}</li>)}</ul> : <p className="mt-3 text-[13px] text-nuit-400">Aucun rendez-vous à venir.</p>}
        </section>
        <section className="border border-ligne p-5">
          <h3 className="text-[15px] font-semibold">Ce qui se vend le mieux</h3>
          {best.length ? <ul className="mt-3 grid gap-2 text-[14px]">{best.map(([t, c]) => <li key={t} className="flex justify-between gap-2"><span className="truncate">{t}</span><span className="font-medium">{eur(c)}</span></li>)}</ul> : <p className="mt-3 text-[13px] text-nuit-400">Vos premières ventes apparaîtront ici.</p>}
        </section>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <button onClick={() => go("produits")} className="btn-primary btn-sm"><Plus className="h-4 w-4" />Ajouter une offre</button>
        <button onClick={() => go("paiements")} className="btn-ghost btn-sm"><Wallet className="h-4 w-4" />Mon argent et mes virements</button>
      </div>
      <p className="mt-4 text-[12px] text-nuit-400">L'argent de vos ventes reste sur votre solde KOINÉO. Vous enregistrez votre RIB quand vous voulez, et vous demandez un virement quand vous en avez besoin.</p>
    </div>
  );
}

/* ───────── Options d'un article (tailles, pointures…) ───────── */
const PRESETS: [string, string, string[]][] = [
  ["Tailles vêtements", "Taille", ["XS", "S", "M", "L", "XL", "XXL"]],
  ["Tailles enfant", "Taille", ["2 ans", "4 ans", "6 ans", "8 ans", "10 ans", "12 ans", "14 ans"]],
  ["Pointures", "Pointure", ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"]],
  ["Couleurs", "Couleur", ["Noir", "Blanc", "Bleu", "Rouge"]],
];
export function OptionsEditor({ value, onChange }: { value: ProductOption[]; onChange: (v: ProductOption[]) => void }) {
  const set = (i: number, o: ProductOption | null) => onChange(o ? value.map((x, j) => (j === i ? o : x)) : value.filter((_, j) => j !== i));
  return (
    <div>
      <span className="label">Options (tailles, pointures, couleurs…)</span>
      {value.map((o, i) => (
        <div key={i} className="mb-2 grid gap-2 border border-ligne p-3">
          <div className="flex gap-2"><input value={o.name} onChange={(e) => set(i, { ...o, name: e.target.value })} maxLength={30} className="input !py-2" placeholder="Nom de l'option, ex. Taille" /><button type="button" onClick={() => set(i, null)} className="grid h-10 w-10 shrink-0 place-items-center text-nuit-400 hover:text-bordeaux" aria-label="Retirer l'option"><X className="h-4 w-4" /></button></div>
          <input value={o.values.join(", ")} onChange={(e) => set(i, { ...o, values: e.target.value.split(",").map((x) => x.trimStart()).slice(0, 30) })} onBlur={() => set(i, { ...o, values: o.values.map((x) => x.trim()).filter(Boolean) })} className="input !py-2" placeholder="Valeurs séparées par des virgules : S, M, L" />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(([l, name, values]) => <button key={l} type="button" onClick={() => onChange([...value, { name, values }])} className="tag bg-nuit-50 px-3 py-1.5 text-[12px] text-nuit-500 hover:bg-nuit-100">+ {l}</button>)}
        <button type="button" onClick={() => onChange([...value, { name: "", values: [] }])} className="tag bg-nuit-50 px-3 py-1.5 text-[12px] text-nuit-500 hover:bg-nuit-100">+ Autre option</button>
      </div>
      {!!value.length && <p className="mt-1 text-[12px] text-nuit-400">Le client devra choisir une valeur pour chaque option avant d'ajouter au panier.</p>}
    </div>
  );
}
/** Combinaisons possibles (limitées à 60) : [{ Taille: "M", Couleur: "Noir" }, …] */
export function combos(options: ProductOption[]) {
  let out: Record<string, string>[] = [{}];
  for (const o of options.filter((x) => x.name.trim() && x.values.some((v) => v.trim()))) out = out.flatMap((c) => o.values.filter((v) => v.trim()).map((v) => ({ ...c, [o.name.trim()]: v.trim() }))).slice(0, 60);
  return out.length === 1 && !Object.keys(out[0]).length ? [] : out;
}
/** Stock par taille / combinaison. Case vide = illimité. */
export function VariantStockEditor({ options, value, onChange }: { options: ProductOption[]; value: Record<string, number> | null; onChange: (v: Record<string, number> | null) => void }) {
  const opts = options.map((o) => ({ name: o.name.trim(), values: o.values.map((v) => v.trim()).filter(Boolean) })).filter((o) => o.name && o.values.length);
  const list = combos(opts);
  if (!list.length) return null;
  const on = value !== null;
  return (
    <div className="border border-ligne bg-nuit-50/50 p-3">
      <label className="flex items-center gap-2 text-[14px] font-medium"><input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked ? {} : null)} className="h-4 w-4 accent-nuit" />Gérer le stock par {opts.length === 1 ? opts[0].name.toLowerCase() : "combinaison"}</label>
      {on && <>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{list.map((c) => { const k = variantKey(opts, c); return (
          <label key={k} className="flex items-center justify-between gap-2 border border-ligne bg-white px-2.5 py-1.5 text-[13px]"><span className="truncate">{Object.values(c).join(" / ")}</span>
            <input inputMode="numeric" value={value?.[k] ?? ""} onChange={(e) => { const n = e.target.value.replace(/\D/g, ""); const next = { ...(value ?? {}) }; if (n === "") delete next[k]; else next[k] = Math.min(99999, parseInt(n)); onChange(next); }} className="w-14 border border-ligne px-1.5 py-1 text-right" placeholder="∞" aria-label={`Stock ${Object.values(c).join(" / ")}`} /></label>
        ); })}</div>
        <p className="mt-2 text-[12px] text-nuit-400">Mettez 0 pour une taille épuisée. Case vide = illimité. Le stock baisse tout seul à chaque vente.</p>
      </>}
    </div>
  );
}
export function OptionsPicker({ options, value, onChange, out }: { options: ProductOption[]; value: Record<string, string>; onChange: (v: Record<string, string>) => void; out?: (choice: Record<string, string>) => boolean }) {
  return (
    <div className="mt-5 grid gap-3">
      {options.map((o) => (
        <div key={o.name}><div className="text-[13px] font-semibold">{o.name}{value[o.name] ? ` : ${value[o.name]}` : ""}</div>
          <div className="mt-1.5 flex flex-wrap gap-2">{o.values.map((v) => { const ko = !!out?.({ ...value, [o.name]: v }); return <button key={v} type="button" disabled={ko} title={ko ? "Épuisé" : undefined} onClick={() => onChange({ ...value, [o.name]: v })} className={`min-w-[44px] border px-3 py-2 text-[13px] ${ko ? "cursor-not-allowed border-ligne text-nuit-200 line-through" : value[o.name] === v ? "border-nuit bg-nuit text-white" : "border-ligne hover:border-nuit-200"}`}>{v}</button>; })}</div>
        </div>
      ))}
    </div>
  );
}
