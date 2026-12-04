import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl, { type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Box, Eye, EyeOff, LocateFixed, MessageCircle, Minus, Plus, Search, ShieldCheck, SlidersHorizontal, UserPlus, X } from "lucide-react";
import { CENTER, KIND_META, MAP_ITEMS, type MapItem, type MapKind } from "../data/mock";
import { toast, useGate, useSet } from "../lib/demo";
import { Avatar, Verified } from "../components/ui";

/** Rayons proposés ; 1000 km = toute la zone francophone d'Europe. */
const RADII = [1, 5, 10, 25, 50, 100, 1000] as const;
const ZOOM: Record<number, number> = { 1: 14.6, 5: 12.4, 10: 11.4, 25: 10.1, 50: 9.1, 100: 8.1, 1000: 4.9 };

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Cercle géographique (GeoJSON) autour du point. */
function circle(c: { lat: number; lng: number }, radiusKm: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * 2 * Math.PI;
    pts.push([c.lng + (radiusKm / (111.32 * Math.cos((c.lat * Math.PI) / 180))) * Math.cos(a), c.lat + (radiusKm / 110.57) * Math.sin(a)]);
  }
  return { type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [pts] } };
}

function pinEl(m: MapItem) {
  const sub = m.age ? `(${m.age})` : KIND_META[m.kind].label.replace(/s( à rejoindre)?$/, "");
  const el = document.createElement("button");
  el.type = "button";
  el.className = `k-pin${m.kind === "projet" ? " k-proj" : ""}`;
  el.setAttribute("aria-label", m.name);
  el.innerHTML = `<div class="k-av" style="--ring:${KIND_META[m.kind].color}"><img src="${m.photo}" alt="" draggable="false"/></div><div class="k-lbl">${m.age ? m.name.split(" ")[0] : m.name.length > 18 ? m.name.slice(0, 17) + "…" : m.name}<small>${sub}</small></div>`;
  return el;
}

/** Masque les étiquettes qui se chevauchent (les photos restent visibles). */
function declutter(map: maplibregl.Map, list: { m: MapItem; mk: maplibregl.Marker }[], selectedId?: string) {
  const placed: [number, number, number, number][] = [];
  const hit = (r: [number, number, number, number]) => placed.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
  const order = [...list].sort((a, b) => (a.m.id === selectedId ? -1 : b.m.id === selectedId ? 1 : 0));
  for (const { m } of order) {
    const pt = map.project([m.lng, m.lat]);
    placed.push([pt.x - 22, pt.y - 22, pt.x + 22, pt.y + 22]);
  }
  for (const { m, mk } of order) {
    const pt = map.project([m.lng, m.lat]);
    const w = Math.min(130, 8 + (m.age ? m.name.split(" ")[0].length : Math.min(m.name.length, 18)) * 7.2);
    const r: [number, number, number, number] = [pt.x + 26, pt.y - 16, pt.x + 26 + w, pt.y + 16];
    const own = placed.filter((q) => !(q[0] === pt.x - 22 && q[1] === pt.y - 22));
    const clash = own.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]) || hit(r);
    mk.getElement().classList.toggle("nolbl", clash && m.id !== selectedId);
    if (!clash || m.id === selectedId) placed.push(r);
  }
}

/** Style vectoriel libre (OpenFreeMap, données OpenStreetMap, sans clé). VITE_MAP_STYLE permet d'en imposer un autre. */
const VECTOR_STYLE = (import.meta.env.VITE_MAP_STYLE as string | undefined) || "https://tiles.openfreemap.org/styles/liberty";
/** Secours raster si le style vectoriel ne répond pas (réseau filtré, etc.). */
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";
const RASTER_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    base: { type: "raster", tiles: [ESRI + "World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"], tileSize: 256, maxzoom: 16, attribution: "Fond © Esri, HERE, Garmin, © OpenStreetMap" },
    ref: { type: "raster", tiles: [ESRI + "World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"], tileSize: 256, maxzoom: 16 },
  },
  layers: [{ id: "bg", type: "background", paint: { "background-color": "#E9EEF3" } }, { id: "base", type: "raster", source: "base" }, { id: "ref", type: "raster", source: "ref" }],
};

/** Teintes douces façon plan de ville : eau bleu ciel, parcs verts pâles, routes blanches. */
function soften(map: maplibregl.Map) {
  const set = (id: string, prop: string, v: unknown) => { try { if (map.getLayer(id)) map.setPaintProperty(id, prop, v); } catch { /* couche absente */ } };
  for (const l of map.getStyle().layers ?? []) {
    if (l.type === "background") set(l.id, "background-color", "#F4F2EE");
    if (l.id.startsWith("water") && l.type === "fill") set(l.id, "fill-color", "#BFDDF2");
    if (/^(park|landuse_park|landcover_wood|landcover_grass)/.test(l.id) && l.type === "fill") set(l.id, "fill-color", "#DCEBCF");
    if (/^building/.test(l.id) && l.type === "fill-extrusion") { set(l.id, "fill-extrusion-color", "#E6E2DC"); set(l.id, "fill-extrusion-opacity", 0.85); }
    if (l.type === "symbol" && /^poi/.test(l.id)) { try { map.setLayoutProperty(l.id, "visibility", "none"); } catch { /* ignore */ } }
  }
}

export default function MapPage() {
  const [kinds, setKinds] = useState<Set<MapKind>>(new Set(Object.keys(KIND_META) as MapKind[]));
  const [radius, setRadius] = useState<number>(5);
  const [selected, setSelected] = useState<MapItem | null>(null);
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");
  const [pitch, setPitch] = useState(false);
  const [far, setFar] = useState(false);
  const connect = useSet("connect");
  const gate = useGate();
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markers = useRef<{ m: MapItem; mk: maplibregl.Marker }[]>([]);
  const selRef = useRef<string | undefined>(undefined);
  const radiusRef = useRef(radius);
  radiusRef.current = radius;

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

  /* Création de la carte (une seule fois) */
  useEffect(() => {
    if (!box.current) return;
    let fellBack = false;
    const map = new maplibregl.Map({ container: box.current, style: VECTOR_STYLE, center: [CENTER.lng, CENTER.lat], zoom: ZOOM[radiusRef.current], attributionControl: { compact: true }, maxPitch: 70, dragRotate: true });
    mapRef.current = map;
    const fallback = () => { if (fellBack) return; fellBack = true; map.setStyle(RASTER_STYLE); };
    const timer = window.setTimeout(() => { if (!map.isStyleLoaded()) fallback(); }, 5000);
    map.on("error", (e) => { if (!map.isStyleLoaded() || /style/i.test(String(e?.error?.message ?? ""))) fallback(); });
    const decorate = () => {
      if (!fellBack) soften(map);
      if (!map.getSource("radius")) {
        map.addSource("radius", { type: "geojson", data: circle(CENTER, radiusRef.current) });
        map.addLayer({ id: "radius-fill", type: "fill", source: "radius", paint: { "fill-color": "#4E95CF", "fill-opacity": 0.07 } });
        map.addLayer({ id: "radius-line", type: "line", source: "radius", paint: { "line-color": "#4E95CF", "line-width": 1.5, "line-dasharray": [2, 3] } });
      }
    };
    map.on("style.load", decorate);
    map.on("zoom", () => setFar(map.getZoom() < 9.5));
    map.on("moveend", () => declutter(map, markers.current, selRef.current));
    const me = document.createElement("div"); me.className = "k-me";
    new maplibregl.Marker({ element: me }).setLngLat([CENTER.lng, CENTER.lat]).addTo(map);
    return () => { window.clearTimeout(timer); map.remove(); mapRef.current = null; };
  }, []);

  /* Rayon : cercle + cadrage */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource("radius") as maplibregl.GeoJSONSource | undefined;
    src?.setData(circle(CENTER, radius));
    const small = (box.current?.clientWidth ?? 1000) < 700;
    map.flyTo({ center: [CENTER.lng, CENTER.lat], zoom: ZOOM[radius] - (small ? 0.6 : 0), duration: 900 });
  }, [radius]);

  /* Marqueurs photo */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markers.current.forEach((x) => x.mk.remove());
    selRef.current = selected?.id;
    markers.current = items.map((m) => {
      const el = pinEl(m);
      if (selected?.id === m.id) el.classList.add("on");
      el.addEventListener("click", (e) => { e.stopPropagation(); setSelected(m); });
      return { m, mk: new maplibregl.Marker({ element: el, anchor: "left", offset: [-23, 0] }).setLngLat([m.lng, m.lat]).addTo(map) };
    });
    declutter(map, markers.current, selected?.id);
  }, [items, selected]);

  return (
    <div className="relative flex h-[calc(100dvh-180px)] min-h-[460px] w-full md:h-[calc(100dvh-120px)] md:min-h-[560px] overflow-hidden border-t border-ligne">
      {/* Panneau latéral */}
      <aside className={`absolute inset-x-0 bottom-0 z-[700] flex max-h-[70%] flex-col border-t border-ligne bg-white transition-transform duration-500 lg:static lg:max-h-none lg:w-[390px] lg:translate-y-0 lg:border-r lg:border-t-0 ${sheet ? "translate-y-0" : "translate-y-[calc(100%-118px)]"}`}>
        <button onClick={() => setSheet((v) => !v)} className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-nuit-200 lg:hidden" aria-label="Ouvrir la liste" />
        <div className="border-b border-ligne p-4">
          <div className="flex items-center justify-between"><div><div className="text-[18px] font-semibold">KOINÉO <span className="text-ciel-600">Map</span></div><div className="text-[12px] text-nuit-300">Autour de {CENTER.city} · {items.length} résultats dans {radius === 1000 ? "toute la zone" : `${radius} km`}</div></div>
            <button onClick={() => setVisible((v) => !v)} className={`flex items-center gap-2 border px-2.5 py-1.5 text-[12px] font-medium ${visible ? "border-ciel bg-ciel-50 text-ciel-700" : "border-ligne text-nuit-400"}`}>{visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}{visible ? "Visible" : "Invisible"}</button>
          </div>
          <div className="mt-3 flex items-center border border-nuit-200 px-3 focus-within:border-ciel"><Search className="h-4 w-4 text-nuit-300" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Membres, pros, églises, événements…" className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-[14px] outline-none placeholder:text-nuit-300" /><SlidersHorizontal className="h-4 w-4 text-nuit-300" /></div>
          <div className="mt-3 flex border border-ligne">
            {RADII.map((r) => (
              <button key={r} onClick={() => setRadius(r)} className={`relative flex-1 py-1.5 text-[12px] font-medium ${radius === r ? "text-white" : "text-nuit-400 hover:text-nuit"}`}>
                {radius === r && <motion.span layoutId="radius" className="absolute inset-0 bg-nuit" />}
                <span className="relative">{r === 1000 ? "Tout" : `${r} km`}</span>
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
        <div ref={box} className={`h-full w-full bg-[#EEF1F4] ${far ? "k-far" : ""}`} />
        <div className="absolute bottom-36 right-4 z-[500] flex flex-col gap-2 lg:bottom-8">
          <div className="flex flex-col overflow-hidden border border-ligne bg-white shadow-soft">
            <button onClick={() => mapRef.current?.zoomIn()} className="grid h-11 w-11 place-items-center hover:bg-nuit-50" aria-label="Zoomer"><Plus className="h-5 w-5" /></button>
            <div className="mx-2 h-px bg-nuit/10" />
            <button onClick={() => mapRef.current?.zoomOut()} className="grid h-11 w-11 place-items-center hover:bg-nuit-50" aria-label="Dézoomer"><Minus className="h-5 w-5" /></button>
          </div>
          <button onClick={() => { const v = !pitch; setPitch(v); mapRef.current?.easeTo({ pitch: v ? 55 : 0, bearing: v ? -12 : 0, duration: 900 }); }} className={`grid h-11 w-11 place-items-center border border-ligne shadow-soft ${pitch ? "bg-nuit text-white" : "bg-white text-nuit"}`} aria-label="Vue 3D"><Box className="h-5 w-5" /></button>
          <button onClick={() => { mapRef.current?.flyTo({ center: [CENTER.lng, CENTER.lat], zoom: 13.5, duration: 900 }); setSelected(null); }} className="grid h-11 w-11 place-items-center border border-ligne bg-white text-nuit shadow-soft" aria-label="Me localiser"><LocateFixed className="h-5 w-5" /></button>
        </div>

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
              {selected.kind === "projet" && <Link to={`/tremplin/${selected.id}`} className="btn-accent btn-sm mt-5 w-full">Voir le projet <ArrowRight className="h-4 w-4" /></Link>}
              <div className={`${selected.kind === "projet" ? "mt-2" : "mt-5"} grid grid-cols-2 gap-2`}>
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
