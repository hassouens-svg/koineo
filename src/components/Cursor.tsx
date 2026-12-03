import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/** Curseur personnalisé (souris uniquement) : point + anneau qui s'agrandit sur les éléments cliquables,
 *  et étiquette contextuelle via data-cursor="Voir". */
export default function Cursor() {
  const [enabled] = useState(() => typeof window !== "undefined" && matchMedia("(pointer: fine)").matches && !/[?&]nocursor/.test(location.search));
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 });
  const [mode, setMode] = useState<"idle" | "hover" | "label" | "dark">("idle");
  const [label, setLabel] = useState("");
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      const t = e.target as HTMLElement;
      const l = t.closest<HTMLElement>("[data-cursor]");
      if (l) { setMode("label"); setLabel(l.dataset.cursor || ""); return; }
      if (t.closest("a,button,[role=button],label,select,.leaflet-marker-icon")) setMode("hover");
      else setMode("idle");
    };
    const d = () => setDown(true), u = () => setDown(false);
    const leave = () => { x.set(-100); y.set(-100); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", d); window.addEventListener("pointerup", u);
    document.addEventListener("mouseleave", leave);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", d); window.removeEventListener("pointerup", u); document.removeEventListener("mouseleave", leave); document.documentElement.classList.remove("has-cursor"); };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = mode === "label" ? 78 : mode === "hover" ? 46 : 30;
  return (
    <>
      <motion.div className="pointer-events-none fixed left-0 top-0 z-[2000] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bordeaux" style={{ x, y }} animate={{ opacity: mode === "label" ? 0 : 1 }} />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[1999] grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[11px] font-semibold uppercase tracking-[.12em] text-white"
        style={{ x: rx, y: ry }}
        animate={{ width: size, height: size, scale: down ? 0.85 : 1, backgroundColor: mode === "label" ? "rgba(24,43,69,.92)" : mode === "hover" ? "rgba(78,149,207,.12)" : "rgba(0,0,0,0)", borderColor: mode === "label" ? "rgba(24,43,69,0)" : "rgba(78,149,207,.65)" }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
      >
        <span className="absolute inset-0 rounded-full border" style={{ borderColor: "inherit" }} />
        {mode === "label" && <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>{label}</motion.span>}
      </motion.div>
    </>
  );
}
