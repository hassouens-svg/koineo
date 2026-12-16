// Solidarité : donner un objet, collectes, demandes d'aide, bénévolat, et les échanges entre membres.
import { ReportButton } from "../components/Report";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Calendar, Check, Gift, HandHeart, HeartHandshake, ImagePlus, Info, Loader2, MapPin, MessageSquare, Package, Plus, Send, ShieldCheck, Sparkles, Users, X } from "lucide-react";
import { Drawer, Empty } from "../components/ui";
import { toast } from "../lib/demo";
import { useSession } from "../lib/session";
import { supabase } from "../lib/supabase";
import { showVitrine, useVitrine } from "../lib/site";
import { CONTACT_RULE, dbError, hasContact, notify, uploadPhoto, useQuery } from "../lib/shop";
import { CITIES, VDRIVES, VGIFTS, VMISSIONS } from "../data/vitrine";
import { ExampleTag } from "./Market";

/* ─── Types et libellés ─── */
type Gift = { id: string; owner_id: string; title: string; description: string | null; category: string; condition: string; city: string; photos: string[]; status: string; created_at: string };
type Drive = { id: string; created_by: string; organizer: string; title: string; description: string | null; needs: string[]; city: string; place: string | null; goal: number | null; photo: string | null; ends_on: string | null; status: string; created_at: string; drive_pledges?: { count: number }[] };
type Help = { id: string; user_id: string; kind: string; title: string; description: string; city: string; status: string; created_at: string };
type Mission = { id: string; created_by: string; organizer: string; title: string; description: string | null; city: string; place: string | null; starts_at: string | null; places: number | null; status: string; created_at: string; mission_signups?: { count: number }[] };
type Thread = { id: string; kind: string; ref_id: string; owner_id: string; member_id: string; title: string; created_at: string };
type Msg = { id: string; thread_id: string; sender_id: string; body: string; created_at: string };

export const GIFT_CAT: Record<string, string> = { vetements: "Vêtements", meubles: "Meubles", electromenager: "Électroménager", puericulture: "Puériculture", jouets: "Jouets", livres: "Livres", alimentaire: "Alimentaire", autre: "Autre" };
export const CONDITION: Record<string, string> = { neuf: "Neuf", tres_bon: "Très bon état", bon: "Bon état", a_reparer: "À réparer" };
export const HELP_KIND: Record<string, string> = { materiel: "Matériel", alimentaire: "Alimentaire", demarches: "Démarches", transport: "Transport", ecoute: "Écoute", autre: "Autre" };
const GIFT_STATUS: Record<string, string> = { disponible: "Disponible", reserve: "Réservé", donne: "Donné", retire: "Retiré" };
export const MOD_STATUS: Record<string, string> = { en_attente: "En attente de validation", publiee: "Publiée", terminee: "Terminée", resolue: "Résolue", refusee: "Refusée" };
const date = (d?: string | null) => (d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "");
const dateTime = (d?: string | null) => (d ? new Date(d).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "");
const Spinner = () => <div className="grid place-items-center py-16 text-nuit-300"><Loader2 className="h-6 w-6 animate-spin" /></div>;
const count = (x?: { count: number }[]) => x?.[0]?.count ?? 0;

type Tab = "dons" | "collectes" | "aide" | "benevolat";
const TABS: [Tab, string, typeof Gift][] = [["dons", "Donner un objet", Gift], ["collectes", "Collectes", Package], ["aide", "Demandes d'aide", HandHeart], ["benevolat", "Bénévolat", Users]];

/* ─── Ouvrir ou retrouver un échange ─── */
async function openThread(kind: string, ref: string, uid: string): Promise<string | null> {
  const { data: found } = await supabase!.from("threads").select("id").eq("kind", kind).eq("ref_id", ref).eq("member_id", uid).maybeSingle();
  if (found) return found.id as string;
  const { data, error } = await supabase!.from("threads").insert({ kind, ref_id: ref, title: "…", owner_id: uid }).select("id").single();
  if (error) { toast(dbError(error.message), "error"); return null; }
  return data.id as string;
}
function useContact() {
  const s = useSession();
  const nav = useNavigate();
  return async (kind: string, ref: string) => {
    if (!s?.id) { nav(`/connexion?next=${encodeURIComponent(location.pathname)}`); return; }
    const id = await openThread(kind, ref, s.id);
    if (id) nav(`/echanges/${id}`);
  };
}

/* ─── Page principale ─── */
export default function Solidarite() {
  const s = useSession();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get("tab") as Tab) || "dons";
  const city = sp.get("ville") || "";
  const [form, setForm] = useState<Tab | null>(null);
  const [n, setN] = useState(0);
  const set = (k: string, v: string) => { const x = new URLSearchParams(sp); if (v) x.set(k, v); else x.delete(k); setSp(x, { replace: true }); };
  const nav = useNavigate();
  const start = (t: Tab) => (s ? setForm(t) : nav(`/connexion?next=${encodeURIComponent(`/solidarite?tab=${t}`)}`));
  const cta: Record<Tab, string> = { dons: "Donner un objet", collectes: "Lancer une collecte", aide: "Demander de l'aide", benevolat: "Proposer une mission" };
  return (
    <div>
      <section className="bg-bordeaux text-white">
        <div className="wrap flex flex-col gap-6 py-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="eyebrow !text-or">Solidarité</div>
            <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-.02em] sm:text-[42px]">Ce que vous n'utilisez plus peut aider quelqu'un</h1>
            <p className="mt-3 text-[15px] text-white/75">Donnez un objet, participez à une collecte, aidez une personne près de chez vous ou donnez un peu de votre temps. Tout est gratuit, et tout se passe sur KOINÉO.</p>
          </div>
          <button onClick={() => start(tab)} className="btn bg-or text-nuit hover:bg-or-400 self-start"><Plus className="h-4 w-4" />{cta[tab]}</button>
        </div>
      </section>
      <div className="sticky top-[64px] z-30 border-b border-ligne bg-white/95 backdrop-blur md:top-[76px]">
        <div className="wrap flex gap-1 overflow-x-auto scrollbar-none">
          {TABS.map(([k, l, I]) => <button key={k} onClick={() => set("tab", k === "dons" ? "" : k)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 text-[14px] font-medium ${tab === k ? "border-bordeaux text-nuit" : "border-transparent text-nuit-400 hover:text-nuit"}`}><I className="h-4 w-4" />{l}</button>)}
        </div>
      </div>
      <div className="wrap py-6">
        <div className="flex flex-wrap items-center gap-2">
          {["", ...CITIES].map((c) => <button key={c || "all"} onClick={() => set("ville", c)} className={`tag px-3 py-1.5 text-[13px] ${city === c ? "bg-nuit text-white" : "bg-nuit-50 text-nuit-500 hover:bg-nuit-100"}`}>{c || "Toutes les villes"}</button>)}
          {s && <Link to="/echanges" className="ml-auto flex items-center gap-1.5 text-[14px] font-medium text-ciel-600"><MessageSquare className="h-4 w-4" />Mes échanges</Link>}
        </div>
        {!supabase ? <div className="mt-6"><Empty title="Bientôt disponible">Cette partie fonctionne avec la base KOINÉO en ligne.</Empty></div>
          : tab === "dons" ? <GiftList city={city} k={n} />
          : tab === "collectes" ? <DriveList city={city} k={n} />
          : tab === "aide" ? <HelpList city={city} k={n} onAsk={() => start("aide")} />
          : <MissionList city={city} k={n} />}
      </div>
      <Drawer open={!!form} onClose={() => setForm(null)} title={form ? cta[form] : ""}>
        {form === "dons" && <GiftForm done={() => { setForm(null); setN((x) => x + 1); }} />}
        {form === "collectes" && <DriveForm done={() => { setForm(null); setN((x) => x + 1); }} />}
        {form === "aide" && <HelpForm done={() => { setForm(null); setN((x) => x + 1); }} />}
        {form === "benevolat" && <MissionForm done={() => { setForm(null); setN((x) => x + 1); }} />}
      </Drawer>
    </div>
  );
}

function ExampleNote({ what }: { what: string }) {
  return <p className="mt-8 flex items-start gap-2 border border-or/50 bg-or-50 p-3.5 text-[13px] text-nuit-600"><Info className="mt-0.5 h-4 w-4 shrink-0 text-or-700" />Les {what} marqués <b className="mx-1">Exemple</b> montrent comment fonctionne cette rubrique. Ils disparaissent à mesure que les vraies annonces arrivent.</p>;
}
const Card = ({ to, photo, tag, title, sub, extra, ex }: { to: string; photo?: string | null; tag?: string; title: string; sub: string; extra?: React.ReactNode; ex?: boolean }) => (
  <Link to={to} className="group card card-hover block overflow-hidden">
    <div className="relative aspect-[4/3] overflow-hidden bg-nuit-50">
      {photo ? <img src={photo} alt="" className="img-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" /> : <div className="grid h-full place-items-center text-nuit-200"><HeartHandshake className="h-10 w-10" /></div>}
      {ex && <ExampleTag className="absolute left-2 top-2" />}
      {tag && <span className="tag absolute right-2 top-2 bg-white/95 text-nuit">{tag}</span>}
    </div>
    <div className="p-3.5"><div className="line-clamp-2 text-[14px] font-medium leading-snug">{title}</div><div className="mt-1 flex items-center gap-1 truncate text-[12px] text-nuit-400"><MapPin className="h-3 w-3 shrink-0" />{sub}</div>{extra}</div>
  </Link>
);
const Grid = ({ children }: { children: React.ReactNode }) => <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 [&>*]:min-w-0">{children}</div>;
const Progress = ({ n, goal }: { n: number; goal: number | null }) => (
  <div className="mt-2"><div className="h-1.5 bg-nuit-50"><div className="h-full bg-bordeaux" style={{ width: `${goal ? Math.min(100, (n / goal) * 100) : 0}%` }} /></div><div className="mt-1 text-[12px] text-nuit-400">{n} participation{n > 1 ? "s" : ""}{goal ? ` sur ${goal}` : ""}</div></div>
);

/* ─── Listes ─── */
function GiftList({ city, k }: { city: string; k: number }) {
  const mode = useVitrine();
  const [list, , loading] = useQuery(async () => {
    let q = supabase!.from("gifts").select("*").in("status", ["disponible", "reserve"]).order("created_at", { ascending: false }).limit(120);
    if (city) q = q.ilike("city", `%${city}%`);
    return ((await q).data ?? []) as Gift[];
  }, [city, k]);
  if (loading) return <Spinner />;
  const ex = showVitrine(mode, list?.length ?? 0) ? VGIFTS.filter((g) => !city || g.city === city) : [];
  if (!list?.length && !ex.length) return <div className="mt-6"><Empty title="Aucun don pour l'instant">Vêtements, meubles, jouets, livres… Donnez une seconde vie à ce que vous n'utilisez plus.</Empty></div>;
  return (
    <>
      {!!list?.length && <Grid>{list.map((g) => <Card key={g.id} to={`/solidarite/don/${g.id}`} photo={g.photos[0]} tag={g.status === "reserve" ? "Réservé" : "Gratuit"} title={g.title} sub={`${g.city} · ${CONDITION[g.condition]}`} />)}</Grid>}
      {!!ex.length && <><ExampleNote what="dons" /><Grid>{ex.map((g) => <Card key={g.id} ex to={`/solidarite/exemple/don/${g.id}`} photo={g.photo} tag="Gratuit" title={g.title} sub={`${g.city} · ${CONDITION[g.condition]}`} />)}</Grid></>}
    </>
  );
}
function DriveList({ city, k }: { city: string; k: number }) {
  const mode = useVitrine();
  const [list, , loading] = useQuery(async () => {
    let q = supabase!.from("drives").select("*, drive_pledges(count)").eq("status", "publiee").order("created_at", { ascending: false }).limit(60);
    if (city) q = q.ilike("city", `%${city}%`);
    return ((await q).data ?? []) as Drive[];
  }, [city, k]);
  if (loading) return <Spinner />;
  const ex = showVitrine(mode, list?.length ?? 0) ? VDRIVES.filter((d) => !city || d.city === city) : [];
  if (!list?.length && !ex.length) return <div className="mt-6"><Empty title="Aucune collecte en cours">Votre église ou votre association organise une collecte ? Lancez-la ici.</Empty></div>;
  return (
    <>
      {!!list?.length && <Grid>{list.map((d) => <Card key={d.id} to={`/solidarite/collecte/${d.id}`} photo={d.photo} title={d.title} sub={`${d.city} · ${d.organizer}`} extra={<Progress n={count(d.drive_pledges)} goal={d.goal} />} />)}</Grid>}
      {!!ex.length && <><ExampleNote what="collectes" /><Grid>{ex.map((d) => <Card key={d.id} ex to={`/solidarite/exemple/collecte/${d.id}`} photo={d.photo} title={d.title} sub={`${d.city} · ${d.organizer}`} extra={<Progress n={d.count} goal={d.goal} />} />)}</Grid></>}
    </>
  );
}
function HelpList({ city, k, onAsk }: { city: string; k: number; onAsk: () => void }) {
  const s = useSession();
  const [list, , loading] = useQuery(async () => {
    if (!s?.id) return [] as Help[];
    let q = supabase!.from("help_requests").select("*").eq("status", "publiee").order("created_at", { ascending: false }).limit(60);
    if (city) q = q.ilike("city", `%${city}%`);
    return ((await q).data ?? []) as Help[];
  }, [city, k, s?.id]);
  const intro = (
    <div className="mt-6 flex items-start gap-3 border border-ligne bg-ivoire p-4 text-[14px] text-nuit-600">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ciel-600" />
      <div>Les demandes sont <b>relues par l'équipe</b> avant d'être publiées, et votre nom n'est <b>jamais affiché</b>. Seuls les membres connectés les voient. Les personnes qui veulent aider vous écrivent sur KOINÉO.
        <div className="mt-3"><button onClick={onAsk} className="btn-primary btn-sm"><HandHeart className="h-4 w-4" />Demander de l'aide</button></div></div>
    </div>
  );
  if (!s) return <>{intro}<div className="mt-6"><Empty title="Réservé aux membres">Connectez-vous pour voir les demandes d'aide près de chez vous. <Link to="/connexion?next=/solidarite?tab=aide" className="font-medium text-ciel-600">Se connecter</Link></Empty></div></>;
  if (loading) return <Spinner />;
  return (
    <>
      {intro}
      {!list?.length ? <div className="mt-6"><Empty title="Aucune demande pour l'instant">Quand quelqu'un a besoin d'un coup de main, sa demande apparaît ici.</Empty></div> : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {list.map((h) => (
            <Link key={h.id} to={`/solidarite/aide/${h.id}`} className="card card-hover block p-4">
              <div className="flex items-center gap-2 text-[12px] text-nuit-400"><span className="tag bg-bordeaux-50 text-bordeaux">{HELP_KIND[h.kind]}</span><MapPin className="h-3 w-3" />{h.city} · {date(h.created_at)}</div>
              <div className="mt-2 text-[15px] font-medium">{h.title}</div>
              <p className="mt-1 line-clamp-2 text-[13px] text-nuit-500">{h.description}</p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
function MissionList({ city, k }: { city: string; k: number }) {
  const mode = useVitrine();
  const [list, , loading] = useQuery(async () => {
    let q = supabase!.from("missions").select("*, mission_signups(count)").eq("status", "publiee").order("starts_at", { ascending: true, nullsFirst: false }).limit(60);
    if (city) q = q.ilike("city", `%${city}%`);
    return ((await q).data ?? []) as Mission[];
  }, [city, k]);
  if (loading) return <Spinner />;
  const ex = showVitrine(mode, list?.length ?? 0) ? VMISSIONS.filter((m) => !city || m.city === city) : [];
  if (!list?.length && !ex.length) return <div className="mt-6"><Empty title="Aucune mission pour l'instant">Maraude, aide aux devoirs, déménagement… Proposez une mission et trouvez des bénévoles.</Empty></div>;
  return (
    <>
      {!!list?.length && <Grid>{list.map((m) => <Card key={m.id} to={`/solidarite/mission/${m.id}`} title={m.title} sub={`${m.city} · ${m.organizer}`} tag={m.places ? `${Math.max(0, m.places - count(m.mission_signups))} place(s)` : undefined} extra={m.starts_at && <div className="mt-1 text-[12px] text-nuit-500">{dateTime(m.starts_at)}</div>} />)}</Grid>}
      {!!ex.length && <><ExampleNote what="missions" /><Grid>{ex.map((m) => <Card key={m.id} ex to={`/solidarite/exemple/mission/${m.id}`} photo={m.photo} title={m.title} sub={`${m.city} · ${m.organizer}`} tag={`${m.places} places`} extra={<div className="mt-1 text-[12px] text-nuit-500">{m.when}</div>} />)}</Grid></>}
    </>
  );
}

/* ─── Formulaires ─── */
function useSubmit() {
  const [busy, setBusy] = useState(false);
  const run = async (texts: (string | null | undefined)[], fn: () => PromiseLike<{ error: { message: string } | null }>, ok: string, done: () => void) => {
    if (hasContact(...texts)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const { error } = await fn();
    setBusy(false);
    if (error) { toast("Envoi impossible : " + dbError(error.message), "error"); return; }
    toast(ok); done();
  };
  return [busy, run] as const;
}
const Submit = ({ busy, children }: { busy: boolean; children: React.ReactNode }) => <button disabled={busy} className="btn-primary disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{children}</button>;
const Rule = () => <p className="bg-nuit-50 px-3 py-2.5 text-[12px] text-nuit-500">{CONTACT_RULE}</p>;
const CityInput = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <div><label className="label">Ville *</label><input required minLength={2} maxLength={60} list="koineo-cities" value={value} onChange={(e) => onChange(e.target.value)} className="input" placeholder="Ex. Dijon" /><datalist id="koineo-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist></div>
);

function GiftForm({ done }: { done: () => void }) {
  const s = useSession();
  const [f, setF] = useState({ title: "", description: "", category: "vetements", condition: "bon", city: s?.city ?? "", photos: [] as string[] });
  const [up, setUp] = useState(false);
  const [busy, run] = useSubmit();
  const add = async (files: FileList | null) => {
    if (!files || !s?.id) return;
    setUp(true);
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, 4 - f.photos.length)) { const u = await uploadPhoto(s.id, file); if (u) urls.push(u); }
    setUp(false); setF((x) => ({ ...x, photos: [...x.photos, ...urls] }));
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); run([f.title, f.description], () => supabase!.from("gifts").insert({ ...f, title: f.title.trim(), description: f.description || null }), "Votre don est en ligne. Merci !", done); }} className="grid gap-4 p-5">
      <Rule />
      <div><span className="label">Photos (4 maximum)</span>
        <div className="flex flex-wrap gap-2">
          {f.photos.map((u) => <div key={u} className="relative h-20 w-20 overflow-hidden rounded"><img src={u} alt="" className="img-cover" /><button type="button" onClick={() => setF((x) => ({ ...x, photos: x.photos.filter((y) => y !== u) }))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90" aria-label="Retirer"><X className="h-3.5 w-3.5" /></button></div>)}
          {f.photos.length < 4 && <label className="grid h-20 w-20 cursor-pointer place-items-center rounded border border-dashed border-nuit-200 bg-nuit-50 text-nuit-300 hover:border-nuit">{up ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => add(e.target.files)} /></label>}
        </div>
      </div>
      <div><label className="label">Ce que vous donnez *</label><input required minLength={3} maxLength={100} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input" placeholder="Ex. Manteau d'hiver enfant 8 ans" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Catégorie</label><select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="input">{Object.entries(GIFT_CAT).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className="label">État</label><select value={f.condition} onChange={(e) => setF({ ...f, condition: e.target.value })} className="input">{Object.entries(CONDITION).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      </div>
      <CityInput value={f.city} onChange={(city) => setF({ ...f, city })} />
      <div><label className="label">Détails</label><textarea rows={4} maxLength={2000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="input resize-none" placeholder="Taille, dimensions, quand on peut passer le chercher…" /></div>
      <Submit busy={busy || up}>Publier mon don</Submit>
    </form>
  );
}
function DriveForm({ done }: { done: () => void }) {
  const s = useSession();
  const [f, setF] = useState({ organizer: "", title: "", description: "", needs: "", city: s?.city ?? "", place: "", goal: "", ends_on: "" });
  const [busy, run] = useSubmit();
  return (
    <form onSubmit={(e) => { e.preventDefault(); run([f.organizer, f.title, f.description, f.place, f.needs], () => supabase!.from("drives").insert({ organizer: f.organizer.trim(), title: f.title.trim(), description: f.description || null, needs: f.needs.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 12), city: f.city, place: f.place || null, goal: parseInt(f.goal) || null, ends_on: f.ends_on || null }), "Collecte envoyée. L'équipe la valide rapidement.", done); }} className="grid gap-4 p-5">
      <p className="bg-ciel-50 px-3 py-2.5 text-[13px] text-ciel-700">Chaque collecte est relue par l'équipe avant d'être publiée.</p>
      <Rule />
      <div><label className="label">Organisée par *</label><input required minLength={2} maxLength={80} value={f.organizer} onChange={(e) => setF({ ...f, organizer: e.target.value })} className="input" placeholder="Nom de votre église ou association" /></div>
      <div><label className="label">Titre *</label><input required minLength={3} maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input" placeholder="Ex. Vêtements chauds pour l'hiver" /></div>
      <div><label className="label">Ce qu'il manque (séparé par des virgules)</label><input maxLength={400} value={f.needs} onChange={(e) => setF({ ...f, needs: e.target.value })} className="input" placeholder="Manteaux, couvertures, bonnets" /></div>
      <div className="grid grid-cols-2 gap-3"><CityInput value={f.city} onChange={(city) => setF({ ...f, city })} /><div><label className="label">Objectif (participations)</label><input inputMode="numeric" value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value.replace(/\D/g, "") })} className="input" placeholder="Ex. 100" /></div></div>
      <div><label className="label">Point de dépôt et horaires</label><input maxLength={200} value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} className="input" placeholder="Ex. Le samedi de 10 h à 12 h, à l'accueil de l'église" /></div>
      <div><label className="label">Jusqu'au</label><input type="date" value={f.ends_on} onChange={(e) => setF({ ...f, ends_on: e.target.value })} className="input" /></div>
      <div><label className="label">Présentation</label><textarea rows={4} maxLength={3000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="input resize-none" placeholder="Pour qui, pourquoi, comment les dons seront distribués…" /></div>
      <Submit busy={busy}>Envoyer pour validation</Submit>
    </form>
  );
}
function HelpForm({ done }: { done: () => void }) {
  const s = useSession();
  const [f, setF] = useState({ kind: "materiel", title: "", description: "", city: s?.city ?? "" });
  const [busy, run] = useSubmit();
  return (
    <form onSubmit={(e) => { e.preventDefault(); run([f.title, f.description], () => supabase!.from("help_requests").insert({ ...f, title: f.title.trim() }), "Demande envoyée. L'équipe la relit avant de la publier.", done); }} className="grid gap-4 p-5">
      <p className="flex items-start gap-2 bg-ciel-50 px-3 py-2.5 text-[13px] text-ciel-700"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />Votre nom n'est jamais affiché. Votre demande est relue par l'équipe, puis visible des membres connectés seulement.</p>
      <Rule />
      <div><label className="label">Type d'aide</label><select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })} className="input">{Object.entries(HELP_KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      <div><label className="label">En quelques mots *</label><input required minLength={3} maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input" placeholder="Ex. Besoin d'un lit pour mon fils" /></div>
      <CityInput value={f.city} onChange={(city) => setF({ ...f, city })} />
      <div><label className="label">Votre situation *</label><textarea required minLength={10} rows={5} maxLength={2000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="input resize-none" placeholder="Dites ce dont vous avez besoin. Inutile de donner des détails personnels." /></div>
      <Submit busy={busy}>Envoyer ma demande</Submit>
    </form>
  );
}
function MissionForm({ done }: { done: () => void }) {
  const s = useSession();
  const [f, setF] = useState({ organizer: "", title: "", description: "", city: s?.city ?? "", place: "", starts_at: "", places: "" });
  const [busy, run] = useSubmit();
  return (
    <form onSubmit={(e) => { e.preventDefault(); run([f.organizer, f.title, f.description, f.place], () => supabase!.from("missions").insert({ organizer: f.organizer.trim(), title: f.title.trim(), description: f.description || null, city: f.city, place: f.place || null, starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null, places: parseInt(f.places) || null }), "Mission envoyée. L'équipe la valide rapidement.", done); }} className="grid gap-4 p-5">
      <p className="bg-ciel-50 px-3 py-2.5 text-[13px] text-ciel-700">Chaque mission est relue par l'équipe avant d'être publiée.</p>
      <Rule />
      <div><label className="label">Proposée par *</label><input required minLength={2} maxLength={80} value={f.organizer} onChange={(e) => setF({ ...f, organizer: e.target.value })} className="input" placeholder="Votre église, association, ou « Une famille »" /></div>
      <div><label className="label">Mission *</label><input required minLength={3} maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input" placeholder="Ex. Aide aux devoirs le mardi" /></div>
      <div className="grid grid-cols-2 gap-3"><CityInput value={f.city} onChange={(city) => setF({ ...f, city })} /><div><label className="label">Bénévoles recherchés</label><input inputMode="numeric" value={f.places} onChange={(e) => setF({ ...f, places: e.target.value.replace(/\D/g, "") })} className="input" placeholder="Ex. 4" /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label">Date et heure</label><input type="datetime-local" value={f.starts_at} onChange={(e) => setF({ ...f, starts_at: e.target.value })} className="input" /></div><div><label className="label">Lieu</label><input maxLength={200} value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} className="input" placeholder="Quartier, salle…" /></div></div>
      <div><label className="label">Description</label><textarea rows={4} maxLength={2000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="input resize-none" /></div>
      <Submit busy={busy}>Envoyer pour validation</Submit>
    </form>
  );
}

/* ─── Pages de détail ─── */
const Back = () => { const nav = useNavigate(); return <button onClick={() => nav(-1)} className="flex items-center gap-1 text-[13px] text-nuit-400 hover:text-nuit"><ArrowLeft className="h-4 w-4" />Retour</button>; };
const Layout = ({ photo, ex, children, aside }: { photo?: string | null; ex?: boolean; children: React.ReactNode; aside: React.ReactNode }) => (
  <div className="wrap py-6">
    <Back />
    <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div>{photo ? <div className="relative aspect-[4/3] overflow-hidden bg-nuit-50"><img src={photo} alt="" className="img-cover" />{ex && <ExampleTag className="absolute left-3 top-3" />}</div> : <div className="grid aspect-[4/3] place-items-center bg-bordeaux-50 text-bordeaux"><HeartHandshake className="h-16 w-16" /></div>}</div>
      <div>{children}<div className="mt-6 grid gap-3">{aside}</div>{!ex && <ReportHere />}</div>
    </div>
  </div>
);
/** Lien « Signaler », sur toutes les annonces réelles de Solidarité. */
function ReportHere() {
  const { kind, id } = useParams();
  return kind && id ? <div className="mt-5 text-right"><ReportButton kind={kind} refId={id} label="Signaler cette annonce" /></div> : null;
}
const Owner = ({ children }: { children: React.ReactNode }) => <div className="border border-ligne bg-ivoire p-4"><div className="text-[13px] font-semibold">C'est votre annonce</div><div className="mt-3 flex flex-wrap gap-2">{children}</div></div>;

export function SolidariteDetail() {
  const { kind, id } = useParams();
  const s = useSession();
  const contact = useContact();
  const [n, setN] = useState(0);
  const [data, , loading] = useQuery(async () => {
    if (!supabase || !id) return null;
    if (kind === "don") return { t: "don" as const, v: (await supabase.from("gifts").select("*").eq("id", id).maybeSingle()).data as Gift | null };
    if (kind === "collecte") return { t: "collecte" as const, v: (await supabase.from("drives").select("*, drive_pledges(count)").eq("id", id).maybeSingle()).data as Drive | null };
    if (kind === "aide") return { t: "aide" as const, v: (await supabase.from("help_requests").select("*").eq("id", id).maybeSingle()).data as Help | null };
    return { t: "mission" as const, v: (await supabase.from("missions").select("*, mission_signups(count)").eq("id", id).maybeSingle()).data as Mission | null };
  }, [kind, id, n]);
  const reload = () => setN((x) => x + 1);
  const upd = async (table: string, patch: Record<string, unknown>, ok: string) => {
    const { error } = await supabase!.from(table).update(patch).eq("id", id!);
    if (error) toast(dbError(error.message), "error"); else { toast(ok); reload(); }
  };
  if (loading && !data) return <Spinner />;
  if (!data?.v) return <div className="wrap py-16"><Empty title="Annonce introuvable">Elle a peut-être été retirée. <Link to="/solidarite" className="text-ciel-600">Retour à Solidarité</Link></Empty></div>;

  if (data.t === "don") {
    const g = data.v; const mine = g.owner_id === s?.id;
    return (
      <Layout photo={g.photos[0]} aside={mine ? (
        <Owner>
          {g.status !== "reserve" && <button onClick={() => upd("gifts", { status: "reserve" }, "Marqué comme réservé")} className="btn-ghost btn-sm">Réservé</button>}
          {g.status !== "disponible" && <button onClick={() => upd("gifts", { status: "disponible" }, "De nouveau disponible")} className="btn-ghost btn-sm">Disponible</button>}
          <button onClick={() => upd("gifts", { status: "donne" }, "Merci pour votre don !")} className="btn-primary btn-sm"><Check className="h-4 w-4" />Donné</button>
          <button onClick={() => upd("gifts", { status: "retire" }, "Annonce retirée")} className="btn-ghost btn-sm">Retirer</button>
          <Link to="/echanges" className="btn-ghost btn-sm"><MessageSquare className="h-4 w-4" />Messages reçus</Link>
        </Owner>
      ) : g.status === "donne" || g.status === "retire" ? <p className="bg-nuit-50 p-4 text-[14px]">Cet objet a déjà trouvé preneur.</p> : (
        <button onClick={() => contact("don", g.id)} className="btn-primary justify-center"><MessageSquare className="h-4 w-4" />Je suis intéressé(e)</button>
      )}>
        <div className="flex flex-wrap gap-2 text-[12px]"><span className="tag bg-ciel-50 text-ciel-700">Gratuit</span><span className="tag bg-nuit-50 text-nuit-500">{GIFT_CAT[g.category] ?? "Autre"}</span><span className="tag bg-nuit-50 text-nuit-500">{CONDITION[g.condition]}</span>{g.status !== "disponible" && <span className="tag bg-or-50 text-or-700">{GIFT_STATUS[g.status]}</span>}</div>
        <h1 className="title mt-3 text-[26px] sm:text-[32px]">{g.title}</h1>
        <div className="mt-2 flex items-center gap-1.5 text-[14px] text-nuit-400"><MapPin className="h-4 w-4" />{g.city} · publié le {date(g.created_at)}</div>
        {g.description && <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-nuit-600">{g.description}</p>}
        {g.photos.length > 1 && <div className="mt-4 flex gap-2">{g.photos.slice(1).map((u) => <img key={u} src={u} alt="" className="h-20 w-20 rounded object-cover" />)}</div>}
      </Layout>
    );
  }
  if (data.t === "collecte") {
    const d = data.v; const mine = d.created_by === s?.id;
    return (
      <Layout photo={d.photo} aside={<>
        {d.status === "publiee" && !mine && <Pledge drive={d.id} done={reload} />}
        {d.status === "publiee" && !mine && <button onClick={() => contact("collecte", d.id)} className="btn-ghost justify-center"><MessageSquare className="h-4 w-4" />Poser une question</button>}
        {mine && <Owner><span className="tag bg-nuit-50 text-nuit-500">{MOD_STATUS[d.status]}</span>{d.status === "publiee" && <button onClick={() => upd("drives", { status: "terminee" }, "Collecte terminée")} className="btn-primary btn-sm">Terminer la collecte</button>}<Link to="/echanges" className="btn-ghost btn-sm">Messages reçus</Link></Owner>}
      </>}>
        <div className="text-[13px] text-nuit-400">Collecte · {d.organizer}</div>
        <h1 className="title mt-1 text-[26px] sm:text-[32px]">{d.title}</h1>
        <Progress n={count(d.drive_pledges)} goal={d.goal} />
        {!!d.needs.length && <div className="mt-5"><div className="text-[13px] font-semibold">Ce qu'il manque</div><div className="mt-2 flex flex-wrap gap-2">{d.needs.map((x) => <span key={x} className="tag bg-bordeaux-50 text-bordeaux">{x}</span>)}</div></div>}
        <div className="mt-5 grid gap-1.5 text-[14px] text-nuit-500"><span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{d.city}{d.place ? ` · ${d.place}` : ""}</span>{d.ends_on && <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />Jusqu'au {date(d.ends_on)}</span>}</div>
        {d.description && <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-nuit-600">{d.description}</p>}
      </Layout>
    );
  }
  if (data.t === "aide") {
    const h = data.v; const mine = h.user_id === s?.id;
    return (
      <Layout aside={mine ? <Owner><span className="tag bg-nuit-50 text-nuit-500">{MOD_STATUS[h.status]}</span>{h.status === "publiee" && <button onClick={() => upd("help_requests", { status: "resolue" }, "Demande marquée comme résolue")} className="btn-primary btn-sm">C'est résolu</button>}<Link to="/echanges" className="btn-ghost btn-sm">Messages reçus</Link></Owner>
        : h.status === "publiee" ? <button onClick={() => contact("aide", h.id)} className="btn-primary justify-center"><HandHeart className="h-4 w-4" />Proposer mon aide</button> : <p className="bg-nuit-50 p-4 text-[14px]">Cette demande est close.</p>}>
        <span className="tag bg-bordeaux-50 text-bordeaux">{HELP_KIND[h.kind]}</span>
        <h1 className="title mt-3 text-[26px] sm:text-[32px]">{h.title}</h1>
        <div className="mt-2 flex items-center gap-1.5 text-[14px] text-nuit-400"><MapPin className="h-4 w-4" />{h.city} · {date(h.created_at)} · un membre de KOINÉO</div>
        <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-nuit-600">{h.description}</p>
      </Layout>
    );
  }
  const m = data.v; const mine = m.created_by === s?.id;
  return (
    <Layout aside={<>
      {m.status === "publiee" && !mine && <Signup mission={m} done={reload} />}
      {m.status === "publiee" && !mine && <button onClick={() => contact("mission", m.id)} className="btn-ghost justify-center"><MessageSquare className="h-4 w-4" />Poser une question</button>}
      {mine && <Owner><span className="tag bg-nuit-50 text-nuit-500">{MOD_STATUS[m.status]}</span>{m.status === "publiee" && <button onClick={() => upd("missions", { status: "terminee" }, "Mission terminée")} className="btn-primary btn-sm">Terminer</button>}<Link to="/echanges" className="btn-ghost btn-sm">Messages reçus</Link></Owner>}
    </>}>
      <div className="text-[13px] text-nuit-400">Bénévolat · {m.organizer}</div>
      <h1 className="title mt-1 text-[26px] sm:text-[32px]">{m.title}</h1>
      <div className="mt-4 grid gap-1.5 text-[14px] text-nuit-500">
        <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{m.city}{m.place ? ` · ${m.place}` : ""}</span>
        {m.starts_at && <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{dateTime(m.starts_at)}</span>}
        <span className="flex items-center gap-1.5"><Users className="h-4 w-4" />{count(m.mission_signups)} inscrit(s){m.places ? ` sur ${m.places}` : ""}</span>
      </div>
      {m.description && <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-nuit-600">{m.description}</p>}
    </Layout>
  );
}

function Pledge({ drive, done }: { drive: string; done: () => void }) {
  const s = useSession();
  const nav = useNavigate();
  const [what, setWhat] = useState("");
  const [busy, run] = useSubmit();
  if (!s) return <button onClick={() => nav(`/connexion?next=${encodeURIComponent(location.pathname)}`)} className="btn-primary justify-center"><HeartHandshake className="h-4 w-4" />Je participe</button>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); run([what], () => supabase!.from("drive_pledges").insert({ drive_id: drive, what: what.trim() }), "Merci ! Votre participation est notée.", () => { setWhat(""); done(); }); }} className="border border-ligne p-4">
      <label className="label">Je participe : ce que j'apporte *</label>
      <input required minLength={2} maxLength={300} value={what} onChange={(e) => setWhat(e.target.value)} className="input" placeholder="Ex. 2 manteaux et une couverture" />
      <div className="mt-3"><Submit busy={busy}><HeartHandshake className="h-4 w-4" />Je participe</Submit></div>
    </form>
  );
}
function Signup({ mission, done }: { mission: Mission; done: () => void }) {
  const s = useSession();
  const nav = useNavigate();
  const [mine, reload] = useQuery(async () => (s?.id ? !!(await supabase!.from("mission_signups").select("mission_id").eq("mission_id", mission.id).eq("user_id", s.id).maybeSingle()).data : false), [mission.id, s?.id]);
  const full = !!mission.places && count(mission.mission_signups) >= mission.places;
  const toggle = async () => {
    if (!s?.id) { nav(`/connexion?next=${encodeURIComponent(location.pathname)}`); return; }
    const { error } = mine ? await supabase!.from("mission_signups").delete().eq("mission_id", mission.id).eq("user_id", s.id) : await supabase!.from("mission_signups").insert({ mission_id: mission.id });
    if (error) { toast(dbError(error.message), "error"); return; }
    toast(mine ? "Désinscription enregistrée" : "Vous êtes inscrit(e). Merci !"); reload(); done();
  };
  if (full && !mine) return <p className="bg-nuit-50 p-4 text-[14px]">Toutes les places sont prises. Merci !</p>;
  return <button onClick={toggle} className={mine ? "btn-ghost justify-center" : "btn-primary justify-center"}>{mine ? <><X className="h-4 w-4" />Me désinscrire</> : <><Check className="h-4 w-4" />Je m'inscris</>}</button>;
}

/* ─── Exemples de Solidarité ─── */
export function SolidariteExample() {
  const { kind, id } = useParams();
  const s = useSession();
  const g = kind === "don" ? VGIFTS.find((x) => x.id === id) : undefined;
  const d = kind === "collecte" ? VDRIVES.find((x) => x.id === id) : undefined;
  const m = kind === "mission" ? VMISSIONS.find((x) => x.id === id) : undefined;
  const v = g ?? d ?? m;
  if (!v) return <div className="wrap py-16"><Empty title="Exemple introuvable"><Link to="/solidarite" className="text-ciel-600">Retour à Solidarité</Link></Empty></div>;
  const cta = g ? ["Donner un objet", "dons"] : d ? ["Lancer une collecte", "collectes"] : ["Proposer une mission", "benevolat"];
  return (
    <div>
      <div className="bg-or text-nuit"><div className="wrap flex items-center gap-2 py-3 text-[14px]"><Sparkles className="h-4 w-4 shrink-0" /><span><b>Exemple</b> : cette annonce montre comment fonctionne Solidarité. Elle n'est pas réelle.</span></div></div>
      <Layout photo={g?.photo ?? d?.photo ?? m?.photo} ex aside={<div className="border border-ligne bg-ivoire p-5"><div className="text-[16px] font-semibold">À vous de jouer</div><p className="mt-1 text-[14px] text-nuit-500">Publiez la vôtre en deux minutes. C'est gratuit.</p><Link to={s ? `/solidarite?tab=${cta[1]}` : "/inscription"} className="btn-primary mt-4 w-full justify-center"><Plus className="h-4 w-4" />{cta[0]}</Link></div>}>
        <div className="text-[13px] text-nuit-400">{g ? `${GIFT_CAT[g.cat]} · ${CONDITION[g.condition]}` : d ? `Collecte · ${d.organizer}` : `Bénévolat · ${m!.organizer}`}</div>
        <h1 className="title mt-1 text-[26px] sm:text-[32px]">{v.title}</h1>
        <div className="mt-2 flex items-center gap-1.5 text-[14px] text-nuit-400"><MapPin className="h-4 w-4" />{v.city}{d ? ` · ${d.place}` : m ? ` · ${m.when}` : ""}</div>
        {d && <><Progress n={d.count} goal={d.goal} /><div className="mt-4 flex flex-wrap gap-2">{d.needs.map((x) => <span key={x} className="tag bg-bordeaux-50 text-bordeaux">{x}</span>)}</div></>}
        <p className="mt-5 text-[15px] leading-relaxed text-nuit-600">{v.description}</p>
      </Layout>
    </div>
  );
}

/* ─── Mes échanges ─── */
const KIND_LABEL: Record<string, string> = { don: "Don", aide: "Demande d'aide", mission: "Bénévolat", collecte: "Collecte" };
export function Threads() {
  const s = useSession();
  const [list, , loading] = useQuery(async () => ((await supabase!.from("threads").select("*").order("created_at", { ascending: false }).limit(100)).data ?? []) as Thread[], [s?.id]);
  return (
    <div className="wrap max-w-3xl py-8">
      <h1 className="title text-[26px]">Mes échanges</h1>
      <p className="mt-1 text-[14px] text-nuit-400">Vos conversations autour des dons, collectes, demandes d'aide et missions. {CONTACT_RULE}</p>
      {loading ? <Spinner /> : !list?.length ? <div className="mt-6"><Empty title="Aucun échange">Quand vous écrivez à quelqu'un depuis Solidarité, la conversation apparaît ici.</Empty></div> : (
        <div className="mt-6 divide-y divide-ligne border-y border-ligne">
          {list.map((t) => (
            <Link key={t.id} to={`/echanges/${t.id}`} className="flex items-center gap-3 py-3.5 hover:bg-nuit-50/50">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded bg-bordeaux-50 text-bordeaux"><MessageSquare className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-medium">{t.title}</div><div className="text-[12px] text-nuit-400">{KIND_LABEL[t.kind]} · {t.owner_id === s?.id ? "on vous a écrit" : "vous avez écrit"} · {date(t.created_at)}</div></div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
export function ThreadPage() {
  const { id } = useParams();
  const s = useSession();
  const [thread] = useQuery(async () => (await supabase!.from("threads").select("*").eq("id", id!).maybeSingle()).data as Thread | null, [id]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!supabase || !id) return;
    let alive = true;
    const load = () => supabase!.from("thread_messages").select("*").eq("thread_id", id).order("created_at").then(({ data }) => { if (alive && data) setMsgs(data as Msg[]); });
    load();
    const t = setInterval(load, 8000);
    return () => { alive = false; clearInterval(t); };
  }, [id]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    if (hasContact(text)) { toast(CONTACT_RULE, "error"); return; }
    setBusy(true);
    const { data, error } = await supabase!.from("thread_messages").insert({ thread_id: id, body: text }).select("*").single();
    setBusy(false);
    if (error) { toast(dbError(error.message), "error"); return; }
    setBody(""); setMsgs((m) => [...m, data as Msg]);
    notify("thread_message", (data as Msg).id);
  };
  if (thread === null) return <div className="wrap py-16"><Empty title="Échange introuvable"><Link to="/echanges" className="text-ciel-600">Mes échanges</Link></Empty></div>;
  const path = thread ? `/solidarite/${thread.kind}/${thread.ref_id}` : "/solidarite";
  return (
    <div className="wrap max-w-3xl py-6">
      <Link to="/echanges" className="flex items-center gap-1 text-[13px] text-nuit-400 hover:text-nuit"><ArrowLeft className="h-4 w-4" />Mes échanges</Link>
      <div className="mt-3 flex items-start justify-between gap-3"><div><div className="text-[12px] text-nuit-400">{thread ? KIND_LABEL[thread.kind] : ""}</div><h1 className="title text-[22px]">{thread?.title ?? "…"}</h1></div><Link to={path} className="btn-ghost btn-sm shrink-0">Voir l'annonce</Link></div>
      <p className="mt-3 bg-nuit-50 px-3 py-2 text-[12px] text-nuit-500">{CONTACT_RULE} Pour la remise, convenez d'un lieu public ou de l'église.</p>
      <div className="mt-4 grid max-h-[55vh] min-h-[200px] gap-2 overflow-y-auto border border-ligne bg-white p-4">
        {!msgs.length && <p className="text-center text-[13px] text-nuit-300">Écrivez le premier message.</p>}
        {msgs.map((m) => (
          <div key={m.id} className={`max-w-[85%] px-3.5 py-2.5 text-[14px] ${m.sender_id === s?.id ? "ml-auto bg-nuit text-white" : "bg-nuit-50 text-nuit"}`}>
            <div className="whitespace-pre-line">{m.body}</div>
            <div className={`mt-1 text-[11px] ${m.sender_id === s?.id ? "text-white/50" : "text-nuit-300"}`}>{new Date(m.created_at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} className="input" placeholder="Votre message…" />
        <button disabled={busy || !body.trim()} className="btn-primary shrink-0 disabled:opacity-60">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}<span className="hidden sm:inline">Envoyer</span></button>
      </form>
    </div>
  );
}
