import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, Ban, Check, ChevronLeft, ChevronRight, Download, Eye, FileText, KeyRound, Mail, MoreHorizontal, Plus, RotateCcw, Save, Search, Star, Trash2, UserCog, X } from "lucide-react";
import { Avatar, Drawer, Toggle, ease } from "../../components/ui";
import { CATEGORIES } from "../../data/mock";
import { PROJECTS } from "../../data/tremplin";
import { useExamples } from "../../lib/site";
import { fromRow } from "../../lib/tremplin";
import { toast } from "../../lib/demo";
import { supabase } from "../../lib/supabase";
import { useSession } from "../../lib/session";
import { ALERTS, AUDIT, COMPANIES, KPIS, LISTINGS_ADMIN, ORGS, PERMS, POSTS_ADMIN, PROS_ADMIN, REPORTS, ROLES, TRANSACTIONS, USERS, VERIFS, type AUser } from "../../data/admin";

/* ───────────── Briques ───────────── */
function Head({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}><h1 className="title text-[24px]">{title}</h1>{sub && <p className="mt-0.5 text-[13px] text-nuit-400">{sub}</p>}</motion.div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
const Panel = ({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`border border-ligne bg-white ${className}`}>
    {title && <div className="flex items-center justify-between border-b border-ligne px-5 py-3.5"><h2 className="text-[14px] font-semibold">{title}</h2>{action}</div>}
    {children}
  </section>
);
export function Badge({ s }: { s: string }) {
  const c = /actif|en ligne|payée|vérifi|publiée|résolu|accept|mise en avant|opérationnel/i.test(s) ? "bg-ciel-50 text-ciel-700"
    : /attente|cours|séquestre|à modérer|à traiter|analyse|moyenne|nouvelle|inactif/i.test(s) ? "bg-or-50 text-or-700"
    : /suspendu|refus|litige|critique|haute|masquée|rembours/i.test(s) ? "bg-bordeaux-50 text-bordeaux" : "bg-nuit-50 text-nuit-500";
  return <span className={`tag whitespace-nowrap ${c}`}>{s}</span>;
}
function Stat({ l, v, d, i = 0 }: { l: string; v: string; d?: string; i?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03, duration: 0.4 }} className="bg-white p-4">
      <div className="text-[12px] text-nuit-400">{l}</div><div className="mt-1 text-[22px] font-semibold tracking-tight">{v}</div>{d && <div className={`text-[11px] font-medium ${d.startsWith("-") ? "text-bordeaux" : "text-ciel-600"}`}>{d} ce mois</div>}
    </motion.div>
  );
}
const Stats = ({ items, cols = "lg:grid-cols-4" }: { items: readonly (readonly [string, string, string?])[]; cols?: string }) => (
  <div className={`mb-6 grid grid-cols-2 gap-px overflow-hidden border border-ligne bg-ligne ${cols}`}>{items.map(([l, v, d], i) => <Stat key={l} l={l} v={v} d={d} i={i} />)}</div>
);
function Bars({ data, h = 160, hi = -1 }: { data: number[]; h?: number; hi?: number }) {
  const max = Math.max(...data);
  return <div className="flex items-end gap-1.5" style={{ height: h }}>{data.map((b, i) => <motion.div key={i} title={String(b)} initial={{ height: 0 }} animate={{ height: `${(b / max) * 100}%` }} transition={{ delay: i * 0.03, duration: 0.6, ease }} className={`flex-1 transition-colors ${i === (hi < 0 ? data.length - 1 : hi) ? "bg-bordeaux" : "bg-ciel-200 hover:bg-ciel"}`} />)}</div>;
}
const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

type Col<T> = { k: string; l: string; r?: (row: T) => ReactNode; w?: string };
function DataTable<T extends { id: string }>({ rows, cols, search, filters = [], onOpen, bulk = [], actions }: {
  rows: T[]; cols: Col<T>[]; search: (r: T) => string; filters?: { k: keyof T; l: string }[]; onOpen?: (r: T) => void; bulk?: string[]; actions?: (r: T) => ReactNode;
}) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);
  const per = 10;
  const list = useMemo(() => rows.filter((r) => (!q || search(r).toLowerCase().includes(q.toLowerCase())) && Object.entries(f).every(([k, v]) => !v || String(r[k as keyof T]) === v)), [rows, q, f, search]);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const view = list.slice(page * per, page * per + per);
  const all = view.length > 0 && view.every((r) => sel.has(r.id));
  return (
    <div className="border border-ligne bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-ligne p-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 border border-ligne px-3"><Search className="h-4 w-4 text-nuit-300" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Rechercher…" className="w-full py-2 text-[13px] outline-none" /></div>
        {filters.map(({ k, l }) => (
          <select key={String(k)} value={f[k as string] ?? ""} onChange={(e) => { setF({ ...f, [k as string]: e.target.value }); setPage(0); }} className="border border-ligne bg-white px-3 py-2 text-[13px] outline-none">
            <option value="">{l} : tous</option>{[...new Set(rows.map((r) => String(r[k])))].map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        <button className="btn-ghost btn-sm ml-auto"><Download className="h-4 w-4" />Exporter CSV</button>
      </div>
      <AnimatePresence>
        {sel.size > 0 && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-b border-ligne bg-nuit text-white">
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-[13px]"><b>{sel.size} sélectionné(s)</b>{bulk.map((b) => <button key={b} className="border border-white/25 px-3 py-1 hover:bg-white/10">{b}</button>)}<button onClick={() => setSel(new Set())} className="ml-auto text-white/60 hover:text-white">Annuler</button></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead><tr className="border-b border-ligne bg-nuit-50/60 text-[11px] uppercase tracking-[.08em] text-nuit-400">
            <th className="w-10 px-4 py-2.5"><input type="checkbox" checked={all} onChange={() => setSel((s) => { const n = new Set(s); view.forEach((r) => (all ? n.delete(r.id) : n.add(r.id))); return n; })} className="accent-[#182B45]" /></th>
            {cols.map((c) => <th key={c.k} className={`px-3 py-2.5 font-medium ${c.w ?? ""}`}>{c.l}</th>)}<th className="w-24 px-3" />
          </tr></thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.id} className={`group border-b border-ligne transition-colors last:border-0 ${sel.has(r.id) ? "bg-ciel-50/60" : "hover:bg-nuit-50/50"}`}>
                <td className="px-4 py-3"><input type="checkbox" checked={sel.has(r.id)} onChange={() => setSel((s) => { const n = new Set(s); n.has(r.id) ? n.delete(r.id) : n.add(r.id); return n; })} className="accent-[#182B45]" /></td>
                {cols.map((c) => <td key={c.k} className="px-3 py-3 align-middle">{c.r ? c.r(r) : String(r[c.k as keyof T] ?? "")}</td>)}
                <td className="px-3 py-3 text-right"><div className="flex justify-end gap-1 opacity-60 transition group-hover:opacity-100">{actions?.(r)}{onOpen && <button onClick={() => onOpen(r)} className="grid h-8 w-8 place-items-center hover:bg-white" aria-label="Ouvrir"><Eye className="h-4 w-4" /></button>}<button className="grid h-8 w-8 place-items-center hover:bg-white" aria-label="Plus"><MoreHorizontal className="h-4 w-4" /></button></div></td>
              </tr>
            ))}
            {!view.length && <tr><td colSpan={cols.length + 2} className="px-4 py-10 text-center text-nuit-300">Aucun résultat</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-ligne px-4 py-2.5 text-[12px] text-nuit-400">
        <span>{list.length ? page * per + 1 : 0}–{Math.min(list.length, (page + 1) * per)} sur {list.length}</span>
        <div className="flex gap-1"><button disabled={!page} onClick={() => setPage(page - 1)} className="grid h-7 w-7 place-items-center border border-ligne disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button><span className="grid h-7 min-w-7 place-items-center px-2">{page + 1} / {pages}</span><button disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="grid h-7 w-7 place-items-center border border-ligne disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button></div>
      </div>
    </div>
  );
}
const Who = ({ name, sub, photo }: { name: string; sub?: string; photo?: string }) => <div className="flex items-center gap-2.5"><Avatar src={photo} name={name} size={30} /><div className="min-w-0"><div className="truncate font-medium">{name}</div>{sub && <div className="truncate text-[11px] text-nuit-300">{sub}</div>}</div></div>;
const Act = ({ icon: I, label, tone = "" }: { icon: typeof Check; label: string; tone?: string }) => <button title={label} aria-label={label} className={`grid h-8 w-8 place-items-center hover:bg-white ${tone}`}><I className="h-4 w-4" /></button>;
function KV({ rows }: { rows: [string, ReactNode][] }) { return <dl className="divide-y divide-ligne border-y border-ligne">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5 text-[13px]"><dt className="text-nuit-400">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>; }

/* ───────────── 1. TABLEAU DE BORD ───────────── */
export function Dashboard() {
  return (
    <>
      <Head title="Tableau de bord" sub="Mercredi 3 décembre 2026 · vue d'ensemble de la plateforme"><select className="border border-ligne bg-white px-3 py-2 text-[13px]"><option>30 derniers jours</option><option>7 jours</option><option>12 mois</option></select><button className="btn-primary btn-sm"><Download className="h-4 w-4" />Rapport PDF</button></Head>
      <Stats items={KPIS.slice(0, 8)} />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr] grid-cols-1 [&>*]:min-w-0">
        <Panel title="Inscriptions — 12 derniers mois" action={<span className="text-[12px] text-nuit-300">2 431 membres</span>}><div className="p-5"><Bars data={[82, 96, 120, 131, 150, 162, 171, 188, 205, 236, 281, 309]} /><div className="mt-2 flex justify-between text-[11px] text-nuit-300">{MONTHS.filter((_, i) => i % 2 === 0).map((m) => <span key={m}>{m}</span>)}</div></div></Panel>
        <Panel title="Répartition des comptes">
          <div className="p-5">
            <div className="flex h-3 overflow-hidden">{[[58, "bg-nuit"], [24, "bg-ciel"], [11, "bg-bordeaux"], [7, "bg-or"]].map(([w, c], i) => <motion.div key={i} initial={{ width: 0 }} animate={{ width: `${w}%` }} transition={{ delay: 0.1 * i, duration: 0.7 }} className={c as string} />)}</div>
            {[["Particuliers", "58 %", "bg-nuit"], ["Professionnels", "24 %", "bg-ciel"], ["Entreprises", "11 %", "bg-bordeaux"], ["Églises et associations", "7 %", "bg-or"]].map(([l, v, c]) => <div key={l} className="flex items-center gap-2 border-b border-ligne py-2.5 text-[13px] last:border-0"><span className={`h-2.5 w-2.5 ${c}`} />{l}<span className="ml-auto font-medium">{v}</span></div>)}
          </div>
        </Panel>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="À traiter" action={<span className="tag bg-bordeaux-50 text-bordeaux">18</span>}>
          {[["Vérifications en attente", 6, "/admin/verifications"], ["Annonces à modérer", 4, "/admin/annonces"], ["Signalements ouverts", 5, "/admin/signalements"], ["Activités suspectes", 3, "/admin/suspect"], ["Demandes RGPD", 2, "/admin/utilisateurs"]].map(([l, n, to]) => <Link key={l as string} to={to as string} className="flex items-center justify-between border-b border-ligne px-5 py-3 text-[13px] last:border-0 hover:bg-nuit-50/60">{l}<span className="flex items-center gap-2 font-semibold">{n}<ChevronRight className="h-4 w-4 text-nuit-300" /></span></Link>)}
        </Panel>
        <Panel title="Villes les plus actives">
          {[["Dijon", 512], ["Lyon", 431], ["Paris", 388], ["Bruxelles", 142], ["Abidjan", 97]].map(([c, n]) => <div key={c} className="px-5 py-2.5"><div className="flex justify-between text-[13px]"><span>{c}</span><span className="font-medium">{n}</span></div><div className="mt-1 h-1 bg-nuit-50"><motion.div initial={{ width: 0 }} animate={{ width: `${((n as number) / 512) * 100}%` }} transition={{ duration: 0.8 }} className="h-full bg-ciel" /></div></div>)}
        </Panel>
        <Panel title="Dernières actions" action={<Link to="/admin/journal" className="text-[12px] text-ciel-600">Journal</Link>}>
          {AUDIT.slice(0, 5).map((a) => <div key={a.id} className="border-b border-ligne px-5 py-2.5 text-[12px] last:border-0"><div><b className="font-medium">{a.admin}</b> {a.action.toLowerCase()}</div><div className="text-nuit-300">{a.target} · {a.at.split(" ")[1]}</div></div>)}
        </Panel>
      </div>
    </>
  );
}

/* ───────────── 2. STATISTIQUES ───────────── */
export function Statistics() {
  const funnel = [["Visiteurs", 18420], ["Inscrits", 2431], ["Profil complété", 1688], ["1re mise en relation", 1204], ["Demande aboutie", 286]] as const;
  const cohorts = [[100, 72, 64, 61, 58, 55], [100, 70, 62, 60, 57], [100, 74, 66, 63], [100, 71, 63], [100, 76], [100]];
  return (
    <>
      <Head title="Statistiques" sub="Indicateurs de performance du cahier des charges (§10)"><button className="btn-ghost btn-sm"><Download className="h-4 w-4" />Exporter</button></Head>
      <Stats items={KPIS} cols="lg:grid-cols-6" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Entonnoir de conversion">
          <div className="space-y-2 p-5">{funnel.map(([l, v], i) => <div key={l}><div className="mb-1 flex justify-between text-[13px]"><span>{l}</span><span className="font-medium">{v.toLocaleString("fr-FR")} {i > 0 && <span className="font-normal text-nuit-300">· {((v / funnel[i - 1][1]) * 100).toFixed(0)} %</span>}</span></div><div className="h-7 bg-nuit-50"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(4, (v / funnel[0][1]) * 100)}%` }} transition={{ delay: i * 0.1, duration: 0.8, ease }} className={i === funnel.length - 1 ? "h-full bg-bordeaux" : "h-full bg-nuit"} style={{ opacity: 1 - i * 0.12 }} /></div></div>)}</div>
        </Panel>
        <Panel title="Rétention par cohorte (%)">
          <div className="overflow-x-auto p-5"><table className="w-full text-center text-[12px]"><thead><tr className="text-nuit-300"><th className="pb-2 text-left font-medium">Cohorte</th>{["M0", "M1", "M2", "M3", "M4", "M5"].map((m) => <th key={m} className="pb-2 font-medium">{m}</th>)}</tr></thead><tbody>{cohorts.map((r, i) => <tr key={i}><td className="py-1 pr-3 text-left text-nuit-400">{MONTHS[6 + i]}</td>{[0, 1, 2, 3, 4, 5].map((j) => <td key={j} className="p-0.5">{r[j] !== undefined && <div className="py-1.5 font-medium" style={{ background: `rgba(78,149,207,${r[j] / 110})`, color: r[j] > 60 ? "#fff" : "#182B45" }}>{r[j]}</div>}</td>)}</tr>)}</tbody></table></div>
        </Panel>
        <Panel title="Mises en relation — 12 mois"><div className="p-5"><Bars data={[3, 4, 6, 5, 8, 9, 11, 10, 14, 17, 19, 23]} /></div></Panel>
        <Panel title="Connexions issues de KOINÉO MAP"><div className="p-5"><Bars data={[12, 18, 25, 31, 40, 52, 61, 70, 88, 102, 140, 172]} /><p className="mt-3 text-[12px] text-nuit-400">Indicateur stratégique : connexions et mises en relation réellement générées par la plateforme.</p></div></Panel>
      </div>
    </>
  );
}

/* ───────────── 3. UTILISATEURS ───────────── */
export function UsersPage({ only }: { only?: string }) {
  const [open, setOpen] = useState<AUser | null>(null);
  const [tab, setTab] = useState("Informations");
  const rows = only ? USERS.filter((u) => u.type === only) : USERS;
  return (
    <>
      <Head title="Utilisateurs" sub={`${USERS.length * 38} comptes · gestion, rôles, sanctions et demandes RGPD`}><button className="btn-ghost btn-sm"><Mail className="h-4 w-4" />Message groupé</button><button className="btn-primary btn-sm"><Plus className="h-4 w-4" />Créer un compte</button></Head>
      <Stats items={[["Comptes actifs", "2 284", "+12 %"], ["Nouveaux (30 j)", "309", "+18 %"], ["Suspendus", "14"], ["Demandes RGPD", "2"]]} />
      <DataTable rows={rows} search={(u) => u.name + u.email + u.city + u.id} filters={[{ k: "type", l: "Type" }, { k: "status", l: "Statut" }, { k: "verif", l: "Vérification" }, { k: "role", l: "Rôle" }]} bulk={["Envoyer un message", "Vérifier", "Suspendre", "Exporter"]}
        onOpen={(u) => { setOpen(u); setTab("Informations"); }}
        actions={() => <><Act icon={UserCog} label="Changer le rôle" /><Act icon={Ban} label="Suspendre" tone="text-bordeaux" /></>}
        cols={[{ k: "name", l: "Membre", r: (u) => <Who name={u.name} sub={u.email} photo={u.photo} /> }, { k: "type", l: "Type" }, { k: "city", l: "Ville" }, { k: "verif", l: "Confiance", r: (u) => <Badge s={u.verif} /> }, { k: "role", l: "Rôle" }, { k: "status", l: "Statut", r: (u) => <Badge s={u.status} /> }, { k: "joined", l: "Inscription" }, { k: "last", l: "Activité" }]} />
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.id} width={560}>
        {open && (
          <>
            <div className="flex items-center gap-4"><Avatar src={open.photo} name={open.name} size={64} /><div><div className="text-[18px] font-semibold">{open.name}</div><div className="text-[13px] text-nuit-400">{open.email}</div><div className="mt-1 flex gap-1.5"><Badge s={open.status} /><Badge s={open.verif} /></div></div></div>
            <div className="mt-6 flex gap-5 border-b border-ligne">{["Informations", "Consentements", "Activité", "Sanctions"].map((t) => <button key={t} onClick={() => setTab(t)} className={`relative pb-2.5 text-[13px] font-medium ${tab === t ? "text-nuit" : "text-nuit-300"}`}>{t}{tab === t && <motion.span layoutId="udt" className="absolute inset-x-0 -bottom-px h-[2px] bg-bordeaux" />}</button>)}</div>
            <div className="mt-5">
              {tab === "Informations" && <KV rows={[["Type de compte", open.type], ["Ville", open.city], ["Offre", open.plan], ["Rôle", <select key="r" defaultValue={open.role} className="border border-ligne px-2 py-1 text-[13px]">{["Membre", ...ROLES].map((r) => <option key={r}>{r}</option>)}</select>], ["Inscription", open.joined], ["Dernière activité", open.last], ["Annonces", "3"], ["Transactions", "5 · 2 140 €"]]} />}
              {tab === "Consentements" && <KV rows={[["Conditions d'utilisation", "Accepté · " + open.joined], ["Visibilité KOINÉO MAP", "Activée · zone approximative"], ["Église / confession (art. 9)", "Non consenti"], ["E-mails", "Résumé hebdomadaire"]]} />}
              {tab === "Activité" && <div className="space-y-3 text-[13px]">{["Connexion depuis Dijon (Chrome)", "A envoyé une demande de devis à Ben Lefèvre", "A publié l'annonce « Accompagnement marketing »", "A activé sa visibilité sur KOINÉO MAP"].map((a, i) => <div key={a} className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-ciel" /><div>{a}<div className="text-[11px] text-nuit-300">il y a {i + 1} j</div></div></div>)}</div>}
              {tab === "Sanctions" && <div className="space-y-3"><div className="text-[13px] text-nuit-400">Aucune sanction enregistrée.</div><select className="input"><option>Avertissement</option><option>Suspension 7 jours</option><option>Suspension 30 jours</option><option>Bannissement définitif</option></select><textarea className="input" rows={3} placeholder="Motif (visible dans le journal d'administration)" /><button className="btn-accent btn-sm">Appliquer la sanction</button></div>}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-2">
              <button className="btn-ghost btn-sm"><Check className="h-4 w-4" />Vérifier l'identité</button>
              <button className="btn-ghost btn-sm"><KeyRound className="h-4 w-4" />Réinitialiser le mot de passe</button>
              <button className="btn-ghost btn-sm"><Download className="h-4 w-4" />Exporter les données</button>
              <button className="btn-ghost btn-sm"><Mail className="h-4 w-4" />Envoyer un message</button>
              <button className="btn-ghost btn-sm !text-bordeaux"><Ban className="h-4 w-4" />Suspendre</button>
              <button className="btn-ghost btn-sm !text-bordeaux"><Trash2 className="h-4 w-4" />Supprimer le compte</button>
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}

/* ───────────── 4. PROFESSIONNELS ───────────── */
export function ProsPage() {
  return (
    <>
      <Head title="Professionnels" sub="Profils professionnels, offres et vérifications"><button className="btn-primary btn-sm"><Plus className="h-4 w-4" />Inviter un professionnel</button></Head>
      <Stats items={[["Profils pro actifs", "318", "+8 %"], ["Vérifiés", "241"], ["Offre Pro", "126"], ["Note moyenne", "4,8 / 5"]]} />
      <DataTable rows={PROS_ADMIN} search={(p) => p.name + p.role + p.city} filters={[{ k: "cat", l: "Catégorie" }, { k: "plan", l: "Offre" }, { k: "status", l: "Statut" }]} bulk={["Vérifier", "Mettre en avant", "Suspendre"]}
        actions={() => <><Act icon={Star} label="Mettre en avant" /><Act icon={Check} label="Vérifier" /></>}
        cols={[{ k: "name", l: "Professionnel", r: (p) => <Who name={p.name} sub={p.role} photo={p.photo} /> }, { k: "cat", l: "Catégorie" }, { k: "city", l: "Ville" }, { k: "plan", l: "Offre", r: (p) => <Badge s={p.plan} /> }, { k: "rating", l: "Note", r: (p) => `★ ${p.rating}` }, { k: "listings", l: "Annonces" }, { k: "status", l: "Statut", r: (p) => <Badge s={p.status} /> }]} />
    </>
  );
}

/* ───────────── 5. VÉRIFICATIONS ───────────── */
export function Verifications() {
  const [done, setDone] = useState<Record<string, string>>({});
  const [lvl, setLvl] = useState("Tous");
  const list = VERIFS.filter((v) => lvl === "Tous" || v.level === lvl);
  return (
    <>
      <Head title="Vérifications" sub="Système de confiance : identité, professionnel, entreprise, structure associative" />
      <div className="mb-5 flex flex-wrap gap-2">{["Tous", "Identité vérifiée", "Professionnel vérifié", "Entreprise vérifiée", "Structure associative vérifiée"].map((t) => <button key={t} onClick={() => setLvl(t)} className={`chip ${lvl === t ? "chip-on" : "chip-off"}`}>{t}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((v) => (
          <motion.div layout key={v.id} className="border border-ligne bg-white">
            <div className="flex items-center gap-3 border-b border-ligne p-4"><Avatar src={v.photo} name={v.name} size={42} /><div className="flex-1"><div className="font-medium">{v.name}</div><div className="text-[12px] text-nuit-300">{v.id} · soumis le {v.date}</div></div><Badge s={done[v.id] ?? "En attente"} /></div>
            <div className="p-4">
              <div className="text-[12px] uppercase tracking-wide text-nuit-300">Niveau demandé</div><div className="text-[14px] font-medium">{v.level}</div>
              <div className="mt-3 flex items-center gap-3 border border-dashed border-nuit-200 p-3 text-[13px]"><FileText className="h-5 w-5 text-bordeaux" /><span className="flex-1">{v.docs}</span><button className="text-ciel-600">Consulter</button></div>
              {!done[v.id] ? (
                <div className="mt-4 grid grid-cols-2 gap-2"><button onClick={() => setDone({ ...done, [v.id]: "Refusée" })} className="btn-ghost btn-sm">Refuser</button><button onClick={() => setDone({ ...done, [v.id]: "Vérifiée" })} className="btn-primary btn-sm"><Check className="h-4 w-4" />Valider</button></div>
              ) : <button onClick={() => setDone(({ [v.id]: _, ...r }) => r)} className="mt-4 flex items-center gap-1 text-[12px] text-nuit-400"><RotateCcw className="h-3.5 w-3.5" />Annuler la décision</button>}
            </div>
          </motion.div>
        ))}
      </div>
      <p className="mt-5 text-[12px] text-nuit-400">Les justificatifs professionnels sont demandés uniquement lorsque cela est pertinent et supprimés après vérification.</p>
    </>
  );
}

/* ───────────── 6. ENTREPRISES / 7. STRUCTURES ───────────── */
export function Companies() {
  return (
    <>
      <Head title="Entreprises" sub="Pages entreprise, établissements, offres d'emploi" />
      <DataTable rows={COMPANIES} search={(c) => c.name + c.city + c.sector} filters={[{ k: "sector", l: "Secteur" }, { k: "plan", l: "Offre" }, { k: "status", l: "Statut" }]} bulk={["Vérifier", "Suspendre"]}
        cols={[{ k: "name", l: "Entreprise", r: (c) => <Who name={c.name} sub={c.id} /> }, { k: "sector", l: "Secteur" }, { k: "city", l: "Ville" }, { k: "staff", l: "Salariés" }, { k: "plan", l: "Offre", r: (c) => <Badge s={c.plan} /> }, { k: "sites", l: "Établissements" }, { k: "jobs", l: "Offres d'emploi" }, { k: "status", l: "Statut", r: (c) => <Badge s={c.status} /> }]} />
    </>
  );
}
export function Orgs() {
  return (
    <>
      <Head title="Églises et associations" sub="Pages officielles, gestionnaires, événements et besoins publiés"><button className="btn-primary btn-sm"><Plus className="h-4 w-4" />Créer une page</button></Head>
      <DataTable rows={ORGS} search={(o) => o.name + o.city} filters={[{ k: "type", l: "Type" }, { k: "city", l: "Ville" }]} bulk={["Vérifier", "Message aux gestionnaires"]}
        cols={[{ k: "name", l: "Structure", r: (o) => <Who name={o.name} sub={o.type} /> }, { k: "city", l: "Ville" }, { k: "members", l: "Membres" }, { k: "manager", l: "Gestionnaire" }, { k: "events", l: "Événements" }, { k: "needs", l: "Besoins" }, { k: "verified", l: "Statut", r: (o) => <Badge s={o.verified ? "Vérifiée" : "En attente"} /> }]} />
    </>
  );
}

/* ───────────── 8. ANNONCES ───────────── */
export function ListingsPage() {
  const [st, setSt] = useState<Record<string, string>>({});
  return (
    <>
      <Head title="Annonces" sub="Modération, mise en avant et suivi des annonces"><button className="btn-ghost btn-sm">Règles de modération</button></Head>
      <Stats items={[["En ligne", "1 126"], ["À modérer", "4"], ["Mises en avant", "38"], ["Refusées (30 j)", "21"]]} />
      <DataTable rows={LISTINGS_ADMIN.map((l) => ({ ...l, status: st[l.id] ?? l.status }))} search={(l) => l.title + l.seller} filters={[{ k: "status", l: "Statut" }, { k: "category", l: "Catégorie" }]} bulk={["Approuver", "Refuser", "Mettre en avant"]}
        actions={(l) => <><button onClick={() => setSt({ ...st, [l.id]: "En ligne" })} className="grid h-8 w-8 place-items-center hover:bg-white" title="Approuver"><Check className="h-4 w-4 text-ciel-600" /></button><button onClick={() => setSt({ ...st, [l.id]: "Refusée" })} className="grid h-8 w-8 place-items-center hover:bg-white" title="Refuser"><X className="h-4 w-4 text-bordeaux" /></button></>}
        cols={[{ k: "title", l: "Annonce", r: (l) => <div className="flex items-center gap-3"><img src={l.photo} alt="" className="h-9 w-12 object-cover" /><span className="max-w-[240px] truncate font-medium">{l.title}</span></div> }, { k: "seller", l: "Vendeur" }, { k: "category", l: "Catégorie" }, { k: "price", l: "Prix" }, { k: "views", l: "Vues" }, { k: "reports", l: "Signal.", r: (l) => (l.reports ? <span className="font-semibold text-bordeaux">{l.reports}</span> : "—") }, { k: "status", l: "Statut", r: (l) => <Badge s={l.status} /> }, { k: "published", l: "Publiée" }]} />
    </>
  );
}

/* ───────────── 9. PUBLICATIONS ───────────── */
export function PostsPage() {
  return (
    <>
      <Head title="Publications" sub="Actualités, projets, appels d'offres et portfolios du Business Network" />
      <DataTable rows={POSTS_ADMIN} search={(p) => p.author + p.text} filters={[{ k: "kind", l: "Type" }, { k: "status", l: "Statut" }]} bulk={["Masquer", "Supprimer"]}
        actions={() => <Act icon={Eye} label="Masquer" />}
        cols={[{ k: "author", l: "Auteur", r: (p) => <Who name={p.author} sub={p.id} /> }, { k: "text", l: "Extrait", r: (p) => <span className="block max-w-[320px] truncate text-nuit-500">{p.text}</span> }, { k: "kind", l: "Type" }, { k: "reactions", l: "Réactions" }, { k: "reports", l: "Signal.", r: (p) => (p.reports ? <span className="font-semibold text-bordeaux">{p.reports}</span> : "—") }, { k: "status", l: "Statut", r: (p) => <Badge s={p.status} /> }, { k: "date", l: "Date" }]} />
    </>
  );
}

/* ───────────── 10. SIGNALEMENTS ───────────── */
export function ReportsPage() {
  const [open, setOpen] = useState<(typeof REPORTS)[number] | null>(null);
  return (
    <>
      <Head title="Signalements" sub="Contenus, profils et messages signalés par la communauté" />
      <Stats items={[["Ouverts", "5"], ["Critiques", "2"], ["Délai moyen de traitement", "3 h 40"], ["Résolus (30 j)", "64"]]} />
      <DataTable rows={REPORTS} search={(r) => r.object + r.reason + r.by} filters={[{ k: "priority", l: "Priorité" }, { k: "status", l: "Statut" }]} bulk={["M'assigner", "Classer sans suite"]} onOpen={setOpen}
        cols={[{ k: "object", l: "Objet", r: (r) => <span className="font-medium">{r.object}</span> }, { k: "reason", l: "Motif" }, { k: "by", l: "Signalé par" }, { k: "priority", l: "Priorité", r: (r) => <Badge s={r.priority} /> }, { k: "assignee", l: "Assigné à" }, { k: "status", l: "Statut", r: (r) => <Badge s={r.status} /> }, { k: "date", l: "Date" }]} />
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.id}>
        {open && (
          <>
            <div className="text-[18px] font-semibold">{open.object}</div><div className="mt-1 flex gap-1.5"><Badge s={open.priority} /><Badge s={open.status} /></div>
            <div className="mt-5"><KV rows={[["Motif", open.reason], ["Signalé par", open.by], ["Date", open.date], ["Assigné à", open.assignee]]} /></div>
            <div className="mt-5 border-l-2 border-bordeaux bg-bordeaux-50/50 p-4 text-[13px] text-nuit-500">« Contenu signalé affiché ici pour contexte, avec l'historique des échanges liés. »</div>
            <label className="label mt-6">Décision</label>
            <div className="grid gap-2">{["Avertir l'auteur", "Masquer le contenu", "Suspendre le compte", "Classer sans suite"].map((d) => <label key={d} className="flex items-center gap-2.5 border border-ligne px-3 py-2.5 text-[13px]"><input type="radio" name="d" className="accent-[#182B45]" />{d}</label>)}</div>
            <textarea className="input mt-3" rows={3} placeholder="Note interne" />
            <button className="btn-primary mt-4 w-full">Enregistrer la décision</button>
          </>
        )}
      </Drawer>
    </>
  );
}

/* ───────────── 11. TRANSACTIONS ───────────── */
export function TransactionsPage() {
  return (
    <>
      <Head title="Transactions" sub="Paiements, séquestre, remboursements et litiges (Stripe Connect)"><button className="btn-ghost btn-sm"><Download className="h-4 w-4" />Export comptable</button></Head>
      <Stats items={[["Volume (30 j)", "23 480 €", "+18 %"], ["Commissions (30 j)", "1 878 €", "+16 %"], ["En séquestre", "4 120 €"], ["Litiges ouverts", "3"]]} />
      <DataTable rows={TRANSACTIONS} search={(t) => t.id + t.buyer + t.seller + t.item} filters={[{ k: "status", l: "Statut" }, { k: "method", l: "Moyen" }]} bulk={["Exporter", "Relancer"]}
        actions={() => <Act icon={RotateCcw} label="Rembourser" />}
        cols={[{ k: "id", l: "Référence", r: (t) => <span className="font-mono text-[12px]">{t.id}</span> }, { k: "item", l: "Objet", r: (t) => <span className="block max-w-[200px] truncate">{t.item}</span> }, { k: "buyer", l: "Acheteur" }, { k: "seller", l: "Vendeur" }, { k: "amount", l: "Montant", r: (t) => <b className="font-semibold">{t.amount.toLocaleString("fr-FR")} €</b> }, { k: "fee", l: "Commission", r: (t) => `${t.fee.toLocaleString("fr-FR")} €` }, { k: "method", l: "Moyen" }, { k: "status", l: "Statut", r: (t) => <Badge s={t.status} /> }, { k: "date", l: "Date" }]} />
    </>
  );
}

/* ───────────── 12. COMMISSIONS ───────────── */
export function Commissions() {
  const [rates, setRates] = useState<Record<string, number>>(Object.fromEntries(CATEGORIES.map((c, i) => [c.slug, [8, 8, 10, 7, 8, 6, 8, 8, 5, 3, 7, 6][i]])));
  return (
    <>
      <Head title="Commissions" sub="Taux par catégorie, conformes aux obligations applicables aux marketplaces"><button className="btn-primary btn-sm"><Save className="h-4 w-4" />Enregistrer</button></Head>
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr] grid-cols-1 [&>*]:min-w-0">
        <Panel title="Taux par catégorie">
          {CATEGORIES.map((c) => (
            <div key={c.slug} className="flex items-center gap-4 border-b border-ligne px-5 py-2.5 last:border-0">
              <span className="flex-1 text-[13px]">{c.label}</span>
              <input type="range" min={0} max={20} value={rates[c.slug]} onChange={(e) => setRates({ ...rates, [c.slug]: +e.target.value })} className="w-40 accent-[#4E95CF]" />
              <span className="w-12 text-right text-[13px] font-semibold">{rates[c.slug]} %</span>
            </div>
          ))}
        </Panel>
        <div className="space-y-6">
          <Panel title="Paramètres généraux"><div className="space-y-4 p-5"><div><label className="label">Commission minimale par transaction</label><input className="input" defaultValue="1,00 €" /></div><div><label className="label">Délai de libération du séquestre</label><select className="input"><option>7 jours après la prestation</option><option>14 jours</option></select></div><div className="flex items-center justify-between text-[13px]">Commission offerte pendant le lancement<Toggle on onChange={() => {}} /></div></div></Panel>
          <Panel title="Revenus de commissions (k€)"><div className="p-5"><Bars data={[0.3, 0.4, 0.5, 0.4, 0.7, 0.8, 0.9, 0.8, 1.1, 1.4, 1.6, 1.9]} h={120} /></div></Panel>
        </div>
      </div>
    </>
  );
}

/* ───────────── 13. ABONNEMENTS ───────────── */
export function Subscriptions() {
  const plans = [["Gratuit", "0", 1987], ["Pro", "9,90 – 19,90", 126], ["Business", "29,90 – 59,90", 41]] as const;
  return (
    <>
      <Head title="Abonnements" sub="Modèle freemium : offres, prix, fonctionnalités et abonnés" />
      <div className="grid gap-px overflow-hidden border border-ligne bg-ligne md:grid-cols-3">
        {plans.map(([n, p, c]) => (
          <div key={n} className="bg-white p-5">
            <div className="flex items-center justify-between"><span className="text-[13px] font-semibold uppercase tracking-[.12em] text-bordeaux">{n}</span><span className="text-[12px] text-nuit-400">{c.toLocaleString("fr-FR")} abonnés</span></div>
            <label className="label mt-4">Prix mensuel (€)</label><input className="input" defaultValue={p} />
            <div className="mt-4 space-y-2">{["Annonces illimitées", "Statistiques", "Visibilité améliorée", "Page entreprise", "Gestion d'équipe"].map((f, i) => <div key={f} className="flex items-center justify-between text-[13px]">{f}<Toggle on={n === "Business" || (n === "Pro" && i < 3)} onChange={() => {}} /></div>)}</div>
          </div>
        ))}
      </div>
      <div className="mt-6"><DataTable rows={USERS.filter((u) => u.plan !== "Gratuit")} search={(u) => u.name} filters={[{ k: "plan", l: "Offre" }]} cols={[{ k: "name", l: "Abonné", r: (u) => <Who name={u.name} sub={u.type} photo={u.photo} /> }, { k: "plan", l: "Offre", r: (u) => <Badge s={u.plan} /> }, { k: "joined", l: "Depuis" }, { k: "status", l: "Paiement", r: () => <Badge s="Gratuit (lancement)" /> }]} /></div>
    </>
  );
}

/* ───────────── 14. CATÉGORIES ───────────── */
export function CategoriesAdmin() {
  const [cats, setCats] = useState(CATEGORIES.map((c) => ({ ...c, on: true })));
  const [open, setOpen] = useState<string | null>(cats[0].slug);
  const move = (i: number, d: number) => setCats((c) => { const n = [...c]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); return n; });
  return (
    <>
      <Head title="Catégories" sub="Catégories et sous-catégories de la marketplace"><button className="btn-primary btn-sm"><Plus className="h-4 w-4" />Nouvelle catégorie</button></Head>
      <div className="border border-ligne bg-white">
        {cats.map((c, i) => (
          <div key={c.slug} className="border-b border-ligne last:border-0">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="flex flex-col"><button disabled={!i} onClick={() => move(i, -1)} className="text-nuit-300 hover:text-nuit disabled:opacity-20"><ArrowUp className="h-3.5 w-3.5" /></button><button disabled={i === cats.length - 1} onClick={() => move(i, 1)} className="text-nuit-300 hover:text-nuit disabled:opacity-20"><ArrowDown className="h-3.5 w-3.5" /></button></div>
              <button onClick={() => setOpen(open === c.slug ? null : c.slug)} className="flex flex-1 items-center gap-2 text-left"><ChevronRight className={`h-4 w-4 transition-transform ${open === c.slug ? "rotate-90" : ""}`} /><span className={`text-[14px] font-medium ${c.on ? "" : "text-nuit-300 line-through"}`}>{c.label}</span><span className="text-[12px] text-nuit-300">· {c.subs.length} sous-catégories · {c.count} prestataires</span></button>
              <Toggle on={c.on} onChange={(v) => setCats((x) => x.map((y) => (y.slug === c.slug ? { ...y, on: v } : y)))} />
            </div>
            <AnimatePresence>
              {open === c.slug && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden bg-nuit-50/50">
                  <div className="flex flex-wrap gap-2 px-12 py-4">{c.subs.map((s) => <span key={s} className="chip chip-off">{s}<X className="h-3 w-3 text-nuit-300" /></span>)}<input placeholder="+ Ajouter une sous-catégorie" className="border border-dashed border-nuit-200 bg-white px-3 py-1.5 text-[13px] outline-none focus:border-ciel" /></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </>
  );
}

/* ───────────── 15. PAYS ET VILLES ───────────── */
export function Zones() {
  const [z, setZ] = useState([["France", true, 2105], ["Belgique", true, 142], ["Suisse", true, 64], ["Afrique francophone", false, 97], ["Canada francophone", false, 23], ["International", false, 0]] as [string, boolean, number][]);
  const cities = [["Dijon", "France", 512], ["Lyon", "France", 431], ["Paris", "France", 388], ["Bruxelles", "Belgique", 142], ["Genève", "Suisse", 64], ["Abidjan", "Côte d'Ivoire", 97], ["Montréal", "Canada", 23]].map(([c, p, m], i) => ({ id: `C-${i}`, city: c as string, country: p as string, members: m as number, active: i < 5 ? "Actif" : "En préparation" }));
  return (
    <>
      <Head title="Pays et villes" sub="Déploiement progressif : France → Belgique et Suisse → Afrique francophone → Canada francophone → International"><button className="btn-primary btn-sm"><Plus className="h-4 w-4" />Ajouter une ville</button></Head>
      <div className="mb-6 grid gap-px overflow-hidden border border-ligne bg-ligne sm:grid-cols-3 xl:grid-cols-6">
        {z.map(([n, on, m], i) => <div key={n} className="bg-white p-4"><div className="text-[11px] text-nuit-300">Phase {i + 1}</div><div className="mt-1 text-[14px] font-medium">{n}</div><div className="text-[12px] text-nuit-400">{m} membres</div><div className="mt-3 flex items-center justify-between text-[12px]">{on ? "Ouvert" : "Fermé"}<Toggle on={on} onChange={(v) => setZ((x) => x.map((y) => (y[0] === n ? [y[0], v, y[2]] : y)))} /></div></div>)}
      </div>
      <DataTable rows={cities} search={(c) => c.city + c.country} filters={[{ k: "country", l: "Pays" }, { k: "active", l: "Statut" }]} cols={[{ k: "city", l: "Ville", r: (c) => <span className="font-medium">{c.city}</span> }, { k: "country", l: "Pays" }, { k: "members", l: "Membres" }, { k: "active", l: "Statut", r: (c) => <Badge s={c.active} /> }]} />
    </>
  );
}

/* ───────────── 16. CONTENUS ÉDITORIAUX ───────────── */
export function Editorial() {
  const [open, setOpen] = useState<string | null>(null);
  const pages = [["Page d'accueil — bandeau principal", "Bloc", "Publié", "02/12/2026"], ["La vision", "Page", "Publié", "28/11/2026"], ["Guide de démarrage", "Page", "Publié", "28/11/2026"], ["Questions fréquentes", "Page", "Brouillon", "01/12/2026"], ["Conditions d'utilisation", "Légal", "Publié", "15/11/2026"], ["Confidentialité et RGPD", "Légal", "Publié", "15/11/2026"], ["Bannière « Soirée louange »", "Bannière", "Programmé", "13/12/2026"], ["Newsletter de décembre", "E-mail", "Brouillon", "03/12/2026"]].map(([t, k, s, d], i) => ({ id: `ED-${i}`, t, k, s, d }));
  return (
    <>
      <Head title="Contenus éditoriaux" sub="Pages, blocs de la page d'accueil, bannières, FAQ et newsletters"><button className="btn-primary btn-sm"><Plus className="h-4 w-4" />Nouveau contenu</button></Head>
      <DataTable rows={pages} search={(p) => p.t} filters={[{ k: "k", l: "Type" }, { k: "s", l: "Statut" }]} onOpen={(p) => setOpen(p.t)}
        cols={[{ k: "t", l: "Titre", r: (p) => <span className="font-medium">{p.t}</span> }, { k: "k", l: "Type" }, { k: "s", l: "Statut", r: (p) => <Badge s={p.s} /> }, { k: "d", l: "Mise à jour" }]} />
      <Drawer open={!!open} onClose={() => setOpen(null)} title="Modifier le contenu" width={640}>
        <label className="label">Titre</label><input className="input" defaultValue={open ?? ""} />
        <label className="label mt-4">Contenu</label><textarea className="input font-mono text-[13px]" rows={12} defaultValue={"# L'écosystème qui nous connecte.\n\nLes talents se rencontrent. Les opportunités circulent. La communauté grandit."} />
        <div className="mt-4 grid grid-cols-2 gap-4"><div><label className="label">Statut</label><select className="input"><option>Publié</option><option>Brouillon</option><option>Programmé</option></select></div><div><label className="label">Langue</label><select className="input"><option>Français</option></select></div></div>
        <div className="mt-6 flex gap-2"><button className="btn-primary">Enregistrer</button><button className="btn-ghost">Prévisualiser</button></div>
      </Drawer>
    </>
  );
}

/* ───────────── 17. ACTIVITÉS SUSPECTES ───────────── */
export function Suspicious() {
  return (
    <>
      <Head title="Activités suspectes" sub="Détection automatique : comptes multiples, spam, fraude au paiement, usurpation, faux avis" />
      <DataTable rows={ALERTS} search={(a) => a.type + a.user + a.detail} filters={[{ k: "type", l: "Type" }, { k: "status", l: "Statut" }]} bulk={["Marquer comme vérifiée", "Suspendre les comptes"]}
        actions={() => <><Act icon={Ban} label="Bloquer" tone="text-bordeaux" /><Act icon={Check} label="Faux positif" /></>}
        cols={[{ k: "type", l: "Alerte", r: (a) => <div><div className="font-medium">{a.type}</div><div className="text-[11px] text-nuit-300">{a.detail}</div></div> }, { k: "user", l: "Compte" }, { k: "risk", l: "Score de risque", r: (a) => <div className="flex items-center gap-2"><div className="h-1.5 w-24 bg-nuit-50"><motion.div initial={{ width: 0 }} animate={{ width: `${a.risk}%` }} transition={{ duration: 0.8 }} className={`h-full ${a.risk > 80 ? "bg-bordeaux" : a.risk > 60 ? "bg-or" : "bg-ciel"}`} /></div><span className="text-[12px] font-medium">{a.risk}</span></div> }, { k: "status", l: "Statut", r: (a) => <Badge s={a.status} /> }, { k: "date", l: "Date" }]} />
    </>
  );
}

/* ───────────── 18. RÔLES ET ACCÈS ───────────── */
export function Roles() {
  const [m, setM] = useState(PERMS.map(([, v]) => [...v]));
  const team = USERS.filter((u) => u.role !== "Membre");
  return (
    <>
      <Head title="Rôles et accès" sub="Super administrateur, modérateur, gestionnaire professionnel, gestionnaire de communauté"><button className="btn-primary btn-sm"><Plus className="h-4 w-4" />Inviter un administrateur</button></Head>
      <Panel title="Matrice des permissions" action={<button className="btn-ghost btn-sm"><Save className="h-4 w-4" />Enregistrer</button>}>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-[13px]"><thead><tr className="border-b border-ligne bg-nuit-50/60 text-[11px] uppercase tracking-[.06em] text-nuit-400"><th className="px-5 py-3 text-left font-medium">Permission</th>{ROLES.map((r) => <th key={r} className="px-3 py-3 font-medium">{r}</th>)}</tr></thead>
          <tbody>{PERMS.map(([p], i) => <tr key={p} className="border-b border-ligne last:border-0 hover:bg-nuit-50/40"><td className="px-5 py-2.5">{p}</td>{ROLES.map((r, j) => <td key={r} className="px-3 py-2.5 text-center"><button disabled={j === 0} onClick={() => setM((x) => x.map((row, a) => (a === i ? row.map((v, b) => (b === j ? !v : v)) : row)))} className={`mx-auto grid h-5 w-5 place-items-center border transition ${m[i][j] ? "border-nuit bg-nuit text-white" : "border-nuit-200 bg-white"} ${j === 0 ? "opacity-60" : ""}`}>{m[i][j] && <Check className="h-3.5 w-3.5" />}</button></td>)}</tr>)}</tbody>
        </table></div>
      </Panel>
      <div className="mt-6"><Panel title="Équipe d'administration">{team.map((u) => <div key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ligne px-5 py-3 last:border-0"><Who name={u.name} sub={u.email} photo={u.photo} /><select defaultValue={u.role} className="ml-auto max-w-full border border-ligne px-2 py-1.5 text-[13px]">{ROLES.map((r) => <option key={r}>{r}</option>)}</select><span className="hidden text-[12px] text-nuit-300 sm:block">2FA activée</span><button className="text-[12px] text-bordeaux">Retirer</button></div>)}</Panel></div>
    </>
  );
}

/* ───────────── 19. JOURNAL ───────────── */
export function AuditLog() {
  return (
    <>
      <Head title="Journal d'administration" sub="Toutes les actions administratives sont journalisées et conservées 12 mois" />
      <DataTable rows={AUDIT} search={(a) => a.admin + a.action + a.target} filters={[{ k: "admin", l: "Administrateur" }]}
        cols={[{ k: "at", l: "Date", r: (a) => <span className="font-mono text-[12px]">{a.at}</span> }, { k: "admin", l: "Administrateur", r: (a) => <span className="font-medium">{a.admin}</span> }, { k: "action", l: "Action" }, { k: "target", l: "Cible" }, { k: "ip", l: "Adresse IP", r: (a) => <span className="font-mono text-[12px] text-nuit-400">{a.ip}</span> }]} />
    </>
  );
}

/* ───────────── 20. PARAMÈTRES ───────────── */
export function Settings() {
  const [t, setT] = useState<Record<string, boolean>>({ maintenance: false, email: true, google: true, apple: true, proManual: true, premod: true, push: true, mails: true, ai: true, aiQuotes: true, aiReco: true, backup: true, twofa: true });
  const T = (k: string, l: string, d?: string) => <div className="flex items-center justify-between gap-4 border-b border-ligne py-3 last:border-0"><div><div className="text-[13px] font-medium">{l}</div>{d && <div className="text-[12px] text-nuit-400">{d}</div>}</div><Toggle on={t[k]} onChange={(v) => setT({ ...t, [k]: v })} /></div>;
  return (
    <>
      <Head title="Paramètres" sub="Configuration générale de la plateforme"><button className="btn-primary btn-sm"><Save className="h-4 w-4" />Enregistrer</button></Head>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Général"><div className="px-5 py-2"><div className="py-3"><label className="label">Nom de la plateforme</label><input className="input" defaultValue="KOINÉO" /></div><div className="py-3"><label className="label">Signature</label><input className="input" defaultValue="L'écosystème qui nous connecte." /></div>{T("maintenance", "Mode maintenance", "Affiche une page d'attente aux visiteurs")}</div></Panel>
        <Panel title="Inscription et authentification"><div className="px-5 py-2">{T("email", "Adresse e-mail")}{T("google", "Google")}{T("apple", "Apple")}{T("proManual", "Validation manuelle des professionnels")}{T("twofa", "Double authentification obligatoire pour les administrateurs")}</div></Panel>
        <Panel title="Modération"><div className="px-5 py-2">{T("premod", "Pré-modération des annonces", "Les annonces sont vérifiées avant publication")}<div className="py-3"><label className="label">Mots interdits</label><textarea className="input" rows={2} defaultValue="arnaque, gagner de l'argent facile" /></div></div></Panel>
        <Panel title="RGPD et conservation"><div className="space-y-3 p-5">{[["Messages", "3 ans après le dernier échange"], ["Comptes inactifs", "Suppression après 3 ans d'inactivité"], ["Position KOINÉO MAP", "Effacée dès la désactivation"], ["Justificatifs de vérification", "Supprimés après vérification"]].map(([k, v]) => <div key={k}><label className="label">{k}</label><select className="input"><option>{v}</option></select></div>)}</div></Panel>
        <Panel title="Paiements"><div className="p-5"><KV rows={[["Système", "Stripe Connect"], ["Réglages", <Link key="l" to="/admin/boutiques" className="text-ciel-600">Boutiques et paiements</Link>]]} /></div></Panel>
        <Panel title="Notifications"><div className="px-5 py-2">{T("mails", "E-mails transactionnels")}{T("push", "Notifications push")}</div></Panel>
        <Panel title="Assistant IA"><div className="px-5 py-2">{T("ai", "Assistant KOINÉO activé")}{T("aiQuotes", "Aide à la rédaction d'annonces et de devis")}{T("aiReco", "Recommandations de prestataires et d'opportunités")}<p className="py-3 text-[12px] text-nuit-400">L'IA ne prétend pas vérifier la qualité ou la foi d'un membre.</p></div></Panel>
        <Panel title="Sauvegardes"><div className="px-5 py-2">{T("backup", "Sauvegarde quotidienne automatique")}<div className="flex items-center justify-between py-3 text-[13px]"><span className="text-nuit-400">Dernière sauvegarde : aujourd'hui 03:00 · 2,4 Go</span><button className="btn-ghost btn-sm">Lancer maintenant</button></div></div></Panel>
      </div>
    </>
  );
}

/* ───────────── PROJETS TREMPLIN ───────────── */
type TRow = { id: string; name: string; founder: string; photo: string; city: string; stage: string; seeking: string; interested: number; matches: number; reports: number; status: string; live?: boolean };
const LABEL: Record<string, string> = { publie: "Publié", en_attente: "À modérer", masque: "Masquée" };
export function TremplinAdmin() {
  const s = useSession();
  const live = !!supabase && !!s && !s.demo;
  const [st, setSt] = useState<Record<string, string>>({});
  const [db, setDb] = useState<TRow[]>([]);
  const load = async () => {
    if (!live || !supabase) return;
    const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    setDb((data ?? []).map((r) => { const p = fromRow(r); return { id: p.id, name: p.name, founder: p.founder.name, photo: p.founder.photo, city: p.city, stage: p.stage, seeking: p.seeking, interested: 0, matches: 0, reports: 0, status: LABEL[r.status as string] ?? r.status, live: true }; }));
  };
  useEffect(() => { void load(); }, [live]); // eslint-disable-line react-hooks/exhaustive-deps
  const setStatus = async (r: TRow, label: "Publié" | "Masquée") => {
    if (r.live && supabase) {
      const { error } = await supabase.from("projects").update({ status: label === "Publié" ? "publie" : "masque" }).eq("id", r.id);
      if (error) return toast("Réservé à la modération (rôle modérateur ou super administrateur).", "info");
      await load();
    } else setSt((x) => ({ ...x, [r.id]: label }));
    toast(label === "Publié" ? "Projet publié" : "Projet masqué", label === "Publié" ? "ok" : "info");
  };
  const base = ["Publié", "Publié", "À modérer", "Publié", "Publié", "Publié", "À modérer", "Publié"];
  const examples: TRow[] = PROJECTS.map((p, i) => ({ id: p.id, name: p.name, founder: p.founder.name, photo: p.founder.photo, city: p.city, stage: p.stage, seeking: p.seeking, interested: p.interested, matches: [3, 5, 1, 0, 4, 2, 6, 2][i], reports: i === 6 ? 1 : 0, status: st[p.id] ?? base[i] }));
  const showEx = useExamples();
  const rows = showEx ? [...db, ...examples] : db;
  const waiting = rows.filter((r) => r.status === "À modérer").length;
  return (
    <>
      <Head title="Projets Tremplin" sub="Relecture avant publication, demandes d'argent suspectes, accompagnements et rencontres" />
      {live && <div className="mb-4 border border-ligne bg-ciel-50/50 p-3 text-[13px] text-nuit-500">{db.length} projet{db.length > 1 ? "s" : ""} en base · les lignes sans badge « Base » sont des exemples.</div>}
      <div className="mb-5 grid gap-px border border-ligne bg-ligne sm:grid-cols-4">{[["Projets publiés", String(rows.filter((r) => r.status === "Publié").length)], ["À modérer", String(waiting)], ["Rencontres (30 j)", "23"], ["Signalements", "1"]].map(([l, v], i) => <Stat key={l} l={l} v={v} i={i} />)}</div>
      <DataTable rows={rows} search={(r) => r.name + r.founder + r.city + r.seeking} filters={[{ k: "status", l: "Statut" }, { k: "stage", l: "Avancement" }]} bulk={["Publier", "Masquer"]}
        actions={(r) => <><button title="Publier" aria-label="Publier" onClick={() => setStatus(r, "Publié")} className="grid h-8 w-8 place-items-center hover:bg-white"><Check className="h-4 w-4" /></button><button title="Masquer" aria-label="Masquer" onClick={() => setStatus(r, "Masquée")} className="grid h-8 w-8 place-items-center text-bordeaux hover:bg-white"><Eye className="h-4 w-4" /></button></>}
        cols={[{ k: "name", l: "Projet", r: (r) => <Link to={`/tremplin/${r.id}`} className="flex items-center gap-2"><Who name={r.name} sub={r.founder} photo={r.photo} />{r.live && <span className="tag !py-0 bg-ciel-50 normal-case tracking-normal !text-[11px] text-ciel-700">Base</span>}</Link> }, { k: "city", l: "Ville" }, { k: "stage", l: "Avancement" }, { k: "seeking", l: "Besoin", r: (r) => <span className="block max-w-[240px] truncate text-nuit-500">{r.seeking}</span> }, { k: "interested", l: "Propositions" }, { k: "matches", l: "Rencontres" }, { k: "reports", l: "Signal." }, { k: "status", l: "Statut", r: (r) => <Badge s={r.status} /> }]} />
    </>
  );
}
