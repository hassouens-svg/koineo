import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { BadgeCheck } from "lucide-react";

export function Avatar({ src, name, size = 44, ring = false, className = "" }: { src?: string; name: string; size?: number; ring?: boolean; className?: string }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-nuit font-bold text-white ${ring ? "ring-[3px] ring-white" : ""} ${className}`} style={{ width: size, height: size, fontSize: size * 0.34 }}>
      {src ? <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" /> : initials}
    </span>
  );
}

export function Verified({ className = "" }: { className?: string }) {
  return <BadgeCheck className={`h-[17px] w-[17px] shrink-0 fill-or text-white ${className}`} aria-label="Vérifié" />;
}

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: ReactNode; subtitle?: string; action?: ReactNode }) {
  return (
    <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className="h-display mt-2 text-[32px] leading-[1.05] sm:text-[44px]">{title}</h1>
        {subtitle && <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-nuit-300">{subtitle}</p>}
      </div>
      {action}
    </motion.header>
  );
}

export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const rise = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } } };

/** Apparition au défilement */
export function Reveal({ children, delay = 0, className = "", y = 28 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}

/** Compteur qui s'anime à l'apparition */
export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 50, damping: 20 });
  useEffect(() => { if (inView) mv.set(to); }, [inView, mv, to]);
  useEffect(() => spring.on("change", (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("fr-FR") + suffix; }), [spring, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

export function Section({ title, action, children, className = "mt-12" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="mb-5 flex items-end justify-between">
        <h2 className="h-display text-[22px] sm:text-[26px]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
