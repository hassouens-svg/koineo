import { motion } from "framer-motion";
import { LogoMark } from "./Logo";

/** Écran d'ouverture : le symbole s'assemble, puis le nom se révèle lettre par lettre. */
export default function Splash() {
  return (
    <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-ivoire" exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>
      <motion.div className="flex flex-col items-center" exit={{ scale: 0.92, opacity: 0 }} transition={{ duration: 0.5 }}>
        <LogoMark size={132} animate />
        <div className="mt-7 flex overflow-hidden text-[40px] font-extrabold tracking-[.16em] text-nuit">
          {"KOINÉO".split("").map((l, i) => (
            <motion.span key={i} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 1.1 + i * 0.06, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>{l}</motion.span>
          ))}
        </div>
        <motion.p className="mt-2 text-[15px] font-medium text-nuit-300" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 0.6 }}>
          L'écosystème qui nous connecte.
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
