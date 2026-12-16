// Back-office branché sur la vraie base : tableau de bord, statistiques, membres, rôles,
// offres, catégories, villes, alertes et journal. Les rubriques pas encore ouvertes au public affichent « Bientôt ».
import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Ban, Check, Clock, Download, ExternalLink, Eye, EyeOff, Loader2, RotateCcw, Search, Sparkles } from "lucide-react";
import { Drawer } from "../../components/ui";
import { CATS, catLabel } from "../../data/vitrine";
import { toast } from "../../lib/demo";
import { api, eur, useQuery } from "../../lib/shop";
import { supabase } from "../../lib/supabase";

/* ───────────── Briques ───────────── */
const Head = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="title text-[24px]">{title}</h1>{sub && <p className="mt-0.5 text-[13px] text-nuit-400">{sub}</p>}</div>{children && <div className="flex flex-wrap gap-2">{children}</div>}</div>
);
const Panel = ({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`border border-ligne bg-white ${className}`}>{title && <div className="flex items-center justify-between border-b border-ligne px-5 py-3.5"><h2 className="text-[14px] font-semibold">{title}</h2>{action}</div>}{children}</section>
);
const Kpi = ({ l, v, sub, to }: { l: string; v: ReactNode; sub?: string; to?: string }) => {
  const inner = <><div className="text-[12px] text-nuit-400">{l}</div><div className="mt-1 text-[24px] font-semibold leading-tight">{v}</div>{sub && <div className="mt-0.5 text-[12px] text-nuit-300">{sub}</div>}</>;
  return to ? <Link to={to} className="block border border-ligne bg-white p-4 hover:border-nuit-300">{inner}</Link> : <div className="border border-ligne bg-white p-4">{inner}</div>;
};
const Spin = () => <div className="grid place-items-center py-16 text-nuit-300"><Loader2 className="h-6 w-6 animate-spin" /></div>;
const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "—");
const n = (x: number) => x.toLocaleString("fr-FR");

function Bars({ data, labels, h = 150, fmt = n }: { data: number[]; labels?: string[]; h?: number; fmt?: (x: number) => string }) {
  const max = Math.max(1, ...data);
  return (
    <div>
      <div className="flex items-end gap-1" style={{ height: h }}>{data.map((b, i) => <div key={i} title={fmt(b)} className="group relative flex-1 bg-nuit transition hover:bg-ciel" style={{ height: `${Math.max(2, (b / max) * 100)}%` }}><span className="absolute -top-5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[10px] text-nuit-500 group-hover:block">{fmt(b)}</span></div>)}</div>
      {labels && <div className="mt-1.5 flex gap-1 text-[10px] text-nuit-300">{labels.map((l, i) => <span key={i} className="flex-1 truncate text-center">{i % 2 === 0 ? l : ""}</span>)}</div>}
    </div>
  );
}
function Split({ rows }: { rows: [string, number][] }) {
  const total = rows.reduce((a, [, v]) => a + v, 0) || 1;
  const C = ["bg-nuit", "bg-ciel", "bg-bordeaux", "bg-or", "bg-nuit-300", "bg-ciel-300", "bg-bordeaux-300"];
  return (
    <div className="p-5">
      <div className="flex h-3 overflow-hidden">{rows.map(([l, v], i) => <div key={l} className={C[i % C.length]} style={{ width: `${(v / total) * 100}%` }} />)}</div>
      <div className="mt-3">{rows.map(([l, v], i) => <div key={l} className="flex items-center gap-2 border-b border-ligne py-2 text-[13px] last:border-0"><span className={`h-2.5 w-2.5 ${C[i % C.length]}`} /><span className="flex-1">{l}</span><span className="font-medium">{n(v)}</span><span className="w-12 text-right text-nuit-300">{Math.round((v / total) * 100)} %</span></div>)}</div>
      {!rows.length && <p className="text-[13px] text-nuit-400">Pas encore de données.</p>}
    </div>
  );
}
function weeks(dates: (string | null | undefined)[], count = 12, values?: number[]) {
  const now = new Date(); const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - start.getDay() + 1 - (count - 1) * 7);
  const out = Array(count).fill(0) as number[];
  dates.forEach((d, i) => { if (!d) return; const k = Math.floor((+new Date(d) - +start) / 604800000); if (k >= 0 && k < count) out[k] += values ? values[i] : 1; });
  const labels = out.map((_, k) => new Date(+start + k * 604800000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }));
  return { out, labels };
}
const count = <T,>(l: T[], key: (x: T) => string | null | undefined) => { const m = new Map<string, number>(); l.forEach((x) => { const k = key(x); if (k) m.set(k, (m.get(k) ?? 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
const ACCOUNT: Record<string, string> = { particulier: "Particuliers", pro: "Professionnels", entreprise: "Entreprises", eglise: "Églises et associations" };
const GOALS: Record<string, string> = { acheter: "Acheter", vendre_produits: "Vendre des produits", vendre_services: "Proposer des services", donner: "Donner / aider", projet: "Lancer un projet" };
const HEARD: Record<string, string> = { eglise: "Mon église", ami: "Un ami", reseaux: "Réseaux sociaux", whatsapp: "WhatsApp", recherche: "Recherche Google", autre: "Autre" };
const REVENUE: Record<string, string> = { debut: "Je démarre", moins_1k: "Moins de 1 000 €/an", "1k_10k": "1 000 à 10 000 €", "10k_50k": "10 000 à 50 000 €", plus_50k: "Plus de 50 000 €" };

type P = { id: string; public_name: string; city: string | null; account_type: string; role: string; created_at: string; goals?: string[] | null; heard_from?: string | null; revenue_estimate?: string | null; activity?: string | null; onboarded_at?: string | null };
type O = { id: string; number: number; status: string; total_cents: number; fee_cents: number; service_cents?: number; created_at: string; paid_at: string | null };

/** Toutes les données utiles au pilotage, lues avec les droits de l'équipe. */
function usePilot() {
  return useQuery(async () => {
    if (!supabase) return null;
    const sb = supabase;
    const [p, o, s, pr, rep, pay, drives, help, missions, gifts] = await Promise.all([
      sb.from("profiles").select("*").order("created_at", { ascending: false }).limit(5000),
      sb.from("orders").select("*").order("created_at", { ascending: false }).limit(5000),
      sb.from("shops").select("id,name,slug,city,published,status,verification,created_at,owner_id"),
      sb.from("products").select("id,shop_id,title,price_cents,active,kind,category,created_at,photos").limit(5000),
      sb.from("reports").select("*").order("created_at", { ascending: false }).limit(500),
      sb.from("payout_requests").select("*").order("created_at", { ascending: false }).limit(500),
      sb.from("drives").select("id,status"), sb.from("help_requests").select("id,status"), sb.from("missions").select("id,status"), sb.from("gifts").select("id,status,city"),
    ]);
    return {
      profiles: (p.data ?? []) as P[], orders: (o.data ?? []) as O[], shops: (s.data ?? []) as { id: string; name: string; slug: string; city: string | null; published: boolean; status: string; verification: string; created_at: string; owner_id: string }[],
      products: (pr.data ?? []) as { id: string; shop_id: string; title: string; price_cents: number; active: boolean; kind: string; category: string | null; created_at: string; photos: string[] }[],
      reports: (rep.data ?? []) as { id: number; target_type: string; target_id: string; reason: string; status: string; created_at: string }[],
      payouts: (pay.data ?? []) as { id: string; shop_id: string; amount_cents: number; status: string; note: string | null; created_at: string; decided_at: string | null }[],
      pendingSolidarity: [...(drives.data ?? []), ...(help.data ?? []), ...(missions.data ?? [])].filter((x) => x.status === "en_attente").length,
      gifts: (gifts.data ?? []) as { id: string; status: string; city: string | null }[],
    };
  }, []);
}

/* ───────────── Tableau de bord ───────────── */
export function RDashboard() {
  const [d, , loading] = usePilot();
  if (loading && !d) return <Spin />;
  if (!d) return null;
  const paid = d.orders.filter((o) => o.status === "payee");
  const volume = paid.reduce((a, o) => a + o.total_cents, 0);
  const koineo = paid.reduce((a, o) => a + (o.fee_cents ?? 0), 0);
  const month = Date.now() - 30 * 86400000;
  const newMembers = d.profiles.filter((p) => +new Date(p.created_at) > month).length;
  const sign = weeks(d.profiles.map((p) => p.created_at));
  const todo: [string, number, string][] = [
    ["Virements à valider", d.payouts.filter((p) => p.status === "demandee" || p.status === "erreur").length, "/admin/boutiques"],
    ["Justificatifs à vérifier", d.shops.filter((s) => s.verification === "en_attente").length, "/admin/verifications"],
    ["Signalements ouverts", d.reports.filter((r) => r.status === "ouvert").length, "/admin/signalements"],
    ["Solidarité à modérer", d.pendingSolidarity, "/admin/solidarite"],
  ];
  return (
    <>
      <Head title="Tableau de bord" sub={`${new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · chiffres réels de la plateforme`} />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi l="Membres" v={n(d.profiles.length)} sub={`+${newMembers} en 30 jours`} to="/admin/utilisateurs" />
        <Kpi l="Boutiques en ligne" v={n(d.shops.filter((s) => s.published && s.status === "active").length)} sub={`${d.shops.length} créées`} to="/admin/professionnels" />
        <Kpi l="Offres actives" v={n(d.products.filter((p) => p.active).length)} to="/admin/annonces" />
        <Kpi l="Commandes payées" v={n(paid.length)} sub={`${eur(volume)} de ventes`} to="/admin/boutiques" />
        <Kpi l="Revenus KOINÉO" v={eur(koineo)} sub="commissions encaissées" />
        <Kpi l="Dons publiés" v={n(d.gifts.filter((g) => g.status !== "retire").length)} to="/admin/solidarite" />
        <Kpi l="Profils complétés" v={`${d.profiles.length ? Math.round((d.profiles.filter((p) => p.onboarded_at).length / d.profiles.length) * 100) : 0} %`} sub="questionnaire d'accueil" />
        <Kpi l="Vendeurs" v={n(d.profiles.filter((p) => (p.goals ?? []).some((g) => g.startsWith("vendre"))).length)} sub="veulent vendre" to="/admin/statistiques" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr] grid-cols-1 [&>*]:min-w-0">
        <Panel title="Inscriptions par semaine" action={<span className="text-[12px] text-nuit-300">12 dernières semaines</span>}><div className="p-5 pt-8"><Bars data={sign.out} labels={sign.labels} /></div></Panel>
        <Panel title="À traiter" action={<span className="tag bg-bordeaux-50 text-bordeaux">{todo.reduce((a, [, v]) => a + v, 0)}</span>}>
          {todo.map(([l, v, to]) => <Link key={l} to={to} className="flex items-center justify-between border-b border-ligne px-5 py-3 text-[13px] last:border-0 hover:bg-nuit-50"><span>{l}</span><span className={`tag ${v ? "bg-bordeaux text-white" : "bg-nuit-50 text-nuit-400"}`}>{v}</span></Link>)}
        </Panel>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3 grid-cols-1 [&>*]:min-w-0">
        <Panel title="Derniers inscrits" action={<Link to="/admin/utilisateurs" className="text-[12px] text-ciel-600">Tous</Link>}>{d.profiles.slice(0, 6).map((p) => <div key={p.id} className="flex justify-between border-b border-ligne px-5 py-2.5 text-[13px] last:border-0"><span className="truncate">{p.public_name}<span className="text-nuit-300"> · {p.city || "—"}</span></span><span className="shrink-0 text-nuit-300">{day(p.created_at)}</span></div>)}</Panel>
        <Panel title="Villes des membres">{count(d.profiles, (p) => p.city?.trim()).slice(0, 6).map(([c, v]) => <div key={c} className="px-5 py-2.5"><div className="flex justify-between text-[13px]"><span>{c}</span><span className="font-medium">{v}</span></div><div className="mt-1 h-1 bg-nuit-50"><div className="h-full bg-ciel" style={{ width: `${(v / d.profiles.length) * 100}%` }} /></div></div>)}{!d.profiles.some((p) => p.city) && <p className="p-5 text-[13px] text-nuit-400">Pas encore de villes renseignées.</p>}</Panel>
        <Panel title="Dernières commandes" action={<Link to="/admin/boutiques" className="text-[12px] text-ciel-600">Toutes</Link>}>{d.orders.slice(0, 6).map((o) => <div key={o.id} className="flex justify-between border-b border-ligne px-5 py-2.5 text-[13px] last:border-0"><span>n° {o.number} · <span className="text-nuit-400">{o.status === "payee" ? "payée" : o.status.replace("_", " ")}</span></span><span className="font-medium">{eur(o.total_cents)}</span></div>)}{!d.orders.length && <p className="p-5 text-[13px] text-nuit-400">Aucune commande pour l'instant.</p>}</Panel>
      </div>
    </>
  );
}

/* ───────────── Statistiques ───────────── */
export function RStatistics() {
  const [d, , loading] = usePilot();
  if (loading && !d) return <Spin />;
  if (!d) return null;
  const paid = d.orders.filter((o) => o.status === "payee");
  const sign = weeks(d.profiles.map((p) => p.created_at));
  const ord = weeks(paid.map((o) => o.paid_at ?? o.created_at));
  const ca = weeks(paid.map((o) => o.paid_at ?? o.created_at), 12, paid.map((o) => o.total_cents / 100));
  const goals = count(d.profiles.flatMap((p) => p.goals ?? []), (g) => GOALS[g] ?? g);
  const exportCsv = () => {
    const rows = [["Inscription", "Nom", "Ville", "Type", "Objectifs", "Activité", "CA envisagé", "Connu par"], ...d.profiles.map((p) => [day(p.created_at), p.public_name, p.city ?? "", ACCOUNT[p.account_type] ?? p.account_type, (p.goals ?? []).map((g) => GOALS[g] ?? g).join(", "), p.activity ?? "", REVENUE[p.revenue_estimate ?? ""] ?? "", HEARD[p.heard_from ?? ""] ?? p.heard_from ?? ""])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n")], { type: "text/csv" })); a.download = "koineo-membres.csv"; a.click();
  };
  return (
    <>
      <Head title="Statistiques" sub="Ce que disent les inscriptions et les ventes"><button onClick={exportCsv} className="btn-ghost btn-sm"><Download className="h-4 w-4" />Exporter les membres (Excel)</button></Head>
      <div className="grid gap-6 xl:grid-cols-2 grid-cols-1 [&>*]:min-w-0">
        <Panel title="Inscriptions par semaine"><div className="p-5 pt-8"><Bars data={sign.out} labels={sign.labels} /></div></Panel>
        <Panel title="Ventes par semaine (€)"><div className="p-5 pt-8"><Bars data={ca.out} labels={ca.labels} fmt={(x) => eur(Math.round(x * 100))} /></div></Panel>
        <Panel title="Commandes payées par semaine"><div className="p-5 pt-8"><Bars data={ord.out} labels={ord.labels} /></div></Panel>
        <Panel title="Comment ils nous ont connus"><Split rows={count(d.profiles, (p) => (p.heard_from ? HEARD[p.heard_from] ?? p.heard_from : null))} /></Panel>
        <Panel title="Ce qu'ils veulent faire"><Split rows={goals} /></Panel>
        <Panel title="Types de comptes"><Split rows={count(d.profiles, (p) => ACCOUNT[p.account_type] ?? p.account_type)} /></Panel>
        <Panel title="Chiffre d'affaires envisagé (vendeurs)"><Split rows={count(d.profiles, (p) => (p.revenue_estimate ? REVENUE[p.revenue_estimate] : null))} /></Panel>
        <Panel title="Offres par catégorie"><Split rows={count(d.products.filter((p) => p.active), (p) => catLabel(p.category ?? "autre"))} /></Panel>
      </div>
    </>
  );
}

/* ───────────── Utilisateurs ───────────── */
type AU = { id: string; email: string; created_at: string; last_sign_in_at: string | null; banned: boolean; provider: string; profile: P | null; shop: { name: string; slug: string; published: boolean } | null };
const ROLE: Record<string, string> = { membre: "Membre", moderateur: "Modérateur", gestionnaire_pro: "Gestionnaire pro", gestionnaire_communaute: "Gestionnaire communauté", super_admin: "Super administrateur" };

function useMembers() {
  return useQuery(() => api<{ me: string; users: AU[] }>("admin-users", { action: "list" }), []);
}

export function RUsers({ staffOnly }: { staffOnly?: boolean }) {
  const [data, reload, loading] = useMembers();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [open, setOpen] = useState<AU | null>(null);
  const [busy, setBusy] = useState(false);
  const list = useMemo(() => (data?.users ?? []).filter((u) => (!staffOnly || (u.profile?.role ?? "membre") !== "membre") && (!type || u.profile?.account_type === type || (type === "vendeur" && !!u.shop) || (type === "suspendu" && u.banned)) && (!q || `${u.email} ${u.profile?.public_name} ${u.profile?.city}`.toLowerCase().includes(q.toLowerCase()))), [data, q, type, staffOnly]);
  const act = async (action: string, extra: Record<string, string> = {}) => {
    if (!open) return;
    if (action === "ban" && !confirm(`Suspendre ${open.profile?.public_name || open.email} ? Il ne pourra plus se connecter et sa boutique sera masquée.`)) return;
    setBusy(true);
    try { await api("admin-users", { action, id: open.id, ...extra }); toast("C'est fait"); setOpen(null); reload(); }
    catch (e) { toast((e as Error).message, "error"); }
    setBusy(false);
  };
  return (
    <>
      <Head title={staffOnly ? "Rôles et accès" : "Utilisateurs"} sub={staffOnly ? "Qui peut faire quoi dans le back-office. Seul un super administrateur change les rôles." : `${n(data?.users?.length ?? 0)} comptes · e-mails, profils, boutiques, suspension`} />
      {staffOnly && (
        <div className="mb-5 grid gap-3 md:grid-cols-2 grid-cols-1 text-[13px]">
          {[["Super administrateur", "Tout, y compris les rôles, les virements et les réglages."], ["Modérateur", "Signalements, avis, Solidarité, offres."], ["Gestionnaire pro", "Boutiques, justificatifs, virements."], ["Gestionnaire communauté", "Pop-ups, Solidarité, Tremplin."]].map(([a, b]) => <div key={a} className="border border-ligne bg-white p-4"><div className="font-semibold">{a}</div><div className="mt-1 text-nuit-400">{b}</div></div>)}
          <p className="md:col-span-2 text-nuit-400">Pour donner un rôle : ouvrez « Utilisateurs », cliquez sur la personne, choisissez son rôle.</p>
        </div>
      )}
      <div className="mb-4 flex flex-wrap gap-2">
        <label className="flex min-w-[240px] flex-1 items-center gap-2 border border-ligne bg-white px-3"><Search className="h-4 w-4 text-nuit-300" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, e-mail, ville" className="h-10 w-full text-[14px] outline-none" /></label>
        {!staffOnly && <select value={type} onChange={(e) => setType(e.target.value)} className="border border-ligne bg-white px-3 text-[13px]"><option value="">Tous</option>{Object.entries(ACCOUNT).map(([k, l]) => <option key={k} value={k}>{l}</option>)}<option value="vendeur">Avec boutique</option><option value="suspendu">Suspendus</option></select>}
      </div>
      {loading && !data ? <Spin /> : (
        <div className="overflow-x-auto border border-ligne bg-white">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-ligne bg-nuit-50/60 text-[12px] text-nuit-400"><tr><th className="px-4 py-2.5 font-medium">Membre</th><th className="px-4 font-medium">Ville</th><th className="px-4 font-medium">Type</th><th className="px-4 font-medium">Rôle</th><th className="px-4 font-medium">Boutique</th><th className="px-4 font-medium">Inscrit</th><th className="px-4 font-medium">Statut</th></tr></thead>
            <tbody>{list.map((u) => (
              <tr key={u.id} onClick={() => setOpen(u)} className="cursor-pointer border-b border-ligne last:border-0 hover:bg-nuit-50/50">
                <td className="px-4 py-2.5"><div className="font-medium">{u.profile?.public_name || "—"}</div><div className="text-[12px] text-nuit-400">{u.email}</div></td>
                <td className="px-4">{u.profile?.city || "—"}</td><td className="px-4">{ACCOUNT[u.profile?.account_type ?? ""] ?? "—"}</td>
                <td className="px-4">{ROLE[u.profile?.role ?? "membre"]}</td><td className="px-4">{u.shop ? u.shop.name : "—"}</td><td className="px-4 text-nuit-400">{day(u.created_at)}</td>
                <td className="px-4">{u.banned ? <span className="tag bg-bordeaux-50 text-bordeaux">Suspendu</span> : <span className="tag bg-ciel-50 text-ciel-700">Actif</span>}</td>
              </tr>
            ))}</tbody>
          </table>
          {!list.length && <p className="p-6 text-[13px] text-nuit-400">Aucun compte ne correspond.</p>}
        </div>
      )}
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.profile?.public_name || open?.email || ""}>
        {open && (
          <div className="grid gap-5 text-[14px]">
            <div className="grid gap-2">{[["E-mail", open.email], ["Connexion", open.provider === "google" ? "Google" : "E-mail et mot de passe"], ["Ville", open.profile?.city || "—"], ["Type de compte", ACCOUNT[open.profile?.account_type ?? ""] ?? "—"], ["Objectifs", (open.profile?.goals ?? []).map((g) => GOALS[g] ?? g).join(", ") || "—"], ["Activité", open.profile?.activity || "—"], ["CA envisagé", REVENUE[open.profile?.revenue_estimate ?? ""] ?? "—"], ["Connu par", HEARD[open.profile?.heard_from ?? ""] ?? "—"], ["Inscrit le", day(open.created_at)], ["Dernière connexion", day(open.last_sign_in_at)]].map(([a, b]) => <div key={a} className="flex justify-between gap-4 border-b border-ligne pb-2"><span className="text-nuit-400">{a}</span><span className="text-right">{b}</span></div>)}</div>
            {open.shop && <Link to={`/s/${open.shop.slug}`} target="_blank" className="btn-ghost btn-sm justify-self-start"><ExternalLink className="h-4 w-4" />Voir sa boutique « {open.shop.name} »</Link>}
            <div><label className="label">Rôle</label><select disabled={busy || data?.me !== "super_admin"} value={open.profile?.role ?? "membre"} onChange={(e) => act("role", { role: e.target.value })} className="input disabled:opacity-60">{Object.entries(ROLE).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>{data?.me !== "super_admin" && <p className="mt-1 text-[12px] text-nuit-400">Seul un super administrateur change les rôles.</p>}</div>
            {open.banned ? <button disabled={busy} onClick={() => act("unban")} className="btn-primary justify-self-start"><RotateCcw className="h-4 w-4" />Réactiver le compte</button> : <button disabled={busy} onClick={() => act("ban")} className="btn-ghost justify-self-start !text-bordeaux"><Ban className="h-4 w-4" />Suspendre le compte</button>}
          </div>
        )}
      </Drawer>
    </>
  );
}

/* ───────────── Offres (annonces) ───────────── */
export function RListings() {
  const [d, reload, loading] = usePilot();
  const [q, setQ] = useState("");
  const [f, setF] = useState("");
  if (loading && !d) return <Spin />;
  if (!d) return null;
  const shop = new Map(d.shops.map((s) => [s.id, s]));
  const list = d.products.filter((p) => (!f || (f === "masque" ? !p.active : p.kind === f)) && (!q || `${p.title} ${shop.get(p.shop_id)?.name}`.toLowerCase().includes(q.toLowerCase())));
  const toggle = async (id: string, active: boolean) => {
    const { error } = await supabase!.from("products").update({ active }).eq("id", id);
    if (error) toast(error.message, "error"); else { toast(active ? "Offre de nouveau visible" : "Offre masquée"); reload(); }
  };
  return (
    <>
      <Head title="Offres en ligne" sub={`${n(d.products.length)} produits et prestations publiés par les vendeurs. Masquez une offre qui ne respecte pas les règles.`} />
      <div className="mb-4 flex flex-wrap gap-2">
        <label className="flex min-w-[240px] flex-1 items-center gap-2 border border-ligne bg-white px-3"><Search className="h-4 w-4 text-nuit-300" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Titre ou boutique" className="h-10 w-full text-[14px] outline-none" /></label>
        <select value={f} onChange={(e) => setF(e.target.value)} className="border border-ligne bg-white px-3 text-[13px]"><option value="">Toutes</option><option value="produit">Produits</option><option value="prestation">Prestations</option><option value="masque">Masquées</option></select>
      </div>
      <div className="grid gap-2">{list.map((p) => (
        <div key={p.id} className={`flex items-center gap-3 border border-ligne bg-white p-3 ${p.active ? "" : "opacity-60"}`}>
          <div className="h-12 w-12 shrink-0 overflow-hidden bg-nuit-50">{p.photos?.[0] && <img src={p.photos[0]} alt="" className="img-cover" />}</div>
          <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-medium">{p.title}</div><div className="truncate text-[12px] text-nuit-400">{shop.get(p.shop_id)?.name} · {p.kind === "prestation" ? "Prestation" : "Produit"} · {catLabel(p.category ?? "autre")} · {day(p.created_at)}</div></div>
          <span className="text-[14px] font-semibold">{eur(p.price_cents)}</span>
          <Link to={`/produits/${p.id}`} target="_blank" className="btn-ghost btn-sm" aria-label="Voir"><ExternalLink className="h-4 w-4" /></Link>
          <button onClick={() => toggle(p.id, !p.active)} className="btn-ghost btn-sm">{p.active ? <><EyeOff className="h-4 w-4" />Masquer</> : <><Eye className="h-4 w-4" />Réafficher</>}</button>
        </div>
      ))}{!list.length && <p className="text-[13px] text-nuit-400">Aucune offre.</p>}</div>
    </>
  );
}

/* ───────────── Catégories ───────────── */
export function RCategories() {
  const [d, , loading] = usePilot();
  if (loading && !d) return <Spin />;
  const c = new Map(count((d?.products ?? []).filter((p) => p.active), (p) => p.category ?? "autre"));
  return (
    <>
      <Head title="Catégories" sub="Les catégories de la Marketplace et le nombre d'offres réelles dans chacune." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 grid-cols-1">{CATS.map(([k, l]) => <Link key={k} to={`/marketplace?cat=${k}`} target="_blank" className="flex items-center justify-between border border-ligne bg-white p-4 hover:border-nuit-300"><span className="text-[14px] font-medium">{l}</span><span className="tag bg-nuit-50 text-nuit">{c.get(k) ?? 0}</span></Link>)}</div>
    </>
  );
}

/* ───────────── Pays et villes ───────────── */
export function RZones() {
  const [d, , loading] = usePilot();
  if (loading && !d) return <Spin />;
  if (!d) return null;
  const members = new Map(count(d.profiles, (p) => p.city?.trim()));
  const shops = new Map(count(d.shops, (s) => s.city?.trim()));
  const cities = [...new Set([...members.keys(), ...shops.keys()])].sort((a, b) => (members.get(b) ?? 0) - (members.get(a) ?? 0));
  return (
    <>
      <Head title="Pays et villes" sub="Où sont vos membres et vos vendeurs : utile pour choisir les villes à animer." />
      <div className="overflow-x-auto border border-ligne bg-white"><table className="w-full text-left text-[13px]"><thead className="border-b border-ligne bg-nuit-50/60 text-[12px] text-nuit-400"><tr><th className="px-4 py-2.5 font-medium">Ville</th><th className="px-4 font-medium">Membres</th><th className="px-4 font-medium">Boutiques</th></tr></thead>
        <tbody>{cities.map((c) => <tr key={c} className="border-b border-ligne last:border-0"><td className="px-4 py-2.5 font-medium">{c}</td><td className="px-4">{members.get(c) ?? 0}</td><td className="px-4">{shops.get(c) ?? 0}</td></tr>)}</tbody></table>
        {!cities.length && <p className="p-6 text-[13px] text-nuit-400">Pas encore de villes renseignées.</p>}</div>
    </>
  );
}

/* ───────────── Activités suspectes ───────────── */
export function RSuspicious() {
  const [d, , loading] = usePilot();
  if (loading && !d) return <Spin />;
  if (!d) return null;
  const byTarget = count(d.reports.filter((r) => r.status === "ouvert"), (r) => `${r.target_type}:${r.target_id}`).filter(([, v]) => v >= 2);
  const shop = new Map(d.shops.map((s) => [s.id, s]));
  const failed = d.payouts.filter((p) => p.status === "erreur");
  const suspended = d.shops.filter((s) => s.status === "suspendue");
  const items: [string, ReactNode, string][] = [
    ...byTarget.map(([k, v]) => { const [t, id] = k.split(":"); return [`${v} signalements sur ${t === "boutique" ? `la boutique « ${shop.get(id)?.name ?? "?"} »` : `un(e) ${t}`}`, "Plusieurs membres ont signalé le même contenu.", "/admin/signalements"] as [string, ReactNode, string]; }),
    ...failed.map((p) => [`Virement en erreur : ${eur(p.amount_cents)}`, p.note ?? "", "/admin/boutiques"] as [string, ReactNode, string]),
    ...suspended.map((s) => [`Boutique suspendue : ${s.name}`, "Vérifiez si elle peut être réactivée.", "/admin/professionnels"] as [string, ReactNode, string]),
  ];
  return (
    <>
      <Head title="Activités suspectes" sub="Repéré automatiquement : contenus signalés plusieurs fois, virements en échec, boutiques suspendues. Les numéros et liens WhatsApp sont déjà bloqués partout." />
      <div className="grid gap-2">{items.map(([a, b, to], i) => <Link key={i} to={to} className="block border border-ligne bg-white p-4 hover:border-nuit-300"><div className="text-[14px] font-medium">{a}</div><div className="mt-0.5 text-[13px] text-nuit-400">{b}</div></Link>)}</div>
      {!items.length && <div className="border border-ligne bg-white p-6 text-[14px] text-nuit-500"><Check className="mb-2 h-5 w-5 text-ciel" />Rien de suspect pour l'instant.</div>}
    </>
  );
}

/* ───────────── Journal ───────────── */
export function RJournal() {
  const [d, , loading] = usePilot();
  const [log] = useQuery(async () => (supabase ? ((await supabase.from("admin_log").select("*").order("created_at", { ascending: false }).limit(200)).data ?? []) as { id: number; action: string; payload: unknown; created_at: string }[] : []), []);
  if (loading && !d) return <Spin />;
  if (!d) return null;
  const rows: [string, string, string][] = [
    ...(log ?? []).map((l) => [l.created_at, l.action, ""] as [string, string, string]),
    ...d.payouts.filter((p) => p.decided_at).map((p) => [p.decided_at!, p.status === "payee" ? "Virement validé" : "Virement refusé", eur(p.amount_cents)] as [string, string, string]),
    ...d.reports.filter((r) => r.status !== "ouvert").map((r) => [r.created_at, r.status === "traite" ? "Signalement traité" : "Signalement classé", r.target_type] as [string, string, string]),
    ...d.shops.map((s) => [s.created_at, "Boutique créée", s.name] as [string, string, string]),
  ].sort((a, b) => +new Date(b[0]) - +new Date(a[0])).slice(0, 200);
  return (
    <>
      <Head title="Journal" sub="Les dernières décisions de l'équipe et les grands événements de la plateforme." />
      <div className="border border-ligne bg-white">{rows.map(([at, a, b], i) => <div key={i} className="flex items-center gap-4 border-b border-ligne px-5 py-2.5 text-[13px] last:border-0"><Clock className="h-4 w-4 shrink-0 text-nuit-300" /><span className="flex-1">{a}{b && <span className="text-nuit-400"> · {b}</span>}</span><span className="text-nuit-300">{new Date(at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div>)}{!rows.length && <p className="p-6 text-[13px] text-nuit-400">Rien pour l'instant.</p>}</div>
    </>
  );
}

/* ───────────── Rubriques à venir ───────────── */
export function Soon({ title, what }: { title: string; what: string }) {
  return (
    <>
      <Head title={title} />
      <div className="border border-ligne bg-white p-8 text-center">
        <Sparkles className="mx-auto h-8 w-8 text-or" />
        <div className="mt-3 text-[18px] font-semibold">Bientôt</div>
        <p className="mx-auto mt-2 max-w-lg text-[14px] text-nuit-500">{what}</p>
        <p className="mx-auto mt-2 max-w-lg text-[13px] text-nuit-400">Cette rubrique ouvrira en même temps que sa partie publique, qui affiche aussi « Bientôt » sur le site.</p>
      </div>
    </>
  );
}
