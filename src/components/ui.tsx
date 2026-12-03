import { AnimatePresence, motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, ChevronRight, Star, X } from "lucide-react";

export const ease = [0.2, 0.8, 0.2, 1] as const;

export function Avatar({ src, name, size = 44, ring = false, className = "" }: { src?: string; name: string; size?: number; ring?: boolean; className?: string }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-nuit font-semibold text-white ${ring ? "ring-2 ring-white" : ""} ${className}`} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {src ? <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" /> : initials}
    </span>
  );
}

export function Verified({ className = "" }: { className?: string }) {
  return <BadgeCheck className={`h-4 w-4 shrink-0 fill-ciel text-white ${className}`} aria-label="Vérifié" />;
}

export function Stars({ value, reviews }: { value: number; reviews?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-medium">
      <Star className="h-3.5 w-3.5 fill-or text-or" /> {value.toFixed(1).replace(".", ",")}
      {reviews !== undefined && <span className="font-normal text-nuit-300">({reviews})</span>}
    </span>
  );
}

/** Met à jour --mx / --my pour la lueur qui suit la souris */
export function spot(e: MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** Bouton « magnétique » : suit légèrement la souris */
export function Magnetic({ children, className = "", strength = 0.3 }: { children: ReactNode; className?: string; strength?: number }) {
  const x = useSpring(0, { stiffness: 220, damping: 16 });
  const y = useSpring(0, { stiffness: 220, damping: 16 });
  return (
    <motion.span
      className={`inline-block ${className}`}
      style={{ x, y }}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength); }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.span>
  );
}

/** Titre de section avec trait qui se dessine (style « Top catégories ») */
export function SectionTitle({ eyebrow, title, action, light = false, className = "" }: { eyebrow?: string; title: ReactNode; action?: ReactNode; light?: boolean; className?: string }) {
  return (
    <div className={`mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 ${className}`}>
      <div className="min-w-0">
        {eyebrow && <div className={`eyebrow mb-2 ${light ? "!text-ciel-300" : ""}`}>{eyebrow}</div>}
        <h2 className={`title text-[26px] leading-tight sm:text-[32px] ${light ? "!text-white" : ""}`}>{title}</h2>
        <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: 0.15 }} className="mt-3 h-[3px] w-14 origin-left bg-bordeaux" />
      </div>
      {action}
    </div>
  );
}

export function MoreLink({ to, children = "Tout voir" }: { to: string; children?: ReactNode }) {
  return <Link to={to} className="link group shrink-0">{children} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>;
}

/** Bandeau de titre des pages intérieures */
export function PageTop({ crumbs, title, subtitle, action, children }: { crumbs?: [string, string?][]; title: ReactNode; subtitle?: ReactNode; action?: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-b border-ligne bg-nuit-50/60">
      <div className="wrap py-8 sm:py-10">
        {crumbs && (
          <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-[12px] text-nuit-300">
            <Link to="/" className="hover:text-nuit">Accueil</Link>
            {crumbs.map(([l, to]) => (
              <span key={l} className="flex items-center gap-1.5"><ChevronRight className="h-3 w-3" />{to ? <Link to={to} className="hover:text-nuit">{l}</Link> : <span className="text-nuit-500">{l}</span>}</span>
            ))}
          </nav>
        )}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <h1 className="title text-[28px] leading-tight sm:text-[36px]">{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-[15px] text-nuit-400">{subtitle}</p>}
          </motion.div>
          {action}
        </div>
        {children}
      </div>
    </div>
  );
}

export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
export const rise = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } };

export function Reveal({ children, delay = 0, className = "", y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.75, delay, ease }}>
      {children}
    </motion.div>
  );
}

export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 50, damping: 20 });
  useEffect(() => { if (inView) mv.set(to); }, [inView, mv, to]);
  useEffect(() => spring.on("change", (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("fr-FR") + suffix; }), [spring, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-ciel" : "bg-nuit-200"}`} role="switch" aria-checked={on}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow ${on ? "right-[3px]" : "left-[3px]"}`} />
    </button>
  );
}

export function Drawer({ open, onClose, title, children, width = 520 }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; width?: number }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[900] bg-nuit-950/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside className="fixed inset-y-0 right-0 z-[901] flex w-full flex-col bg-white shadow-bar" style={{ maxWidth: width }} initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}>
            <div className="flex items-center justify-between border-b border-ligne px-6 py-4">
              <div className="font-semibold">{title}</div>
              <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded hover:bg-nuit-50" aria-label="Fermer"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="rounded-lg border border-dashed border-nuit-200 p-10 text-center"><div className="font-medium">{title}</div>{children && <div className="mt-1 text-[14px] text-nuit-300">{children}</div>}</div>;
}
