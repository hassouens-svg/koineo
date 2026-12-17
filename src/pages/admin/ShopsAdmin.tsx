import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Banknote, Check, Download, ExternalLink, FileText, Loader2, RefreshCw, Save, ShieldCheck, Store, X } from "lucide-react";
import { toast } from "../../lib/demo";
import { supabase } from "../../lib/supabase";
import { LEGAL, ORDER_STATUS, PAYOUT_STATUS, PART_STATUS, api, eur, toCents, useQuery, type Order, type PayoutRequest, type Shop } from "../../lib/shop";

type StripeState = { supabase: boolean; supabase_error?: string | null; stripe: boolean; mode: string | null; connect: boolean; webhooks: number };
type AdminOrder = Order & { order_shops: (Order["order_shops"] extends (infer U)[] | undefined ? U : never)[] };

const Box = ({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) => (
  <section className="border border-ligne bg-white"><div className="flex items-center justify-between border-b border-ligne px-5 py-3.5"><h2 className="text-[14px] font-semibold">{title}</h2>{action}</div>{children}</section>
);
const Dot = ({ ok }: { ok: boolean }) => <span className={`grid h-5 w-5 place-items-center rounded-full ${ok ? "bg-ciel-50 text-ciel-700" : "bg-bordeaux-50 text-bordeaux"}`}>{ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}</span>;

export default function ShopsAdmin({ initial = "virements" }: { initial?: "virements" | "verifs" | "config" | "boutiques" | "commandes" }) {
  const [tab, setTab] = useState<"virements" | "verifs" | "config" | "boutiques" | "commandes">(initial);
  return (
    <>
      <div className="mb-6"><h1 className="title text-[24px]">Boutiques et paiements</h1><p className="mt-0.5 text-[13px] text-nuit-400">Les acheteurs paient KOINÉO. Chaque vendeur demande son virement, vous le validez ici.</p></div>
      <div className="mb-5 flex flex-wrap gap-2">{([["virements", "Demandes de virement"], ["verifs", "Justificatifs"], ["config", "Configuration"], ["boutiques", "Boutiques"], ["commandes", "Commandes"]] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`chip ${tab === k ? "chip-on" : "chip-off"}`}>{l}</button>)}</div>
      {!supabase ? <p className="text-[14px] text-nuit-400">Disponible avec la base de données en ligne.</p> : tab === "virements" ? <Payouts /> : tab === "verifs" ? <Verifications /> : tab === "config" ? <Config /> : tab === "boutiques" ? <ShopList /> : <Orders />}
    </>
  );
}

function Config() {
  const [st, setSt] = useState<StripeState | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [fee, setFee] = useState("0");
  const [enabled, setEnabled] = useState(true);
  const [limit, setLimit] = useState("2000");
  const load = async (action = "status") => {
    setBusy(action); setErr("");
    try { setSt(await api<StripeState>("stripe-admin", { action })); if (action === "setup") toast("Réception des paiements configurée"); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  };
  useEffect(() => {
    void load();
    supabase!.from("marketplace_settings").select("*").eq("id", 1).single().then(({ data }) => { if (data) { setFee(String(data.fee_percent).replace(".", ",")); setEnabled(data.enabled); if (data.payout_limit_cents != null) setLimit(String(data.payout_limit_cents / 100)); if (data.payout_fee_cents != null) { setPFee(String(data.payout_fee_cents / 100).replace(".", ",")); setPass(!!data.pass_stripe_fees); setHasFees(true); } if (data.stripe_pct != null) { setSp(String(data.stripe_pct).replace(".", ",")); setSf(String(data.stripe_fixed_cents / 100).replace(".", ",")); setHasClient(true); } } });
  }, []);
  const [pfee, setPFee] = useState("1");
  const [pass, setPass] = useState(true);
  const [hasFees, setHasFees] = useState(false);
  const [sp, setSp] = useState("1,5");
  const [sf, setSf] = useState("0,25");
  const [hasClient, setHasClient] = useState(false);
  const saveSettings = async () => {
    const v = parseFloat(fee.replace(",", "."));
    if (!(v >= 0 && v <= 50)) { toast("Commission entre 0 et 50 %", "error"); return; }
    const { error } = await supabase!.from("marketplace_settings").update({ fee_percent: v, enabled, payout_limit_cents: toCents(limit), ...(hasFees ? { pass_stripe_fees: pass, payout_fee_cents: pfee.trim() ? toCents(pfee) : 0 } : {}), ...(hasClient ? { stripe_pct: parseFloat(sp.replace(",", ".")) || 0, stripe_fixed_cents: toCents(sf) } : {}), updated_at: new Date().toISOString() }).eq("id", 1);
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
          <div><label className="label">Commission KOINÉO sur chaque vente (%)</label><input value={fee} onChange={(e) => setFee(e.target.value)} inputMode="decimal" className="input" /><p className="mt-1.5 text-[12px] text-nuit-400">Votre part. Si le vendeur a choisi « le client paie les frais » (par défaut), elle est ajoutée aux frais de service du client avec les frais Stripe ; sinon elle est retenue sur la part du vendeur.</p></div>
          {hasClient && <div className="grid grid-cols-2 gap-3"><div><label className="label">Frais Stripe (%)</label><input value={sp} onChange={(e) => setSp(e.target.value)} inputMode="decimal" className="input" /></div><div><label className="label">Frais Stripe fixes (€)</label><input value={sf} onChange={(e) => setSf(e.target.value)} inputMode="decimal" className="input" /></div><p className="col-span-2 -mt-1 text-[12px] text-nuit-400">Servent à calculer les frais de service du client. Tarif Stripe des cartes européennes : 1,5 % + 0,25 €.</p></div>}
          {hasFees ? <>
            <label className="flex items-start justify-between gap-3 text-[13px]"><span><span className="block font-medium">Frais Stripe payés par le vendeur</span><span className="block text-[12px] text-nuit-400">Les frais de carte réels de chaque paiement (environ 1,5 % + 0,25 €) sont déduits de la part du vendeur, au centime près. Votre commission reste entière.</span></span><input type="checkbox" checked={pass} onChange={(e) => setPass(e.target.checked)} className="mt-1 h-4 w-4 shrink-0" /></label>
            <div><label className="label">Frais par virement (€)</label><input value={pfee} onChange={(e) => setPFee(e.target.value)} inputMode="decimal" className="input" /><p className="mt-1.5 text-[12px] text-nuit-400">Retenus à chaque virement demandé par le vendeur. Couvre les frais Stripe Connect (compte vendeur actif et virement).</p></div>
          </> : <p className="bg-or-50 px-3 py-2 text-[12px] text-or-700">Pour faire payer les frais Stripe et de virement au vendeur, lancez le fichier 0012_frais.sql dans Supabase.</p>}
          <div><label className="label">Plafond de virements sans justificatif (€, par vendeur)</label><input value={limit} onChange={(e) => setLimit(e.target.value)} inputMode="decimal" className="input" /><p className="mt-1.5 text-[12px] text-nuit-400">Au-delà, le vendeur doit déposer un justificatif (SIRENE, Kbis, statuts) que vous validez dans « Justificatifs ». 2 000 € correspond au seuil de déclaration DAC7.</p></div>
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
  const [busy, setBusy] = useState("");
  const refund = async (o: AdminOrder, p: AdminOrder["order_shops"][number]) => {
    const amount = p.subtotal_cents + p.shipping_cents + ((p as unknown as { service_cents?: number }).service_cents ?? 0);
    const reason = prompt(`Rembourser ${eur(amount)} au client (commande n° ${o.number}, ${p.shops?.name}) ?\n\nMotif envoyé au client et au vendeur (facultatif) :`);
    if (reason === null) return;
    setBusy(p.id);
    try { await api("stripe-admin", { action: "refund", order_shop_id: p.id, reason }); toast("Remboursement envoyé, client et vendeur prévenus par e-mail"); reload(); }
    catch (e) { toast((e as Error).message, "error"); }
    setBusy("");
  };
  const [list, reload, loading] = useQuery(async () => {
    const { data } = await supabase!.from("orders").select("*, order_shops(*, shops(name,slug))").order("created_at", { ascending: false }).limit(300);
    return (data ?? []) as AdminOrder[];
  }, []);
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
                <td className="py-3">{o.order_shops.map((p) => <div key={p.id} className="mb-1.5 flex flex-wrap items-center gap-2">{p.shops?.name} · {eur(p.payout_cents)} · {p.status === "annulee" && o.status !== "annulee" ? "Remboursée" : PART_STATUS[p.status]}{p.transfer_id ? " · virée" : ""}{o.status === "payee" && p.status !== "annulee" && !p.transfer_id && <button onClick={() => refund(o, p)} disabled={busy === p.id} className="btn-ghost btn-sm !px-2 !py-1 text-bordeaux">{busy === p.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Rembourser"}</button>}</div>)}</td>
                <td className="py-3 pr-4">{ORDER_STATUS[o.status]}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─── Demandes de virement : vous validez, KOINÉO vire ─── */
function Payouts() {
  const [list, reload, loading] = useQuery(async () => {
    const { data, error } = await supabase!.from("payout_requests").select("*, shops(name,slug,verification,legal_status,charges_enabled)").order("created_at", { ascending: false }).limit(200);
    if (error) throw error;
    return (data ?? []) as PayoutRequest[];
  }, []);
  const [busy, setBusy] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const act = async (r: PayoutRequest, action: "approve" | "refuse") => {
    if (action === "approve" && !confirm(`Virer ${eur(r.amount_cents)} à ${r.shops?.name} ?`)) return;
    if (action === "refuse" && !notes[r.id]?.trim()) { toast("Écrivez au vendeur la raison du refus", "error"); return; }
    setBusy(r.id + action);
    try { await api("payout", { action, request_id: r.id, note: notes[r.id] }); toast(action === "approve" ? "Virement envoyé" : "Demande refusée, le vendeur voit votre message"); reload(); }
    catch (e) { toast((e as Error).message, "error"); reload(); }
    setBusy("");
  };
  if (loading) return <Loader2 className="h-5 w-5 animate-spin text-nuit-300" />;
  if (!list) return <SqlHint />;
  const todo = list.filter((r) => r.status === "demandee" || r.status === "erreur");
  const done = list.filter((r) => !todo.includes(r));
  return (
    <div className="grid gap-6">
      <Box title={`À traiter (${todo.length})`}>
        {!todo.length ? <p className="p-5 text-[14px] text-nuit-400">Aucune demande en attente.</p> : todo.map((r) => (
          <div key={r.id} className="grid gap-3 border-b border-ligne p-5 last:border-0">
            <div className="flex flex-wrap items-center gap-3">
              <Banknote className="h-5 w-5 text-nuit-300" />
              <div className="flex-1"><div className="text-[15px] font-semibold">{eur(r.amount_cents)} · <Link to={`/s/${r.shops?.slug}`} target="_blank" className="text-ciel-600">{r.shops?.name}</Link></div><div className="text-[12px] text-nuit-400">Demandé le {new Date(r.created_at).toLocaleString("fr-FR")} · {r.parts.length} commande(s) remise(s) · {LEGAL[r.shops?.legal_status ?? "particulier"]} · {r.shops?.verification === "validee" ? "justificatif validé" : "sans justificatif"}</div></div>
              {!r.shops?.charges_enabled && <span className="tag bg-bordeaux-50 text-bordeaux">RIB non enregistré</span>}
              {r.status === "erreur" && <span className="tag bg-bordeaux-50 text-bordeaux">{PAYOUT_STATUS.erreur}</span>}
            </div>
            {r.note && r.status === "erreur" && <p className="text-[12px] text-bordeaux">{r.note}</p>}
            <div className="flex flex-col gap-2 sm:flex-row">
              <input value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} className="input flex-1 !py-2 text-[13px]" placeholder="Message au vendeur (obligatoire pour un refus)" />
              <button onClick={() => act(r, "approve")} disabled={!!busy} className="btn-primary btn-sm">{busy === r.id + "approve" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Valider et virer</button>
              <button onClick={() => act(r, "refuse")} disabled={!!busy} className="btn-ghost btn-sm">Refuser</button>
            </div>
          </div>
        ))}
      </Box>
      {!!done.length && (
        <Box title="Historique">
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-[13px]"><tbody>{done.map((r) => <tr key={r.id} className="border-t border-ligne first:border-0"><td className="px-5 py-2.5">{new Date(r.created_at).toLocaleDateString("fr-FR")}</td><td>{r.shops?.name}</td><td>{eur(r.amount_cents)}</td><td>{PAYOUT_STATUS[r.status]}</td><td className="pr-5 text-nuit-400">{r.note}</td></tr>)}</tbody></table></div>
        </Box>
      )}
    </div>
  );
}

/* ─── Justificatifs des vendeurs ─── */
function Verifications() {
  const [list, reload, loading] = useQuery(async () => {
    const { data, error } = await supabase!.from("shops").select("*").neq("verification", "aucune").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Shop[];
  }, []);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const open = async (path: string) => {
    const { data, error } = await supabase!.storage.from("justificatifs").createSignedUrl(path, 300);
    if (error || !data) { toast("Document introuvable", "error"); return; }
    window.open(data.signedUrl, "_blank");
  };
  const decide = async (s: Shop, ok: boolean) => {
    if (!ok && !notes[s.id]?.trim()) { toast("Écrivez au vendeur ce qui manque", "error"); return; }
    const { error } = await supabase!.from("shops").update({ verification: ok ? "validee" : "refusee", verification_note: notes[s.id]?.trim() || (ok ? "Justificatif validé. Votre plafond est levé." : null) }).eq("id", s.id);
    toast(error ? "Action impossible : " + error.message : ok ? "Vendeur vérifié" : "Refus envoyé au vendeur", error ? "error" : "ok");
    reload();
  };
  if (loading) return <Loader2 className="h-5 w-5 animate-spin text-nuit-300" />;
  if (!list) return <SqlHint />;
  const todo = list.filter((s) => s.verification === "en_attente");
  return (
    <div className="grid gap-6">
      <Box title={`À vérifier (${todo.length})`}>
        {!todo.length ? <p className="p-5 text-[14px] text-nuit-400">Aucun justificatif en attente.</p> : todo.map((s) => (
          <div key={s.id} className="grid gap-3 border-b border-ligne p-5 last:border-0">
            <div><div className="text-[15px] font-semibold"><Link to={`/s/${s.slug}`} target="_blank" className="text-ciel-600">{s.name}</Link></div><div className="text-[12px] text-nuit-400">{LEGAL[s.legal_status]}{s.siret ? ` · SIRET ${s.siret}` : ""}{s.siret && <> · <a href={`https://annuaire-entreprises.data.gouv.fr/etablissement/${s.siret}`} target="_blank" rel="noreferrer" className="text-ciel-600">vérifier sur l'annuaire des entreprises</a></>}</div></div>
            <div className="flex flex-wrap gap-2">{s.documents?.map((d) => <button key={d.path} onClick={() => open(d.path)} className="btn-ghost btn-sm"><FileText className="h-4 w-4" />{d.name}</button>)}</div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input value={notes[s.id] ?? ""} onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })} className="input flex-1 !py-2 text-[13px]" placeholder="Message au vendeur (obligatoire pour un refus)" />
              <button onClick={() => decide(s, true)} className="btn-primary btn-sm"><BadgeCheck className="h-4 w-4" />Valider</button>
              <button onClick={() => decide(s, false)} className="btn-ghost btn-sm">Refuser</button>
            </div>
          </div>
        ))}
      </Box>
      {list.length > todo.length && <Box title="Déjà traités"><div className="divide-y divide-ligne">{list.filter((s) => !todo.includes(s)).map((s) => <div key={s.id} className="flex items-center justify-between px-5 py-2.5 text-[13px]"><span>{s.name} · {LEGAL[s.legal_status]}</span><span className={s.verification === "validee" ? "text-ciel-700" : "text-bordeaux"}>{s.verification === "validee" ? "Validé" : "Refusé"}</span></div>)}</div></Box>}
    </div>
  );
}

const SqlHint = () => <p className="bg-or-50 px-4 py-3 text-[13px] text-or-700">Cette partie a besoin de la mise à jour de la base (fichier 0009_vendeurs.sql à lancer dans Supabase → SQL Editor).</p>;
