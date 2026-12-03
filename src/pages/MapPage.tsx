import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Eye, EyeOff, LocateFixed, MessageCircle, Minus, Plus, Search, ShieldCheck, SlidersHorizontal, UserPlus, X } from "lucide-react";
import { CENTER, KIND_META, MAP_ITEMS, type MapItem, type MapKind } from "../data/mock";
import { toast, useGate, useSet } from "../lib/demo";
import { Avatar, Verified } from "../components/ui";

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
    html: `<div class="k-pin"><div class="k-av" style="--ring:${KIND_META[m.kind].color};${active ? "transform:scale(1.2);box-shadow:0 0 0 3px #4E95CF, 0 14px 30px -8px rgba(24,43,69,.6)" : ""}"><img src="${m.photo}" alt=""/></div><div class="k-lbl">${m.age ? m.name.split(" ")[0] : m.name.length > 18 ? m.name.slice(0, 17) + "…" : m.name}<small>${sub}</small></div></div>`,
  });
}
const meIcon = L.divIcon({ className: "", iconSize: [22, 22], iconAnchor: [11, 11], html: '<div class="k-me"></div>' });

function Controls({ onLocate }: { onLocate: () => void }) {
  const map = useMap();
  return (
    <div className="absolute bottom-36 right-4 z-[500] flex flex-col gap-2 lg:bottom-6">
      <div className="flex flex-col overflow-hidden border border-ligne bg-white shadow-soft">
        <button onClick={() => map.zoomIn()} className="grid h-11 w-11 place-items-center hover:bg-nuit-50" aria-label="Zoomer"><Plus className="h-5 w-5" /></button>
        <div className="mx-2 h-px bg-nuit/10" />
        <button onClick={() => map.zoomOut()} className="grid h-11 w-11 place-items-center hover:bg-nuit-50" aria-label="Dézoomer"><Minus className="h-5 w-5" /></button>
      </div>
      <button onClick={() => { map.flyTo([CENTER.lat, CENTER.lng], 14, { duration: 0.8 }); onLocate(); }} className="grid h-11 w-11 place-items-center border border-ligne bg-white text-nuit shadow-soft" aria-label="Me localiser">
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

/** Fonds de carte gratuits, sans clé d'API. On passe au suivant si le précédent échoue.
 *  VITE_MAP_TILES permet d'imposer une autre URL (ex. un fournisseur avec clé plus tard). */
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";
const TILES: { layers: string[]; attribution: string; maxNative: number }[] = [
  ...(import.meta.env.VITE_MAP_TILES ? [{ layers: [import.meta.env.VITE_MAP_TILES as string], attribution: "&copy; OpenStreetMap", maxNative: 19 }] : []),
  { layers: [ESRI + "World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", ESRI + "World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"], attribution: 'Fond &copy; <a href="https://www.esri.com/">Esri</a>, HERE, Garmin, &copy; OpenStreetMap', maxNative: 16 },
  { layers: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxNative: 19 },
];

export default function MapPage() {
  const [kinds, setKinds] = useState<Set<MapKind>>(new Set(Object.keys(KIND_META) as MapKind[]));
  const [radius, setRadius] = useState<number>(5);
  const [selected, setSelected] = useState<MapItem | null>(null);
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");
  const [tilesOk, setTilesOk] = useState(true);
  const [prov, setProv] = useState(0);
  const connect = useSet("connect");
  const gate = useGate();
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

  const [sheet, setSheet] = useState(false);

  return (
    <div className="relative flex h-[calc(100dvh-120px)] min-h-[560px] w-full overflow-hidden border-t border-ligne">
      {/* Panneau latéral */}
      <aside className={`absolute inset-x-0 bottom-0 z-[700] flex max-h-[70%] flex-col border-t border-ligne bg-white transition-transform duration-500 lg:static lg:max-h-none lg:w-[390px] lg:translate-y-0 lg:border-r lg:border-t-0 ${sheet ? "translate-y-0" : "translate-y-[calc(100%-118px)]"}`}>
        <button onClick={() => setSheet((v) => !v)} className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-nuit-200 lg:hidden" aria-label="Ouvrir la liste" />
        <div className="border-b border-ligne p-4">
          <div className="flex items-center justify-between"><div><div className="text-[18px] font-semibold">KOINÉO <span className="text-ciel-600">Map</span></div><div className="text-[12px] text-nuit-300">Autour de {CENTER.city} · {items.length} résultats dans {radius} km</div></div>
            <button onClick={() => setVisible((v) => !v)} className={`flex items-center gap-2 border px-2.5 py-1.5 text-[12px] font-medium ${visible ? "border-ciel bg-ciel-50 text-ciel-700" : "border-ligne text-nuit-400"}`}>{visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}{visible ? "Visible" : "Invisible"}</button>
          </div>
          <div className="mt-3 flex items-center border border-nuit-200 px-3 focus-within:border-ciel"><Search className="h-4 w-4 text-nuit-300" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Membres, pros, églises, événements…" className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-[14px] outline-none placeholder:text-nuit-300" /><SlidersHorizontal className="h-4 w-4 text-nuit-300" /></div>
          <div className="mt-3 flex border border-ligne">
            {RADII.map((r) => (
              <button key={r} onClick={() => setRadius(r)} className={`relative flex-1 py-1.5 text-[12px] font-medium ${radius === r ? "text-white" : "text-nuit-400 hover:text-nuit"}`}>
                {radius === r && <motion.span layoutId="radius" className="absolute inset-0 bg-nuit" />}
                <span className="relative">{r} km</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(Object.keys(KIND_META) as MapKind[]).map((k) => {
              const on = kinds.has(k);
              return <button key={k} onClick={() => toggle(k)} className={`chip !px-2 !py-1 !text-[12px] ${on ? "border-nuit-200 text-nuit" : "border-ligne text-nuit-300 line-through"}`}><span className="h-2 w-2 rounded-full" style={{ background: KIND_META[k].color, opacity: on ? 1 : 0.3 }} />{KIND_META[k].label}</button>;
            })}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {items.map((m) => (
            <button key={m.id} onClick={() => setSelected(m)} className={`flex w-full items-center gap-3 border-b border-ligne px-4 py-3 text-left transition ${selected?.id === m.id ? "bg-ciel-50" : "hover:bg-nuit-50"}`}>
              <Avatar src={m.photo} name={m.name} size={42} />
              <div className="min-w-0 flex-1"><div className="flex items-center gap-1 text-[14px] font-medium">{m.name} {m.verified && <Verified />}</div><div className="truncate text-[12px] text-nuit-400">{m.subtitle}</div></div>
              <div className="text-right text-[11px] text-nuit-300"><span className="mb-1 ml-auto block h-2 w-2 rounded-full" style={{ background: KIND_META[m.kind].color }} />~{km(CENTER, m).toFixed(1)} km</div>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t border-ligne px-4 py-2.5 text-[11px] text-nuit-300"><ShieldCheck className="h-3.5 w-3.5 text-ciel" />Visibilité facultative · zone approximative · aucune adresse exacte</div>
      </aside>

      <div className="relative flex-1">
        <MapContainer center={[CENTER.lat, CENTER.lng]} zoom={13} zoomControl={false} zoomSnap={0.5} className={`h-full w-full ${tilesOk ? "" : "k-fallback"}`} attributionControl>
          {TILES[prov].layers.map((l, i) => (
            <TileLayer
              key={prov + "-" + i}
              url={l}
              maxNativeZoom={TILES[prov].maxNative}
              maxZoom={19}
              attribution={i === 0 ? TILES[prov].attribution : undefined}
              eventHandlers={i === 0 ? { tileerror: () => { if (++errors.current > 4) { errors.current = 0; if (prov < TILES.length - 1) setProv(prov + 1); else setTilesOk(false); } } } : undefined}
            />
          ))}
          <Circle center={[CENTER.lat, CENTER.lng]} radius={radius * 1000} pathOptions={{ color: "#4E95CF", weight: 1.5, fillColor: "#4E95CF", fillOpacity: 0.06, dashArray: "4 6" }} />
          <Marker position={[CENTER.lat, CENTER.lng]} icon={meIcon} />
          {items.map((m) => <Marker key={m.id} position={[m.lat, m.lng]} icon={pinIcon(m, selected?.id === m.id)} eventHandlers={{ click: () => setSelected(m) }} />)}
          <FitRadius radius={radius} />
          <Controls onLocate={() => setSelected(null)} />
        </MapContainer>

        <AnimatePresence>
          {selected && (
            <motion.div key={selected.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="absolute inset-x-3 top-3 z-[600] mx-auto max-w-sm border border-ligne bg-white p-5 shadow-bar lg:left-auto lg:right-4 lg:top-4 lg:mx-0">
              <button onClick={() => setSelected(null)} className="absolute right-3 top-3 grid h-8 w-8 place-items-center hover:bg-nuit-50" aria-label="Fermer"><X className="h-4 w-4" /></button>
              <div className="flex items-center gap-4">
                <Avatar src={selected.photo} name={selected.name} size={64} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[17px] font-semibold">{selected.name} {selected.verified && <Verified />}</div>
                  <div className="text-[13px] text-nuit-400">{selected.subtitle}</div>
                  <div className="mt-1 flex items-center gap-2 text-[12px] text-nuit-300"><span className="h-2 w-2 rounded-full" style={{ background: KIND_META[selected.kind].color }} />{KIND_META[selected.kind].label.replace(/s$/, "")} · {selected.city} · ~{km(CENTER, selected).toFixed(1)} km</div>
                </div>
              </div>
              <p className="mt-4 text-[14px] leading-relaxed text-nuit-500">{selected.bio}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{selected.tags.map((t) => <span key={t} className="tag bg-nuit-50 normal-case tracking-normal text-nuit-500">{t}</span>)}</div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link to="/messages" className="btn-primary btn-sm"><MessageCircle className="h-4 w-4" /> Message</Link>
                <button onClick={() => gate(() => toast(connect.toggle(selected.id) ? `Demande de connexion envoyée à ${selected.name}` : "Demande annulée", "info"))} className={`${connect.has(selected.id) ? "btn-soft" : "btn-ghost"} btn-sm`}><UserPlus className="h-4 w-4" /> {connect.has(selected.id) ? "Demande envoyée" : "Se connecter"}</button>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-nuit-300"><ShieldCheck className="h-3.5 w-3.5" /> Le membre contrôle qui peut le contacter.</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
