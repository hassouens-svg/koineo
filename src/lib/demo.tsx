/* Outils d'interaction partagés : messages de confirmation, formulaires en panneau,
   choix mémorisés (favoris, participations, groupes…) et accès réservé aux membres. */
import { AnimatePresence, motion } from "framer-motion";
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Info } from "lucide-react";
import { Drawer } from "../components/ui";
import { useSession } from "./session";

/* ───── Messages de confirmation ───── */
type T = { id: number; msg: string; kind: "ok" | "info" | "error" };
let toasts: T[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function toast(msg: string, kind: T["kind"] = "ok") {
  const t = { id: Date.now() + Math.random(), msg, kind };
  toasts = [...toasts, t]; emit();
  setTimeout(() => { toasts = toasts.filter((x) => x.id !== t.id); emit(); }, kind === "error" ? 6000 : 3200);
}
export function Toaster() {
  const list = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[76px] z-[3500] flex flex-col items-center gap-2 px-4 md:bottom-6">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} className="pointer-events-auto flex max-w-md items-center gap-3 bg-nuit px-4 py-3 text-[14px] text-white shadow-bar">
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${t.kind === "ok" ? "bg-ciel" : t.kind === "error" ? "bg-bordeaux" : "bg-white/15"}`}>{t.kind === "ok" ? <Check className="h-3.5 w-3.5" /> : <Info className="h-3.5 w-3.5" />}</span>
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ───── Choix mémorisés dans le navigateur (mode démo) ───── */
const memo: Record<string, string[]> = {};
// Quelques choix déjà faits, pour que le compte de démonstration ne soit pas vide.
const SEED: Record<string, string[]> = { fav: ["l1", "l2", "l3", "l4"], "follow-pro": ["p1", "p2", "p3"], events: ["e2"], "assoc-skills": ["Marketing", "Vente", "Partenariats"], "assoc-interest": ["a5"] };
const msubs = new Set<() => void>();
function read(name: string) {
  if (!(name in memo)) { try { const raw = localStorage.getItem("koineo-" + name); memo[name] = raw ? JSON.parse(raw) : [...(SEED[name] ?? [])]; } catch { memo[name] = [...(SEED[name] ?? [])]; } }
  return memo[name];
}
function write(name: string, v: string[]) { memo[name] = v; try { localStorage.setItem("koineo-" + name, JSON.stringify(v)); } catch { /* ignore */ } msubs.forEach((f) => f()); }
/** Ensemble mémorisé : favoris, participations, groupes rejoints… */
export function useSet(name: string) {
  const list = useSyncExternalStore((f) => { msubs.add(f); return () => msubs.delete(f); }, () => read(name));
  return {
    list,
    has: (id: string) => list.includes(id),
    toggle: (id: string) => { const on = !list.includes(id); write(name, on ? [...list, id] : list.filter((x) => x !== id)); return on; },
    add: (id: string) => { if (!list.includes(id)) write(name, [...list, id]); },
  };
}

/** Exécute l'action si le visiteur est connecté, sinon l'envoie vers la connexion. */
export function useGate() {
  const s = useSession();
  const nav = useNavigate();
  return (fn: () => void) => (s ? fn() : nav("/connexion"));
}

/* ───── Formulaire en panneau latéral ───── */
export type Field = { name: string; label: string; type?: "text" | "textarea" | "select" | "date" | "file" | "email"; options?: string[]; placeholder?: string; required?: boolean; value?: string };
export function FormDrawer({ open, onClose, title, intro, fields, submit = "Envoyer", done, onDone, children }: {
  open: boolean; onClose: () => void; title: string; intro?: ReactNode; fields: Field[]; submit?: string; done: string; onDone?: (v: Record<string, string>) => void; children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const go = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    setBusy(true);
    setTimeout(() => { setBusy(false); onDone?.(v); onClose(); toast(done); }, 450);
  };
  return (
    <Drawer open={open} onClose={onClose} title={title}>
      {intro && <div className="mb-5 text-[14px] leading-relaxed text-nuit-400">{intro}</div>}
      {children}
      <form onSubmit={go} className="space-y-4">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="label">{f.label}</label>
            {f.type === "textarea" ? <textarea name={f.name} rows={4} required={f.required} defaultValue={f.value} placeholder={f.placeholder} className="input resize-none" />
              : f.type === "select" ? <select name={f.name} defaultValue={f.value} className="input">{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                : <input name={f.name} type={f.type ?? "text"} required={f.required} defaultValue={f.value} placeholder={f.placeholder} className="input" />}
          </div>
        ))}
        <button disabled={busy} className="btn-primary w-full disabled:opacity-70">{busy ? "Envoi…" : submit}</button>
      </form>
    </Drawer>
  );
}

/** Raccourci : un formulaire ouvert par un état local. */
export function useDrawer<T = string>() {
  const [open, setOpen] = useState<T | null>(null);
  return { open, show: (v: T) => setOpen(v), close: () => setOpen(null) };
}
