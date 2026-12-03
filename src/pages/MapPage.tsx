import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Bookmark, ChevronLeft, Eye, EyeOff, LocateFixed, MessageCircle, Minus, Plus, Search, ShieldCheck, SlidersHorizontal, UserPlus, X } from "lucide-react";
import { CENTER, KIND_META, MAP_ITEMS, type MapItem, type MapKind } from "../data/mock";
import { Avatar, Verified } from "../components/ui";
import { LogoMark } from "../components/Logo";

const RADII = [1, 5, 10, 25, 50, 100] as const;

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function pinIcon(m: MapItem, active: boolean) {
  const sub = m.age ? `(${m.age})` : KIND_META[m.kind].label.replace(/s$/, "");
  return L.divIcon({
    className: "",
    iconSize: [46, 46],
    iconAnchor: [23, 23],
    html: `<div class="k-pin"><div class="k-av" style="--ring:${KIND_META[m.kind].color};${active ? "transform:scale(1.2);box-shadow:0 0 0 3px #762F43, 0 14px 30px -8px rgba(24,43,69,.6)" : ""}"><img src="${m.photo}" alt=""/></div><div class="k-lbl">${m.age ? m.name.split(" ")[0] : m.name.length > 18 ? m.name.slice(0, 17) + "…" : m.name}<small>${sub}</small></div></div>`,
  });
}
const meIcon = L.divIcon({ className: "", iconSize: [22, 22], iconAnchor: [11, 11], html: '<div class="k-me"></div>' });

function Controls({ onLocate }: { onLocate: () => void }) {
  const map = useMap();
  return (
    <div className="absolute bottom-36 right-4 z-[500] flex flex-col gap-2 lg:bottom-8">
      <div className="glass flex flex-col overflow-hidden rounded-2xl">
        <button onClick={() => map.zoomIn()} className="grid h-11 w-11 place-items-center hover:bg-white" aria-label="Zoomer"><Plus className="h-5 w-5" /></button>
        <div className="mx-2 h-px bg-nuit/10" />
        <button onClick={() => map.zoomOut()} className="grid h-11 w-11 place-items-center hover:bg-white" aria-label="Dézoomer"><Minus className="h-5 w-5" /></button>
      </div>
      <button onClick={() => { map.flyTo([CENTER.lat, CENTER.lng], 14, { duration: 0.8 }); onLocate(); }} className="glass grid h-11 w-11 place-items-center rounded-2xl text-nuit" aria-label="Me localiser">
        <LocateFixed className="h-5 w-5" />
      </button>
    </div>
  );
}

function FitRadius({ radius }: { radius: number }) {
  const map = useMap();
  useEffect(() => {
    const small = map.getSize().x < 700;
    const z: Record<number, number> = { 1: 15, 5: 13, 10: 12, 25: 11, 50: 10, 100: 9 };
    map.flyTo([CENTER.lat, CENTER.lng], z[radius] + (small ? 0 : 0.5), { duration: 0.8 });
  }, [radius, map]);
  return null;
}

export default function MapPage() {
  const [kinds, setKinds] = useState<Set<MapKind>>(new Set(Object.keys(KIND_META) as MapKind[]));
  const [radius, setRadius] = useState<number>(5);
  const [selected, setSelected] = useState<MapItem | null>(null);
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");
  const [tilesOk, setTilesOk] = useState(true);
  const errors = useRef(0);

  const items = useMemo(
    () =>
      MAP_ITEMS.filter((m) => kinds.has(m.kind))
        .filter((m) => km(CENTER, m) <= radius)
        .filter((m) => !query || (m.name + m.subtitle + m.tags.join(" ")).toLowerCase().includes(query.toLowerCase())),
    [kinds, radius, query],
  );

  const toggle = (k: MapKind) =>
    setKinds((s) => {
      const n = new Set(s);
      if (n.has(k) && n.size > 1) n.delete(k);
      else n.add(k);
      return n;
    });

  const featured = MAP_ITEMS.filter((m) => m.id === "m8" || m.id === "m9");

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <MapContainer
        center={[CENTER.lat, CENTER.lng]}
        zoom={13}
        zoomControl={false}
        zoomSnap={0.5}
        className={`h-full w-full ${tilesOk ? "" : "k-fallback"}`}
        attributionControl
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          eventHandlers={{ tileerror: () => { if (++errors.current > 4) setTilesOk(false); } }}
        />
        <Circle center={[CENTER.lat, CENTER.lng]} radius={radius * 1000} pathOptions={{ color: "#762F43", weight: 1.2, fillColor: "#762F43", fillOpacity: 0.04, dashArray: "4 6" }} />
        <Marker position={[CENTER.lat, CENTER.lng]} icon={meIcon} />
        {items.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={pinIcon(m, selected?.id === m.id)} eventHandlers={{ click: () => setSelected(m) }} />
        ))}
        <FitRadius radius={radius} />
        <Controls onLocate={() => setSelected(null)} />
      </MapContainer>

      {/* Barre haute */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] bg-gradient-to-b from-white/80 via-white/40 to-transparent px-4 pb-10 pt-[max(16px,env(safe-area-inset-top))]">
        <div className="pointer-events-auto mx-auto flex max-w-3xl items-center justify-between">
          <Link to="/app" className="glass grid h-12 w-12 place-items-center rounded-2xl lg:hidden" aria-label="Retour"><ChevronLeft className="h-5 w-5" /></Link>
          <div className="flex items-center gap-2 lg:mx-auto">
            <LogoMark size={28} />
            <span className="text-[19px] font-extrabold tracking-[.1em]">KOINÉO <span className="font-semibold text-bordeaux">Map</span></span>
          </div>
          <button onClick={() => setVisible((v) => !v)} className={`glass flex h-12 items-center gap-2 rounded-2xl px-3 text-[13px] font-bold lg:hidden ${visible ? "text-emerald-700" : "text-nuit-300"}`}>
            {visible ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
          </button>
        </div>

        <div className="pointer-events-auto mx-auto mt-3 flex max-w-xl items-center gap-2 rounded-2xl bg-white/90 p-1.5 pl-4 shadow-lift backdrop-blur-xl">
          <Search className="h-5 w-5 text-nuit-300" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher membres, pros, églises, événements…" className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-nuit-300" />
          <div className="h-6 w-px bg-nuit/10" />
          <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-ivoire" aria-label="Filtres"><SlidersHorizontal className="h-5 w-5" /></button>
        </div>

        {/* Catégories */}
        <div className="pointer-events-auto mx-auto mt-3 flex max-w-3xl gap-2 overflow-x-auto pb-1 scrollbar-none">
          {(Object.keys(KIND_META) as MapKind[]).map((k) => {
            const on = kinds.has(k);
            return (
              <button key={k} onClick={() => toggle(k)} className={`chip shadow-soft ${on ? "bg-white text-nuit" : "bg-white/60 text-nuit-300"}`}>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: KIND_META[k].color, opacity: on ? 1 : 0.35 }} />
                {KIND_META[k].label}
              </button>
            );
          })}
        </div>

        {/* Cartes vedettes (style glass) */}
        <div className="pointer-events-auto mx-auto mt-3 hidden max-w-3xl gap-3 md:flex">
          {featured.map((f, i) => (
            <motion.button
              key={f.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              onClick={() => setSelected(f)}
              className="flex-1 rounded-3xl border border-white/70 bg-white/60 p-4 text-left shadow-lift backdrop-blur-2xl transition hover:bg-white/80"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3"><img src={f.photo} alt="" className="h-11 w-11 rounded-xl object-cover" /><div className="text-[16px] font-bold leading-tight">{f.name}</div></div>
                <Bookmark className="h-5 w-5 text-nuit-300" />
              </div>
              <span className="mt-2 inline-block rounded-full bg-bordeaux-50 px-2.5 py-0.5 text-[12px] font-bold text-bordeaux">{i === 0 ? "Cette semaine" : "Nouvelle offre"}</span>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex -space-x-2">{["p-ben", "p-ava", "p-kai", "p-liam"].slice(0, i === 0 ? 4 : 2).map((p) => <Avatar key={p} src={`/img/${p}.jpg`} name="" size={30} ring />)}</div>
                <span className="rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold shadow-soft">{i === 0 ? "Rejoindre" : "Voir"}</span>
              </div>
              <div className="mt-2 text-[13px] text-nuit-500">{f.subtitle} · {f.city}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Rayon */}
      <div className="absolute bottom-[132px] left-4 z-[500] lg:bottom-8">
        <div className="glass flex items-center gap-1 rounded-2xl p-1">
          {RADII.map((r) => (
            <button key={r} onClick={() => setRadius(r)} className={`relative rounded-xl px-2.5 py-1.5 text-[12px] font-bold transition ${radius === r ? "text-white" : "text-nuit-500"}`}>
              {radius === r && <motion.span layoutId="radius" className="absolute inset-0 rounded-xl bg-nuit" />}
              <span className="relative">{r} km</span>
            </button>
          ))}
        </div>
      </div>

      {/* Visibilité (desktop) */}
      <div className="absolute right-4 top-4 z-[500] hidden lg:block">
        <button onClick={() => setVisible((v) => !v)} className="glass flex items-center gap-3 rounded-2xl px-4 py-2.5 text-[13px] font-bold">
          {visible ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4 text-nuit-300" />}
          {visible ? "Visible (zone approx.)" : "Invisible sur la carte"}
          <span className={`relative h-6 w-10 rounded-full transition ${visible ? "bg-emerald-500" : "bg-nuit/15"}`}>
            <motion.span layout className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow ${visible ? "right-1" : "left-1"}`} />
          </span>
        </button>
      </div>

      <div className="absolute bottom-[184px] left-4 z-[500] rounded-full bg-nuit/90 px-3 py-1.5 text-[12px] font-bold text-white shadow-lift lg:bottom-20">
        {items.length} résultats dans {radius} km
      </div>

      {/* Fiche profil */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="absolute inset-x-3 bottom-28 z-[600] mx-auto max-w-md rounded-[28px] border border-white/70 bg-white/90 p-5 shadow-lift backdrop-blur-2xl lg:bottom-8"
          >
            <button onClick={() => setSelected(null)} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-ivoire" aria-label="Fermer"><X className="h-4 w-4" /></button>
            <div className="flex items-center gap-4">
              <Avatar src={selected.photo} name={selected.name} size={68} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[19px] font-extrabold">{selected.name} {selected.verified && <Verified />}</div>
                <div className="text-[13px] text-nuit-500">{selected.subtitle}</div>
                <div className="mt-1 flex items-center gap-2 text-[12px] font-semibold text-nuit-300">
                  <span className="h-2 w-2 rounded-full" style={{ background: KIND_META[selected.kind].color }} /> {KIND_META[selected.kind].label.replace(/s$/, "")} · {selected.city} · ~{km(CENTER, selected).toFixed(1)} km
                </div>
              </div>
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-nuit-500">{selected.bio}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{selected.tags.map((t) => <span key={t} className="chip bg-ivoire !py-1 text-nuit-500">{t}</span>)}</div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link to="/messages" className="btn-primary"><MessageCircle className="h-4 w-4" /> Message</Link>
              <button className="btn-ghost"><UserPlus className="h-4 w-4" /> Se connecter</button>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-nuit-300"><ShieldCheck className="h-3.5 w-3.5" /> Position approximative · le membre contrôle qui peut le contacter.</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
