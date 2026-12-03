import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Heart, MapPin, Plus, Search, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import { Avatar, PageHeader, Verified, rise, stagger } from "../components/ui";
import { CATEGORY_NAMES, LISTINGS } from "../data/mock";

const TYPES = ["Tout", "Prestations", "Produits", "Location", "Sur devis"];

export default function Marketplace({ bare = false }: { bare?: boolean }) {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState<string | null>(params.get("cat") || null);
  const [type, setType] = useState("Tout");
  const [fav, setFav] = useState<Set<string>>(new Set());

  const list = useMemo(() => {
    const r = LISTINGS.filter((l) => (!cat || l.category === cat || cat.toLowerCase().includes(l.category.toLowerCase().slice(0, 5))) && (!q || (l.title + l.seller + l.category).toLowerCase().includes(q.toLowerCase())));
    return r.length ? r : LISTINGS;
  }, [q, cat]);

  return (
    <>
      {!bare && (
        <PageHeader eyebrow="Marketplace" title="Trouvez le bon talent." subtitle="Prestations, produits, locations et devis — avec des avis issus d'interactions vérifiées." action={<button className="btn-primary"><Plus className="h-4 w-4" /> Publier une annonce</button>} />
      )}

      <div className="flex flex-col gap-2 rounded-[24px] bg-white p-2 shadow-soft ring-1 ring-nuit/[.06] sm:flex-row sm:rounded-full">
        <div className="flex flex-1 items-center gap-3 px-4"><Search className="h-5 w-5 text-nuit-300" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Que recherchez-vous ?" className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-nuit-300" /></div>
        <div className="flex items-center gap-2 rounded-full bg-ivoire px-5 py-3 text-[14px] font-semibold"><MapPin className="h-4 w-4 text-bordeaux" /> Dijon · 25 km</div>
        <button className="btn-primary !py-3"><SlidersHorizontal className="h-4 w-4" /> Filtres</button>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {TYPES.map((t) => <button key={t} onClick={() => setType(t)} className={`chip ${type === t ? "chip-on" : "chip-off"}`}>{t}</button>)}
        <span className="mx-1 w-px shrink-0 bg-nuit/10" />
        {CATEGORY_NAMES.map((c) => <button key={c} onClick={() => setCat(cat === c ? null : c)} className={`chip ${cat === c ? "bg-bordeaux text-white" : "chip-off"}`}>{c}</button>)}
      </div>

      {!bare && (
        <div className="mt-6 flex items-center gap-4 rounded-[22px] bg-nuit p-5 text-white">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10"><Sparkles className="h-5 w-5 text-or" strokeWidth={1.8} /></span>
          <p className="flex-1 text-[14px] text-white/75"><b className="text-white">Assistant KOINÉO</b> — décrivez votre besoin en une phrase, nous rédigeons l'annonce et suggérons des prestataires.</p>
          <button className="btn hidden bg-white !py-2.5 text-nuit sm:inline-flex">Essayer</button>
        </div>
      )}

      <motion.div variants={stagger} initial="hidden" animate="show" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((l) => (
          <motion.article variants={rise} key={l.id} className="card card-hover group overflow-hidden">
            <div className="zoom-img relative aspect-[4/3] overflow-hidden">
              <img src={l.photo} alt={l.title} loading="lazy" className="img-cover" />
              {l.tag && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[12px] font-bold">{l.tag}</span>}
              <button onClick={() => setFav((s) => { const n = new Set(s); n.has(l.id) ? n.delete(l.id) : n.add(l.id); return n; })} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white transition active:scale-90" aria-label="Favori">
                <motion.span animate={{ scale: fav.has(l.id) ? [1, 1.35, 1] : 1 }} transition={{ duration: 0.35 }}><Heart className={`h-4 w-4 ${fav.has(l.id) ? "fill-bordeaux text-bordeaux" : "text-nuit"}`} /></motion.span>
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between text-[13px] text-nuit-300">
                <span className="flex items-center gap-2"><Avatar src={l.sellerPhoto} name={l.seller} size={24} /> {l.seller} {l.verified && <Verified />}</span>
                <span>{l.city}</span>
              </div>
              <h3 className="mt-2.5 line-clamp-2 min-h-[46px] text-[16px] font-bold leading-snug">{l.title}</h3>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1 text-[14px] font-semibold"><Star className="h-4 w-4 fill-or text-or" /> {l.rating} <span className="font-normal text-nuit-300">({l.reviews})</span></span>
                <span className="text-[16px] font-bold">{l.price}<span className="text-[12px] font-medium text-nuit-300"> {l.unit}</span></span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-nuit/[.06] pt-4">
                <button className="btn-ghost !py-2.5 text-[13px]">Contacter</button>
                <button className="btn-primary !py-2.5 text-[13px]">Devis</button>
              </div>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </>
  );
}
