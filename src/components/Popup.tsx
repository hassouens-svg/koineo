/* Affichage des pop-ups : la même vue sert sur le site et dans l'aperçu de l'administration. */
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Camera, Check, X } from "lucide-react";
import { useSession } from "../lib/session";
import { eligible, embedUrl, hit, listPopups, markSeen, respond, type Popup } from "../lib/popups";

function Media({ p, small }: { p: Popup; small?: boolean }) {
  if (p.media_type === "aucun" || !p.media_url) return null;
  const h = small ? "h-28" : "aspect-[16/9] max-h-[38vh]";
  if (p.media_type === "photo") return <img src={p.media_url} alt="" className={`w-full object-cover ${h}`} />;
  const e = embedUrl(p.media_url);
  return e ? <iframe src={e} title={p.title} className={`w-full ${small ? "h-28" : "aspect-video"}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    : <video src={p.media_url} className={`w-full bg-black object-cover ${h}`} controls playsInline autoPlay muted loop />;
}

/** Contenu d'une pop-up (titre, texte, média, bouton ou formulaire). */
export function PopupCard({ p, onClose, onCta, preview = false }: { p: Popup; onClose: () => void; onCta?: () => void; preview?: boolean }) {
  const s = useSession();
  const [step, setStep] = useState<"intro" | "form" | "done">("intro");
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => setStep("intro"), [p.id, p.form]);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (preview) return setStep("done");
    setBusy(true);
    const v = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    delete v.photo;
    const ok = await respond(p.id, v, photo, s?.demo ? undefined : s?.id);
    setBusy(false);
    if (ok) setStep("done");
  };
  if (p.position === "bas" && !p.form) {
    return (
      <div className="flex items-center gap-4 bg-nuit p-4 text-white shadow-bar sm:p-5">
        <div className="min-w-0 flex-1"><div className="text-[15px] font-semibold">{p.title || "Titre de la pop-up"}</div>{p.body && <div className="mt-0.5 line-clamp-2 text-[13px] text-white/70">{p.body}</div>}</div>
        {p.cta_label && <button onClick={onCta} className="btn-accent btn-sm shrink-0">{p.cta_label}</button>}
        <button onClick={onClose} className="grid h-8 w-8 shrink-0 place-items-center text-white/70 hover:text-white" aria-label="Fermer"><X className="h-5 w-5" /></button>
      </div>
    );
  }
  return (
    <div className="relative flex max-h-[88dvh] w-full flex-col overflow-hidden bg-white shadow-bar">
      <button onClick={onClose} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-nuit shadow-soft hover:bg-white" aria-label="Fermer"><X className="h-5 w-5" /></button>
      {step !== "form" && <Media p={p} />}
      <div className="overflow-y-auto p-5 sm:p-7">
        {step === "intro" && (
          <>
            <h2 className="pr-8 text-[21px] font-semibold leading-tight sm:text-[24px]">{p.title || "Titre de la pop-up"}</h2>
            {p.body && <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-nuit-500">{p.body}</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              {p.form ? <button onClick={() => { setStep("form"); onCta?.(); }} className="btn-primary flex-1 sm:flex-none">{p.cta_label || "Répondre"}<ArrowRight className="h-4 w-4" /></button>
                : p.cta_label && <button onClick={onCta} className="btn-primary flex-1 sm:flex-none">{p.cta_label}<ArrowRight className="h-4 w-4" /></button>}
              <button onClick={onClose} className="btn-ghost">Plus tard</button>
            </div>
          </>
        )}
        {step === "form" && (
          <form onSubmit={send} className="space-y-3.5">
            <h2 className="pr-8 text-[19px] font-semibold leading-tight">{p.title}</h2>
            {p.form_fields.map((f) => (
              <div key={f.name}>
                <label className="label">{f.label}{f.required && " *"}</label>
                {f.type === "textarea" ? <textarea name={f.name} required={f.required} rows={3} placeholder={f.placeholder} className="input" />
                  : f.type === "select" ? <select name={f.name} required={f.required} className="input">{(f.options ?? []).map((o) => <option key={o}>{o}</option>)}</select>
                    : <input name={f.name} required={f.required} placeholder={f.placeholder} className="input" />}
              </div>
            ))}
            <label className="flex cursor-pointer items-center gap-3 border border-dashed border-nuit-200 p-3 text-[14px] text-nuit-500 hover:border-nuit">
              {photo ? <img src={URL.createObjectURL(photo)} alt="" className="h-12 w-12 object-cover" /> : <Camera className="h-5 w-5 text-nuit-300" />}
              <span className="flex-1">{photo ? photo.name : "Ajouter une photo (facultatif)"}</span>
              <input type="file" name="photo" accept="image/*" capture="environment" className="hidden" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
            </label>
            <button disabled={busy} className="btn-primary w-full">{busy ? "Envoi…" : "Envoyer"}</button>
          </form>
        )}
        {step === "done" && (
          <div className="py-4 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-ciel text-white"><Check className="h-6 w-6" /></span>
            <div className="mt-3 text-[18px] font-semibold">Merci, c'est bien reçu.</div>
            <p className="mt-1 text-[14px] text-nuit-400">L'équipe KOINÉO vous recontacte rapidement.</p>
            <button onClick={onClose} className="btn-ghost mt-5">Fermer</button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Place la pop-up à l'écran : fenêtre centrée ou bandeau en bas. */
export function PopupFrame({ p, open, onClose, onCta }: { p: Popup; open: boolean; onClose: () => void; onCta?: () => void }) {
  return (
    <AnimatePresence>
      {open && (p.position === "bas" && !p.form ? (
        <motion.div key="b" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} className="fixed inset-x-3 bottom-[72px] z-[950] mx-auto max-w-2xl md:bottom-5">
          <PopupCard p={p} onClose={onClose} onCta={onCta} />
        </motion.div>
      ) : (
        <motion.div key="c" className="fixed inset-0 z-[950] grid place-items-end bg-nuit-950/50 p-0 sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="w-full sm:max-w-[480px]" onClick={(e) => e.stopPropagation()}>
            <PopupCard p={p} onClose={onClose} onCta={onCta} />
          </motion.div>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

/** Sur le site : choisit la pop-up à montrer selon la page, le public, la période et la fréquence. */
export default function PopupHost() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const s = useSession();
  const [all, setAll] = useState<Popup[]>([]);
  const [cur, setCur] = useState<Popup | null>(null);
  useEffect(() => { void listPopups().then(setAll).catch(() => setAll([])); }, [s?.id]);
  useEffect(() => {
    if (cur || pathname.startsWith("/admin") || pathname.startsWith("/connexion") || pathname.startsWith("/inscription")) return;
    if (new URLSearchParams(location.search).has("nosplash") && !new URLSearchParams(location.search).has("popups")) return;
    const role = !s ? "visiteur" : s.role === "admin" ? "admin" : s.role === "pro" ? "pro" : "membre";
    const p = all.find((x) => eligible(x, pathname, role));
    if (!p) return;
    const t = setTimeout(() => { setCur(p); markSeen(p.id); void hit(p.id, "view"); }, p.delay_sec * 1000);
    return () => clearTimeout(t);
  }, [all, pathname, s, cur]);
  if (!cur) return null;
  const close = () => setCur(null);
  return (
    <PopupFrame p={cur} open onClose={close} onCta={() => {
      void hit(cur.id, "click");
      if (!cur.form && cur.cta_url) { close(); if (/^https?:/.test(cur.cta_url)) window.open(cur.cta_url, "_blank"); else nav(cur.cta_url); }
    }} />
  );
}
