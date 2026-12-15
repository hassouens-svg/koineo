import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Download, ExternalLink, Loader2, RefreshCw, Save, ShieldCheck, Store, X } from "lucide-react";
import { toast } from "../../lib/demo";
import { supabase } from "../../lib/supabase";
import { ORDER_STATUS, PART_STATUS, api, eur, useQuery, type Order, type Shop } from "../../lib/shop";

type StripeState = { supabase: boolean; supabase_error?: string | null; stripe: boolean; mode: string | null; connect: boolean; webhooks: number };
type AdminOrder = Order & { order_shops: (Order["order_shops"] extends (infer U)[] | undefined ? U : never)[] };

const Box = ({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) => (
  <section className="border border-ligne bg-white"><div className="flex items-center justify-between border-b border-ligne px-5 py-3.5"><h2 className="text-[14px] font-semibold">{title}</h2>{action}</div>{children}</section>
);
const Dot = ({ ok }: { ok: boolean }) => <span className={`grid h-5 w-5 place-items-center rounded-full ${ok ? "bg-ciel-50 text-ciel-700" : "bg-bordeaux-50 text-bordeaux"}`}>{ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}</span>;

export default function ShopsAdmin() {
  const [tab, setTab] = useState<"config" | "boutiques" | "commandes">("config");
  return (
    <>
      <div className="mb-6"><h1 className="title text-[24px]">Boutiques et paiements</h1><p className="mt-0.5 text-[13px] text-nuit-400">Stripe Connect : les acheteurs paient KOINÉO, chaque vendeur reçoit sa part automatiquement.</p></div>
      <div className="mb-5 flex gap-2">{([["config", "Configuration"], ["boutiques", "Boutiques"], ["commandes", "Commandes"]] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`chip ${tab === k ? "chip-on" : "chip-off"}`}>{l}</button>)}</div>
      {!supabase ? <p className="text-[14px] text-nuit-400">Disponible avec la base de données en ligne.</p> : tab === "config" ? <Config /> : tab === "boutiques" ? <ShopList /> : <Orders />}
    </>
  );
}

function Config() {
  const [st, setSt] = useState<StripeState | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [fee, setFee] = useState("0");
  const [enabled, setEnabled] = useState(true);
  const load = async (action = "status") => {
    setBusy(action); setErr("");
    try { setSt(await api<StripeState>("stripe-admin", { action })); if (action === "setup") toast("Réception des paiements configurée"); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  };
  useEffect(() => {
    void load();
    supabase!.from("marketplace_settings").select("*").eq("id", 1).single().then(({ data }) => { if (data) { setFee(String(data.fee_percent).replace(".", ",")); setEnabled(data.enabled); } });
  }, []);
  const saveSettings = async () => {
    const v = parseFloat(fee.replace(",", "."));
    if (!(v >= 0 && v <= 50)) { toast("Commission entre 0 et 50 %", "error"); return; }
    const { error } = await supabase!.from("marketplace_settings").update({ fee_percent: v, enabled, updated_at: new Date().toISOString() }).eq("id", 1);
    toast(error ? "Enregistrement impossible" : "Réglages enregistrés", error ? "error" : "ok");
  };
  const rows: [string, boolean, string][] = st ? [
    ["Serveur relié à la base de données", st.supabase, st.supabase_error || "Clé SUPABASE_SERVICE_ROLE_KEY valide"],
    ["Clé secrète Stripe", st.stripe, st.mode ? `Mode ${st.mode}` : "Variable STRIPE_SECRET_KEY sur Vercel"],
    ["Stripe Connect activé", st.connect, "Stripe → Connect → Commencer, type « Plateforme / marketplace »"],
    ["Réception des paiements (webhooks)", st.webhooks >= 2, `${st.webhooks} / 2 configurés`],
  ] : [];
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Box title="État de Stripe" action={<button onClick={() => load()} className="btn-ghost btn-sm" disabled={!!busy}>{busy === "status" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}Vérifier</button>}>
        <div className="p-5">
          {err && <p className="mb-3 bg-bordeaux-50 px-3 py-2 text-[13px] text-bordeaux">{err}</p>}
          {!st && !err && <Loader2 className="h-5 w-5 animate-spin text-nuit-300" />}
          {rows.map(([l, ok, d]) => <div key={l} className="flex items-center gap-3 border-b border-ligne py-3 last:border-0"><Dot ok={ok} /><div className="flex-1"><div className="text-[13px] font-medium">{l}</div><div className="text-[12px] text-nuit-400">{d}</div></div><button onClick={() => load()} disabled={!!busy} title="Revérifier" aria-label={`Revérifier : ${l}`} className="grid h-8 w-8 shrink-0 place-items-center border border-ligne text-nuit-400 hover:border-nuit hover:text-nuit disabled:opacity-50">{busy === "status" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}</button></div>)}
          {st?.stripe && st.connect && st.webhooks < 2 && <button onClick={() => load("setup")} disabled={!!busy} className="btn-primary btn-sm mt-4">{busy === "setup" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}Configurer la réception des paiements</button>}
          {st?.stripe && st.connect && st.webhooks >= 2 && <p className="mt-4 bg-ciel-50 px-3 py-2 text-[13px] text-ciel-700">Tout est prêt : les vendeurs peuvent activer leurs paiements.</p>}
        </div>
      </Box>
      <Box title="Réglages des ventes" action={<button onClick={saveSettings} className="btn-primary btn-sm"><Save className="h-4 w-4" />Enregistrer</button>}>
        <div className="grid gap-4 p-5">
          <label className="flex items-center justify-between text-[13px] font-medium">Achats ouverts<input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="h-4 w-4" /></label>
          <div><label className="label">Commission KOINÉO sur chaque vente (%)</label><input value={fee} onChange={(e) => setFee(e.target.value)} inputMode="decimal" className="input" /><p className="mt-1.5 text-[12px] text-nuit-400">Retenue sur la part du vendeur. Les frais Stripe (environ 1,5 % + 0,25 € par carte européenne) sont prélevés sur le compte KOINÉO : une commission d'au moins 3 % les couvre.</p></div>
        </div>
      </Box>
    </div>
  );
}

function ShopList() {
  const [list, reload, loading] = useQuery(async () => {
    const { data } = await supabase!.from("shops").select("*, products(count), profiles!shops_owner_id_fkey(public_name)").order("created_at", { ascending: false });
    return (data ?? []) as (Shop & { products: { count: number }[]; profiles: { public_name: string } | null })[];
  }, []);
  const toggle = async (s: Shop) => {
    const { error } = await supabase!.from("shops").update({ status: s.status === "active" ? "suspendue" : "active" }).eq("id", s.id);
    toast(error ? "Action impossible" : s.status === "active" ? "Boutique suspendue" : "Boutique réactivée", error ? "error" : "ok"); reload();
  };
  if (loading) return <Loader2 className="h-5 w-5 animate-spin text-nuit-300" />;
  if (!list?.length) return <p className="text-[14px] text-nuit-400">Aucune boutique pour l'instant.</p>;
  return (
    <div className="overflow-x-auto border border-ligne bg-white">
      <table className="w-full min-w-[760px] text-[13px]">
        <thead className="bg-nuit-50 text-left text-[12px] text-nuit-400"><tr><th className="px-4 py-2.5">Boutique</th><th>Vendeur</th><th>Produits</th><th>Paiements</th><th>Statut</th><th /></tr></thead>
        <tbody>{list.map((s) => (
          <tr key={s.id} className="border-t border-ligne">
            <td className="px-4 py-3"><Link to={`/boutiques/${s.slug}`} target="_blank" className="flex items-center gap-2 font-medium"><Store className="h-4 w-4 text-nuit-300" />{s.name}<ExternalLink className="h-3 w-3 text-nuit-300" /></Link><div className="text-[12px] text-nuit-400">{s.city}</div></td>
            <td>{s.profiles?.public_name}</td>
            <td>{s.products?.[0]?.count ?? 0}</td>
            <td>{s.charges_enabled && s.payouts_enabled ? <span className="tag bg-ciel-50 text-ciel-700">Actifs</span> : s.stripe_account_id ? <span className="tag bg-or-50 text-or-700">En vérification</span> : <span className="tag bg-nuit-50 text-nuit-400">Non activés</span>}</td>
            <td>{s.status === "active" ? "Active" : <span className="text-bordeaux">Suspendue</span>}</td>
            <td className="pr-4 text-right"><button onClick={() => toggle(s)} className="btn-ghost btn-sm">{s.status === "active" ? "Suspendre" : "Réactiver"}</button></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function Orders() {
  const [list, reload, loading] = useQuery(async () => {
    const { data } = await supabase!.from("orders").select("*, order_shops(*, shops(name,slug))").order("created_at", { ascending: false }).limit(300);
    return (data ?? []) as AdminOrder[];
  }, []);
  const [busy, setBusy] = useState("");
  const retry = async (id: string) => {
    setBusy(id);
    try { await api("stripe-admin", { action: "retry", order_shop_id: id }); toast("Virement envoyé"); reload(); } catch (e) { toast((e as Error).message, "error"); }
    setBusy("");
  };
  const csv = () => {
    const rows = [["N°", "Date", "Acheteur", "Statut", "Total", "Commission", "Boutique", "Part vendeur", "Virement"]];
    for (const o of list ?? []) for (const p of o.order_shops) rows.push([String(o.number), o.created_at.slice(0, 10), o.buyer_email ?? "", ORDER_STATUS[o.status], (o.total_cents / 100).toFixed(2), (p.fee_cents / 100).toFixed(2), p.shops?.name ?? "", (p.payout_cents / 100).toFixed(2), p.transfer_id ?? p.transfer_error ?? ""]);
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n")], { type: "text/csv" })); a.download = "koineo-commandes.csv"; a.click();
  };
  if (loading) return <Loader2 className="h-5 w-5 animate-spin text-nuit-300" />;
  const paid = (list ?? []).filter((o) => o.status === "payee");
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="grid grid-cols-3 divide-x divide-ligne border border-ligne bg-white text-center">{[[String(paid.length), "Payées"], [eur(paid.reduce((n, o) => n + o.total_cents, 0)), "Volume"], [eur(paid.reduce((n, o) => n + o.fee_cents, 0)), "Commissions"]].map(([v, l]) => <div key={l} className="px-5 py-2"><div className="text-[16px] font-semibold">{v}</div><div className="text-[11px] text-nuit-400">{l}</div></div>)}</div>
        <button onClick={csv} className="btn-ghost btn-sm ml-auto"><Download className="h-4 w-4" />Export CSV</button>
      </div>
      {!list?.length ? <p className="text-[14px] text-nuit-400">Aucune commande pour l'instant.</p> : (
        <div className="overflow-x-auto border border-ligne bg-white">
          <table className="w-full min-w-[820px] text-[13px]">
            <thead className="bg-nuit-50 text-left text-[12px] text-nuit-400"><tr><th className="px-4 py-2.5">N°</th><th>Date</th><th>Acheteur</th><th>Total</th><th>Boutique(s)</th><th>Statut</th></tr></thead>
            <tbody>{list.map((o) => (
              <tr key={o.id} className="border-t border-ligne align-top">
                <td className="px-4 py-3 font-medium">{o.number}</td>
                <td className="py-3">{new Date(o.created_at).toLocaleDateString("fr-FR")}</td>
                <td className="py-3">{o.buyer_email}</td>
                <td className="py-3">{eur(o.total_cents)}</td>
                <td className="py-3">{o.order_shops.map((p) => <div key={p.id} className="mb-1">{p.shops?.name} · {eur(p.payout_cents)} · {PART_STATUS[p.status]}{p.transfer_error && !p.transfer_id && <button onClick={() => retry(p.id)} disabled={busy === p.id} className="ml-2 text-bordeaux underline">{busy === p.id ? "…" : "Relancer le virement"}</button>}</div>)}</td>
                <td className="py-3 pr-4">{ORDER_STATUS[o.status]}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
