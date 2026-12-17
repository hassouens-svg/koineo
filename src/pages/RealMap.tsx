import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Link } from "react-router-dom";
import { LocateFixed, MapPin, Search, X } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useExamples } from "../lib/site";
import { useQuery } from "../lib/shop";
import { DIR, DIR_EXAMPLES, geocode, type DirEntry } from "./Annuaire";
import { toast } from "../lib/demo";

/* Carte KOINÉO : boutiques, entreprises, églises, offres d'emploi et événements.
   Positions approximatives (ville ou lieu public), jamais l'adresse d'un particulier. */

type Pin = { id: string; type: Kind; title: string; sub: string; city: string; lat: number; lng: number; photo: string | null; href: string; example?: boolean };
type Kind = "boutique" | "entreprise" | "eglise" | "emploi" | "evenement";
const META: Record<Kind, { label: string; color: string; letter: string }> = {
  boutique: { label: "Boutiques", color: "#762F43", letter: "B" },
  entreprise: { label: "Entreprises", color: "#182B45", letter: "E" },
  eglise: { label: "Églises", color: "#C7A66A", letter: "✝" },
  emploi: { label: "Emploi", color: "#4E95CF", letter: "€" },
  evenement: { label: "Événements", color: "#2E8B6A", letter: "★" },
};
const STYLE = (import.meta.env.VITE_MAP_STYLE as string | undefined) || "https://tiles.openfreemap.org/styles/liberty";
const FRANCE: [number, number] = [2.6, 46.6];
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";
/** Secours si le fond vectoriel ne répond pas (réseau filtré…). */
const RASTER: maplibregl.StyleSpecification = {
  version: 8,
  sources: { base: { type: "raster", tiles: [ESRI + "World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"], tileSize: 256, maxzoom: 16, attribution: "Fond © Esri, © OpenStreetMap" }, ref: { type: "raster", tiles: [ESRI + "World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"], tileSize: 256, maxzoom: 16 } },
  layers: [{ id: "bg", type: "background", paint: { "background-color": "#E9EEF3" } }, { id: "base", type: "raster", source: "base" }, { id: "ref", type: "raster", source: "ref" }],
};

export default function RealMap() {
  const examples = useExamples();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [on, setOn] = useState<Record<Kind, boolean>>({ boutique: true, entreprise: true, eglise: true, emploi: true, evenement: true });
  const [sel, setSel] = useState<Pin | null>(null);
  const [where, setWhere] = useState("");
  const [bounds, setBounds] = useState<maplibregl.LngLatBounds | null>(null);

  const [pins] = useQuery(async () => {
    const out: Pin[] = [];
    if (supabase) {
      const [{ data: dir }, { data: shops }] = await Promise.all([
        supabase.from("directory").select("id,kind,title,summary,category,city,lat,lng,photo,starts_at").eq("status", "publiee").not("lat", "is", null).limit(1000),
        supabase.from("shops").select("*").eq("published", true).eq("status", "active").limit(1000),
      ]);
      for (const d of (dir ?? []) as DirEntry[]) {
        if (d.kind === "evenement" && d.starts_at && new Date(d.starts_at).getTime() < Date.now() - 6 * 3600e3) continue;
        out.push({ id: d.id, type: d.kind, title: d.title, sub: d.category ?? "", city: d.city ?? "", lat: d.lat!, lng: d.lng!, photo: d.photo, href: `${DIR[d.kind].path}/${d.id}` });
      }
      for (const s of (shops ?? []) as { id: string; name: string; slug: string; city: string | null; tagline?: string | null; logo_url?: string | null; cover_url?: string | null; lat: number | null; lng: number | null }[]) {
        let lat = s.lat, lng = s.lng;
        if ((lat == null || lng == null) && s.city) { const g = await geocode(s.city); if (g) { lat = g.lat; lng = g.lng; } }
        if (lat == null || lng == null) continue;
        // Petit décalage pour ne pas empiler les boutiques d'une même ville.
        const j = (parseInt(s.id.slice(0, 4), 16) % 100) / 100;
        out.push({ id: s.id, type: "boutique", title: s.name, sub: s.tagline ?? "Boutique", city: s.city ?? "", lat: lat + (j - 0.5) * 0.02, lng: lng + (((j * 7) % 1) - 0.5) * 0.03, photo: s.cover_url || s.logo_url || null, href: `/boutiques/${s.slug}` });
      }
    }
    if (examples) for (const d of DIR_EXAMPLES) out.push({ id: d.id, type: d.kind, title: d.title, sub: d.category ?? "", city: d.city ?? "", lat: d.lat!, lng: d.lng!, photo: d.photo, href: `${DIR[d.kind].path}/${d.id}`, example: true });
    return out;
  }, [examples]);

  // Carte
  useEffect(() => {
    if (!box.current || map.current) return;
    const m = new maplibregl.Map({ container: box.current, style: STYLE, center: FRANCE, zoom: 5, attributionControl: { compact: true } });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    m.on("moveend", () => setBounds(m.getBounds()));
    m.on("load", () => setBounds(m.getBounds()));
    let fell = false;
    m.on("error", () => { if (!fell && !m.isStyleLoaded()) { fell = true; m.setStyle(RASTER); } });
    map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);

  // Repères
  const visible = useMemo(() => (pins ?? []).filter((p) => on[p.type]), [pins, on]);
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((k) => k.remove());
    markers.current = visible.map((p) => {
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", p.title);
      el.style.cssText = `width:30px;height:30px;border-radius:50%;background:${META[p.type].color};color:#fff;border:2px solid #fff;box-shadow:0 2px 8px rgba(24,43,69,.35);font:600 13px Poppins,sans-serif;cursor:pointer;display:grid;place-items:center`;
      el.textContent = META[p.type].letter;
      el.onclick = (ev) => { ev.stopPropagation(); setSel(p); m.easeTo({ center: [p.lng, p.lat], zoom: Math.max(m.getZoom(), 11) }); };
      return new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m);
    });
  }, [visible]);

  const inView = useMemo(() => (bounds ? visible.filter((p) => bounds.contains([p.lng, p.lat])) : visible).slice(0, 80), [visible, bounds]);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const g = await geocode(where);
    if (!g) { toast("Ville introuvable", "error"); return; }
    map.current?.flyTo({ center: [g.lng, g.lat], zoom: 11.5 });
  };
  const locate = () => {
    if (!navigator.geolocation) { toast("La localisation n'est pas disponible", "error"); return; }
    navigator.geolocation.getCurrentPosition((pos) => map.current?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 12 }), () => toast("Localisation refusée", "error"), { enableHighAccuracy: false, timeout: 8000 });
  };

  return (
    <div className="relative grid h-[calc(100dvh-120px)] grid-cols-1 lg:grid-cols-[380px_1fr]">
      <aside className="order-2 flex min-h-0 flex-col border-r border-ligne bg-white lg:order-1">
        <div className="border-b border-ligne p-4">
          <h1 className="title text-[22px]">KOINÉO Map</h1>
          <p className="text-[13px] text-nuit-400">Boutiques, entreprises, églises, emplois et événements près de chez vous.</p>
          <form onSubmit={go} className="mt-3 flex gap-2"><label className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-nuit-300" /><input value={where} onChange={(e) => setWhere(e.target.value)} className="input !py-2 !pl-9" placeholder="Une ville : Dijon, Lyon…" /></label><button className="btn-primary btn-sm">Aller</button><button type="button" onClick={locate} className="btn-ghost btn-sm" aria-label="Autour de moi"><LocateFixed className="h-4 w-4" /></button></form>
          <div className="mt-3 flex flex-wrap gap-1.5">{(Object.keys(META) as Kind[]).map((k) => <button key={k} onClick={() => setOn({ ...on, [k]: !on[k] })} className={`flex items-center gap-1.5 border px-2.5 py-1 text-[12px] ${on[k] ? "border-nuit bg-white" : "border-ligne bg-nuit-50 text-nuit-300"}`}><span className="h-2.5 w-2.5 rounded-full" style={{ background: META[k].color, opacity: on[k] ? 1 : 0.3 }} />{META[k].label}</button>)}</div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-4 py-2 text-[12px] text-nuit-400">{inView.length} lieu{inView.length > 1 ? "x" : ""} dans cette zone</div>
          {inView.map((p) => (
            <Link key={p.id} to={p.href} onMouseEnter={() => setSel(p)} className="flex gap-3 border-t border-ligne px-4 py-3 hover:bg-nuit-50">
              <div className="h-14 w-14 shrink-0 overflow-hidden bg-nuit-50">{p.photo && <img src={p.photo} alt="" loading="lazy" className="img-cover" />}</div>
              <div className="min-w-0"><div className="flex items-center gap-1.5 text-[11px] text-nuit-400"><span className="h-2 w-2 rounded-full" style={{ background: META[p.type].color }} />{META[p.type].label}{p.example && <span className="uppercase tracking-wide">· Exemple</span>}</div><div className="truncate text-[14px] font-medium">{p.title}</div><div className="flex items-center gap-1 text-[12px] text-nuit-400"><MapPin className="h-3 w-3" />{p.city}{p.sub ? ` · ${p.sub}` : ""}</div></div>
            </Link>
          ))}
          {!inView.length && <p className="px-4 py-6 text-[14px] text-nuit-400">Rien dans cette zone pour l'instant. Dézoomez ou cherchez une autre ville.</p>}
        </div>
      </aside>
      <div className="relative order-1 h-[55dvh] lg:order-2 lg:h-auto">
        <div ref={box} className="absolute inset-0" />
        {sel && (
          <div className="absolute inset-x-3 bottom-3 z-10 mx-auto max-w-sm border border-ligne bg-white shadow-lift">
            <button onClick={() => setSel(null)} className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center bg-white/90" aria-label="Fermer"><X className="h-4 w-4" /></button>
            <Link to={sel.href} className="flex gap-3 p-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden bg-nuit-50">{sel.photo && <img src={sel.photo} alt="" className="img-cover" />}</div>
              <div className="min-w-0 pr-6"><div className="text-[11px] text-nuit-400">{META[sel.type].label}{sel.example ? " · Exemple" : ""}</div><div className="font-semibold leading-snug">{sel.title}</div><div className="text-[12px] text-nuit-400">{sel.city}{sel.sub ? ` · ${sel.sub}` : ""}</div><div className="mt-1 text-[13px] text-ciel-600">Voir la fiche →</div></div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
