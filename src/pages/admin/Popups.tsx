/* Administration des pop-ups : créer à partir d'un modèle, modifier avec aperçu en direct,
   régler la fréquence, la période et le public, puis lire les réponses (dons, inscriptions…). */
import { motion } from "framer-motion";
import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { Copy, Eye, Image as ImageIcon, Inbox, Pencil, Plus, Trash2, Upload, Video, X } from "lucide-react";
import { Drawer, Toggle } from "../../components/ui";
import { PopupCard, PopupFrame } from "../../components/Popup";
import { toast } from "../../lib/demo";
import { AUDIENCES, FREQUENCIES, KINDS, TEMPLATES, deletePopup, listPopups, listResponses, savePopup, setResponseStatus, upload, type Popup, type PopupField, type PopupResponse } from "../../lib/popups";

const PAGES: [string, string][] = [["*", "Partout"], ["/", "Accueil"], ["/annonces", "Annonces"], ["/carte", "Carte"], ["/tremplin", "Tremplin"], ["/solidarite", "Solidarité"], ["/evenements", "Événements"], ["/eglises", "Églises"], ["/emploi", "Emploi"], ["/mon-espace", "Mon espace"]];
const fmt = (d: string) => new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const local = (d: string | null) => (d ? new Date(+new Date(d) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : "");

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <div><label className="label">{label}</label>{children}{hint && <p className="mt-1 text-[12px] text-nuit-300">{hint}</p>}</div>;
}

export default function PopupsAdmin() {
  const [tab, setTab] = useState<"popups" | "reponses">("popups");
  const [list, setList] = useState<Popup[]>([]);
  const [resp, setResp] = useState<PopupResponse[]>([]);
  const [edit, setEdit] = useState<Partial<Popup> | null>(null);
  const [pick, setPick] = useState(false);
  const [prev, setPrev] = useState<Popup | null>(null);
  const load = async () => { setList(await listPopups(true)); setResp(await listResponses()); };
  useEffect(() => { void load(); }, []);
  const fresh = resp.filter((r) => r.status === "nouveau").length;

  const toggle = async (p: Popup, active: boolean) => { const r = await savePopup({ id: p.id, active }); if (!r.ok) return toast(r.error ?? "Erreur", "info"); toast(active ? "Pop-up activée" : "Pop-up désactivée", active ? "ok" : "info"); void load(); };
  const dup = async (p: Popup) => { const { id: _id, ...rest } = p; await savePopup({ ...rest, name: p.name + " (copie)", active: false, views: 0, clicks: 0 }); toast("Pop-up dupliquée"); void load(); }; // eslint-disable-line @typescript-eslint/no-unused-vars
  const del = async (p: Popup) => { if (!confirm(`Supprimer « ${p.name} » ?`)) return; await deletePopup(p.id); toast("Pop-up supprimée", "info"); void load(); };

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="title text-[24px]">Pop-ups</h1><p className="mt-0.5 text-[13px] text-nuit-400">Messages, collectes et événements affichés sur le site : texte, photo ou vidéo, fréquence, période et public.</p></div>
        <button onClick={() => setPick(true)} className="btn-primary"><Plus className="h-4 w-4" />Nouvelle pop-up</button>
      </div>
      <div className="mb-5 flex gap-6 border-b border-ligne">
        {([["popups", `Pop-ups (${list.length})`], ["reponses", "Réponses reçues"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`relative flex items-center gap-2 pb-3 text-[14px] font-medium ${tab === k ? "text-nuit" : "text-nuit-300"}`}>{l}{k === "reponses" && fresh > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-bordeaux px-1 text-[11px] text-white">{fresh}</span>}{tab === k && <motion.span layoutId="pp-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-nuit" />}</button>
        ))}
      </div>

      {tab === "popups" && (
        <div className="divide-y divide-ligne border border-ligne bg-white">
          {list.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden bg-nuit-50">{p.media_type === "photo" && p.media_url ? <img src={p.media_url} alt="" className="h-full w-full object-cover" /> : p.media_type === "video" ? <Video className="h-5 w-5 text-nuit-300" /> : <ImageIcon className="h-5 w-5 text-nuit-200" />}</div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{p.name}</span><span className="tag !py-0 bg-or/20 normal-case tracking-normal !text-[11px]">{KINDS[p.kind]}</span>{p.form && <span className="tag !py-0 bg-ciel-50 normal-case tracking-normal !text-[11px] text-ciel-700">Formulaire</span>}</div>
                <div className="truncate text-[13px] text-nuit-500">{p.title}</div>
                <div className="mt-0.5 text-[12px] text-nuit-300">{p.frequency === "tous_les_n_jours" ? `Tous les ${p.every_days} jours` : FREQUENCIES[p.frequency]} · {AUDIENCES[p.audience]} · {p.pages.includes("*") ? "toutes les pages" : p.pages.join(", ")}{p.ends_at ? ` · jusqu'au ${fmt(p.ends_at)}` : ""}</div>
              </div>
              <div className="hidden text-center text-[12px] text-nuit-400 sm:block"><div className="text-[16px] font-semibold text-nuit">{p.views}</div>vues</div>
              <div className="hidden text-center text-[12px] text-nuit-400 sm:block"><div className="text-[16px] font-semibold text-nuit">{p.clicks}</div>clics</div>
              <div className="flex items-center gap-2"><Toggle on={p.active} onChange={(v) => toggle(p, v)} /><span className="w-14 text-[12px] text-nuit-400">{p.active ? "Active" : "Inactive"}</span></div>
              <div className="flex">
                {[[Eye, "Aperçu", () => setPrev(p)], [Pencil, "Modifier", () => setEdit(p)], [Copy, "Dupliquer", () => dup(p)], [Trash2, "Supprimer", () => del(p)]].map(([I, l, f]) => { const Ic = I as typeof Eye; return <button key={l as string} title={l as string} aria-label={l as string} onClick={f as () => void} className="grid h-9 w-9 place-items-center hover:bg-nuit-50"><Ic className="h-4 w-4" /></button>; })}
              </div>
            </div>
          ))}
          {!list.length && <div className="p-10 text-center text-[14px] text-nuit-400">Aucune pop-up. <button onClick={() => setPick(true)} className="font-medium text-ciel-600">Créer la première</button></div>}
        </div>
      )}

      {tab === "reponses" && <Responses resp={resp} popups={list} reload={load} />}

      {/* Choix du modèle */}
      <Drawer open={pick} onClose={() => setPick(false)} title="Partir d'un modèle">
        <div className="grid gap-2">
          {TEMPLATES.map((t) => { const x = t.make(); return (
            <button key={t.key} onClick={() => { setPick(false); setEdit(x); }} className="flex items-center gap-4 border border-ligne p-3 text-left transition hover:border-nuit">
              <div className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden bg-nuit-50">{x.media_type === "photo" ? <img src={x.media_url} alt="" className="h-full w-full object-cover" /> : x.media_type === "video" ? <Video className="h-5 w-5 text-nuit-300" /> : <Plus className="h-5 w-5 text-nuit-300" />}</div>
              <div><div className="font-medium">{t.label}</div><div className="text-[13px] text-nuit-400">{t.hint}</div></div>
            </button>
          ); })}
        </div>
      </Drawer>

      {edit && <Editor initial={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); void load(); }} />}
      {prev && <PopupFrame p={prev} open onClose={() => setPrev(null)} onCta={() => undefined} />}
    </>
  );
}

/* ───────── Éditeur avec aperçu en direct ───────── */
function Editor({ initial, onClose, onSaved }: { initial: Partial<Popup>; onClose: () => void; onSaved: () => void }) {
  const [p, setP] = useState<Partial<Popup>>(initial);
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState(false);
  const set = <K extends keyof Popup>(k: K, v: Popup[K]) => setP((x) => ({ ...x, [k]: v }));
  const view = useMemo(() => ({ ...TEMPLATES.at(-1)!.make(), id: "apercu", ...p }) as Popup, [p]);
  const pages = p.pages ?? ["*"];
  const togglePage = (k: string) => set("pages", k === "*" ? ["*"] : pages.includes(k) ? (pages.filter((x) => x !== k).length ? pages.filter((x) => x !== k) : ["*"]) : [...pages.filter((x) => x !== "*"), k]);
  const fields = p.form_fields ?? [];
  const setField = (i: number, f: Partial<PopupField>) => set("form_fields", fields.map((x, j) => (j === i ? { ...x, ...f } : x)));

  const save = async () => {
    if (!p.name?.trim() || !p.title?.trim()) return toast("Indiquez au moins un nom et un titre.", "info");
    setBusy(true);
    const r = await savePopup(p);
    setBusy(false);
    if (!r.ok) return toast("Enregistrement refusé : " + (r.error ?? ""), "info");
    toast(p.active ? "Pop-up enregistrée et en ligne" : "Pop-up enregistrée (inactive)");
    onSaved();
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) return toast("Fichier trop lourd (50 Mo maximum).", "info");
    setUp(true);
    const url = await upload(f, "medias");
    setUp(false);
    if (!url) return toast("Envoi impossible. Vérifiez que vous êtes connecté en administrateur.", "info");
    setP((x) => ({ ...x, media_url: url, media_type: f.type.startsWith("video") ? "video" : "photo" }));
  };

  return (
    <Drawer open onClose={onClose} title={p.id ? `Modifier « ${p.name} »` : "Nouvelle pop-up"} width={1080}>
      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <section className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Row label="Nom interne"><input value={p.name ?? ""} onChange={(e) => set("name", e.target.value)} className="input" placeholder="Ex. Collecte hiver 2026" /></Row>
              <Row label="Type"><select value={p.kind} onChange={(e) => set("kind", e.target.value as Popup["kind"])} className="input">{Object.entries(KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Row>
            </div>
            <Row label="Titre"><input value={p.title ?? ""} onChange={(e) => set("title", e.target.value)} className="input" placeholder="Ex. C'est l'hiver : faites un don de vêtements" /></Row>
            <Row label="Texte"><textarea rows={4} value={p.body ?? ""} onChange={(e) => set("body", e.target.value)} className="input" /></Row>
          </section>

          <section className="space-y-3 border-t border-ligne pt-5">
            <div className="label">Média</div>
            <div className="grid grid-cols-3 border border-ligne">{(["aucun", "photo", "video"] as const).map((m) => <button key={m} type="button" onClick={() => set("media_type", m)} className={`py-2.5 text-[13px] font-medium ${p.media_type === m ? "bg-nuit text-white" : "text-nuit-400"}`}>{m === "aucun" ? "Texte seul" : m === "photo" ? "Photo" : "Vidéo"}</button>)}</div>
            {p.media_type !== "aucun" && (
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center gap-3 border border-dashed border-nuit-200 p-3 text-[14px] text-nuit-500 hover:border-nuit">
                  <Upload className="h-5 w-5 text-nuit-300" /><span className="flex-1">{up ? "Envoi en cours…" : p.media_type === "photo" ? "Importer une photo depuis l'ordinateur ou le téléphone" : "Importer une vidéo (MP4, 50 Mo maximum)"}</span>
                  <input type="file" accept={p.media_type === "photo" ? "image/*" : "video/*"} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                </label>
                <input value={p.media_url ?? ""} onChange={(e) => set("media_url", e.target.value)} className="input" placeholder={p.media_type === "video" ? "ou un lien YouTube, Vimeo ou MP4" : "ou un lien vers une image"} />
              </div>
            )}
          </section>

          <section className="space-y-4 border-t border-ligne pt-5">
            <div className="flex items-center justify-between gap-4"><div><div className="font-medium">Formulaire de réponse</div><div className="text-[13px] text-nuit-400">Pour un don, une inscription : les réponses et les photos arrivent dans « Réponses reçues ».</div></div><Toggle on={!!p.form} onChange={(v) => set("form", v)} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Row label="Texte du bouton"><input value={p.cta_label ?? ""} onChange={(e) => set("cta_label", e.target.value)} className="input" placeholder="Ex. Je fais un don" /></Row>
              {!p.form && <Row label="Le bouton mène vers" hint="Une page du site (/evenements) ou un lien complet"><input value={p.cta_url ?? ""} onChange={(e) => set("cta_url", e.target.value)} className="input" placeholder="/evenements" /></Row>}
            </div>
            {p.form && (
              <div className="space-y-2">
                {fields.map((f, i) => (
                  <div key={i} className="grid grid-cols-[1fr_120px_auto_auto] items-center gap-2 border border-ligne p-2">
                    <input value={f.label} onChange={(e) => setField(i, { label: e.target.value, name: f.name || e.target.value.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "_").slice(0, 30) })} className="input !py-2" placeholder="Question" />
                    <select value={f.type} onChange={(e) => setField(i, { type: e.target.value as PopupField["type"] })} className="input !py-2 text-[13px]"><option value="text">Ligne</option><option value="textarea">Paragraphe</option><option value="select">Liste</option></select>
                    <label className="flex items-center gap-1 text-[12px] text-nuit-400"><input type="checkbox" checked={!!f.required} onChange={(e) => setField(i, { required: e.target.checked })} />Obligatoire</label>
                    <button type="button" onClick={() => set("form_fields", fields.filter((_, j) => j !== i))} className="grid h-8 w-8 place-items-center text-nuit-300 hover:text-bordeaux" aria-label="Retirer"><X className="h-4 w-4" /></button>
                    {f.type === "select" && <input value={(f.options ?? []).join(", ")} onChange={(e) => setField(i, { options: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} className="input col-span-4 !py-2 text-[13px]" placeholder="Choix séparés par des virgules" />}
                  </div>
                ))}
                <button type="button" onClick={() => set("form_fields", [...fields, { name: "q" + (fields.length + 1), label: "", type: "text" }])} className="btn-ghost btn-sm"><Plus className="h-4 w-4" />Ajouter une question</button>
                <p className="text-[12px] text-nuit-300">Un champ « Ajouter une photo » est toujours proposé à la fin du formulaire.</p>
              </div>
            )}
          </section>

          <section className="space-y-4 border-t border-ligne pt-5">
            <div className="font-medium">Quand et à qui</div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Row label="Fréquence pour une même personne"><select value={p.frequency} onChange={(e) => set("frequency", e.target.value as Popup["frequency"])} className="input">{Object.entries(FREQUENCIES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Row>
              {p.frequency === "tous_les_n_jours" ? <Row label="Nombre de jours"><input type="number" min={1} max={90} value={p.every_days ?? 3} onChange={(e) => set("every_days", Math.max(1, Math.min(90, +e.target.value)))} className="input" /></Row>
                : <Row label="Public"><select value={p.audience} onChange={(e) => set("audience", e.target.value as Popup["audience"])} className="input">{Object.entries(AUDIENCES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Row>}
              {p.frequency === "tous_les_n_jours" && <Row label="Public"><select value={p.audience} onChange={(e) => set("audience", e.target.value as Popup["audience"])} className="input">{Object.entries(AUDIENCES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Row>}
              <Row label="Apparaît après" hint="Secondes passées sur la page"><input type="number" min={0} max={120} value={p.delay_sec ?? 4} onChange={(e) => set("delay_sec", Math.max(0, Math.min(120, +e.target.value)))} className="input" /></Row>
              <Row label="Début (facultatif)"><input type="datetime-local" value={local(p.starts_at ?? null)} onChange={(e) => set("starts_at", e.target.value ? new Date(e.target.value).toISOString() : null)} className="input" /></Row>
              <Row label="Fin (facultatif)"><input type="datetime-local" value={local(p.ends_at ?? null)} onChange={(e) => set("ends_at", e.target.value ? new Date(e.target.value).toISOString() : null)} className="input" /></Row>
              <Row label="Forme"><select value={p.position} onChange={(e) => set("position", e.target.value as Popup["position"])} className="input"><option value="centre">Fenêtre au centre</option><option value="bas">Bandeau en bas (sans formulaire)</option></select></Row>
              <Row label="Priorité" hint="La plus haute passe en premier"><input type="number" value={p.priority ?? 0} onChange={(e) => set("priority", +e.target.value)} className="input" /></Row>
            </div>
            <Row label="Pages">
              <div className="flex flex-wrap gap-1.5">{PAGES.map(([k, l]) => <button key={k} type="button" onClick={() => togglePage(k)} className={`chip !text-[12px] ${pages.includes(k) ? "chip-on" : "chip-off"}`}>{l}</button>)}</div>
            </Row>
          </section>

          <div className="sticky bottom-0 -mx-6 flex items-center gap-3 border-t border-ligne bg-white px-6 py-4">
            <label className="flex items-center gap-2 text-[14px]"><Toggle on={!!p.active} onChange={(v) => set("active", v)} />{p.active ? "En ligne après enregistrement" : "Inactive"}</label>
            <div className="flex-1" />
            <button onClick={onClose} className="btn-ghost">Annuler</button>
            <button disabled={busy} onClick={save} className="btn-primary">{busy ? "Enregistrement…" : "Enregistrer"}</button>
          </div>
        </div>

        <div className="lg:sticky lg:top-0 lg:self-start">
          <div className="label">Aperçu</div>
          <div className="bg-nuit-50 p-4"><PopupCard p={view} onClose={() => undefined} onCta={() => undefined} preview /></div>
          <p className="mt-2 text-[12px] text-nuit-300">L'aperçu se met à jour pendant que vous écrivez. Cliquez sur le bouton pour voir le formulaire.</p>
        </div>
      </div>
    </Drawer>
  );
}

/* ───────── Réponses reçues ───────── */
function Responses({ resp, popups, reload }: { resp: PopupResponse[]; popups: Popup[]; reload: () => void }) {
  const [f, setF] = useState<"tous" | PopupResponse["status"]>("nouveau");
  const name = (id: string) => popups.find((p) => p.id === id)?.name ?? "Pop-up supprimée";
  const label = (id: string, k: string) => popups.find((p) => p.id === id)?.form_fields.find((x) => x.name === k)?.label ?? k;
  const rows = resp.filter((r) => f === "tous" || r.status === f);
  const exportCsv = () => {
    const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r.answers))));
    const esc = (v: string) => `"${(v ?? "").replace(/"/g, '""')}"`;
    const csv = [["Date", "Pop-up", "Statut", ...keys, "Photo"].map(esc).join(";"), ...rows.map((r) => [fmt(r.created_at), name(r.popup_id), r.status, ...keys.map((k) => r.answers[k] ?? ""), r.photo_url ?? ""].map(esc).join(";"))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = "reponses-popups.csv"; a.click();
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([["nouveau", "À traiter"], ["traite", "Traitées"], ["archive", "Archivées"], ["tous", "Toutes"]] as const).map(([k, l]) => <button key={k} onClick={() => setF(k)} className={`chip !text-[13px] ${f === k ? "chip-on" : "chip-off"}`}>{l} ({k === "tous" ? resp.length : resp.filter((r) => r.status === k).length})</button>)}
        <button onClick={exportCsv} className="btn-ghost btn-sm ml-auto">Exporter (CSV)</button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((r) => (
          <div key={r.id} className="border border-ligne bg-white p-4">
            <div className="flex items-start gap-3">
              {r.photo_url ? <a href={r.photo_url} target="_blank" rel="noreferrer"><img src={r.photo_url} alt="" className="h-20 w-20 object-cover" /></a> : <div className="grid h-20 w-20 place-items-center bg-nuit-50"><Inbox className="h-5 w-5 text-nuit-200" /></div>}
              <div className="min-w-0 flex-1"><div className="font-medium">{name(r.popup_id)}</div><div className="text-[12px] text-nuit-300">{fmt(r.created_at)}</div></div>
              <select value={r.status} onChange={async (e) => { await setResponseStatus(r.id, e.target.value as PopupResponse["status"]); reload(); }} className="input !w-auto !py-1.5 text-[12px]"><option value="nouveau">À traiter</option><option value="traite">Traitée</option><option value="archive">Archivée</option></select>
            </div>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">{Object.entries(r.answers).map(([k, v]) => <Fragment key={k}><dt className="text-nuit-400">{label(r.popup_id, k)}</dt><dd className="whitespace-pre-line">{v}</dd></Fragment>)}</dl>
          </div>
        ))}
        {!rows.length && <div className="border border-dashed border-nuit-200 p-8 text-center text-[14px] text-nuit-400 md:col-span-2">Aucune réponse ici.</div>}
      </div>
    </div>
  );
}
