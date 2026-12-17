import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Briefcase, Building2, CalendarDays, Church, Clock, Euro, ExternalLink, Globe, ImagePlus, Loader2, MapPin, MessageCircle, Pencil, Plus, Search, Share2, Sparkles, X } from "lucide-react";
import { Drawer, Empty, PageTop } from "../components/ui";
import { ReportButton } from "../components/Report";
import { useExampleGate } from "../components/ExampleGate";
import { toast } from "../lib/demo";
import { useSession } from "../lib/session";
import { useExamples } from "../lib/site";
import { supabase } from "../lib/supabase";
import { CONTACT_RULE, dbError, hasContact, uploadPhoto, useQuery } from "../lib/shop";

/* ─────────────────────────────────────────────────────────────
   Annuaire KOINÉO : entreprises (Business), offres d'emploi,
   églises et événements. Une seule table « directory », publiée
   après vérification par l'équipe. On écrit à l'auteur dans
   « Mes échanges » (jamais de numéro ni d'e-mail affiché).
   ───────────────────────────────────────────────────────────── */

export type DirKind = "entreprise" | "emploi" | "eglise" | "evenement";
export type DirEntry = {
  id: string; kind: DirKind; owner_id: string; title: string; summary: string | null; description: string | null;
  category: string | null; city: string | null; postcode: string | null; lat: number | null; lng: number | null;
  photo: string | null; website: string | null; details: Record<string, string>; starts_at: string | null; ends_at: string | null;
  status: "en_attente" | "publiee" | "refusee" | "archivee"; moderation_note: string | null; created_at: string; example?: boolean;
};

type Field = { key: string; label: string; placeholder?: string; long?: boolean; options?: string[] };
export const DIR: Record<DirKind, {
  path: string; pole: string; title: string; subtitle: string; one: string; publish: string; contact: string; icon: typeof Briefcase;
  cats: string[]; catLabel: string; fields: Field[]; photo: string; date?: boolean;
}> = {
  entreprise: {
    path: "/business", pole: "Business", title: "Entreprises et indépendants", one: "entreprise", icon: Building2,
    subtitle: "Trouvez des entreprises, artisans et indépendants de la communauté près de chez vous, et faites connaître la vôtre.",
    publish: "Inscrire mon entreprise", contact: "Contacter l'entreprise", catLabel: "Secteur", photo: "/img/biz-team.jpg",
    cats: ["Bâtiment et travaux", "Commerce", "Conseil et gestion", "Santé et bien-être", "Éducation et formation", "Numérique", "Restauration", "Beauté", "Transport", "Événementiel", "Services à la personne", "Autre"],
    fields: [
      { key: "services", label: "Ce que vous proposez", placeholder: "Vos services, vos spécialités…", long: true },
      { key: "zone", label: "Zone d'intervention", placeholder: "Ex. Dijon et 30 km autour" },
      { key: "hours", label: "Horaires", placeholder: "Ex. Du lundi au vendredi, 9 h – 18 h" },
    ],
  },
  emploi: {
    path: "/emploi", pole: "Emploi", title: "Offres d'emploi et missions", one: "offre", icon: Briefcase,
    subtitle: "Des offres publiées par des entreprises, églises et associations de la communauté. Vous postulez directement sur KOINÉO.",
    publish: "Publier une offre", contact: "Postuler", catLabel: "Contrat", photo: "/img/biz-meeting.jpg",
    cats: ["CDI", "CDD", "Intérim", "Freelance", "Stage", "Alternance", "Service civique", "Bénévolat"],
    fields: [
      { key: "company", label: "Entreprise ou structure", placeholder: "Nom de l'employeur" },
      { key: "salary", label: "Rémunération", placeholder: "Ex. 2 000 € brut / mois, selon profil" },
      { key: "remote", label: "Lieu de travail", options: ["Sur place", "Hybride", "Télétravail"] },
      { key: "hours", label: "Temps de travail", placeholder: "Ex. Temps plein, 35 h" },
      { key: "profile", label: "Profil recherché", placeholder: "Expérience, qualités, diplômes…", long: true },
    ],
  },
  eglise: {
    path: "/eglises", pole: "Églises", title: "Églises et communautés", one: "église", icon: Church,
    subtitle: "Trouvez une église près de chez vous : horaires des cultes, langues, activités. Les responsables peuvent inscrire leur église.",
    publish: "Inscrire mon église", contact: "Écrire à l'église", catLabel: "Famille d'église", photo: "/img/hero-worship.jpg",
    cats: ["Évangélique", "Pentecôtiste", "Baptiste", "Protestante", "Catholique", "Orthodoxe", "Adventiste", "Autre"],
    fields: [
      { key: "services", label: "Horaires des cultes", placeholder: "Ex. Dimanche 10 h 30, mercredi 19 h (prière)" },
      { key: "languages", label: "Langues", placeholder: "Ex. Français, anglais, lingala" },
      { key: "activities", label: "Activités", placeholder: "Jeunesse, école du dimanche, chorale, groupes de maison…", long: true },
      { key: "address", label: "Quartier ou adresse publique du lieu de culte", placeholder: "Ex. 12 rue des Lilas, Dijon" },
    ],
  },
  evenement: {
    path: "/evenements", pole: "Événements", title: "Événements de la communauté", one: "événement", icon: CalendarDays, date: true,
    subtitle: "Concerts, conférences, sorties jeunesse, formations, journées solidaires… Ne manquez rien près de chez vous.",
    publish: "Publier un événement", contact: "Poser une question", catLabel: "Type", photo: "/img/conference.jpg",
    cats: ["Culte et louange", "Concert", "Conférence", "Jeunesse", "Formation", "Solidarité", "Sortie", "Autre"],
    fields: [
      { key: "place", label: "Lieu", placeholder: "Ex. Salle Devosge, Dijon" },
      { key: "price", label: "Prix", placeholder: "Ex. Gratuit, ou 10 € sur place" },
      { key: "organizer", label: "Organisé par", placeholder: "Église, association, groupe…" },
    ],
  },
};

const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "");
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Position approximative d'une ville (base nationale des adresses, gratuite). */
export async function geocode(q: string): Promise<{ lat: number; lng: number; postcode?: string; city?: string } | null> {
  if (!q.trim()) return null;
  const key = "geo:" + norm(q.trim());
  try { const c = localStorage.getItem(key); if (c) return JSON.parse(c); } catch { /* ignore */ }
  try {
    const r = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&limit=1`);
    const j = await r.json();
    const f = j.features?.[0];
    if (!f) return null;
    const out = { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], postcode: f.properties.postcode, city: f.properties.city };
    try { localStorage.setItem(key, JSON.stringify(out)); } catch { /* ignore */ }
    return out;
  } catch { return null; }
}

/* ───────── Exemples (affichés tant que l'admin le choisit) ───────── */
const ex = (kind: DirKind, i: number, e: Partial<DirEntry> & { title: string; city: string; lat: number; lng: number }): DirEntry => ({
  id: `ex-${kind}-${i}`, kind, owner_id: "", summary: null, description: null, category: null, postcode: null, photo: null, website: null, details: {},
  starts_at: null, ends_at: null, status: "publiee", moderation_note: null, created_at: "2026-12-01T10:00:00Z", example: true, ...e,
});
const soon = (days: number, h: number) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d.toISOString(); };
export const DIR_EXAMPLES: DirEntry[] = [
  ex("entreprise", 1, { title: "Bâti'Confiance", category: "Bâtiment et travaux", city: "Dijon", lat: 47.322, lng: 5.041, photo: "/img/cat-build.jpg", summary: "Rénovation intérieure, plâtrerie et peinture pour particuliers.", details: { services: "Rénovation complète, plâtrerie, peinture, pose de sols. Devis gratuit.", zone: "Dijon et 40 km autour", hours: "Lundi – samedi, 8 h – 18 h" }, description: "Entreprise familiale depuis 2012. Nous accompagnons les familles et les églises dans leurs travaux, avec le souci du travail bien fait." }),
  ex("entreprise", 2, { title: "Studio Lumière", category: "Événementiel", city: "Lyon", lat: 45.764, lng: 4.836, photo: "/img/cat-photo.jpg", summary: "Photo et vidéo de mariages, baptêmes et événements d'église.", details: { services: "Reportage photo, film de mariage, captation de culte en direct.", zone: "Lyon, Rhône et Ain", hours: "Sur rendez-vous" } }),
  ex("entreprise", 3, { title: "Graine de Savoir", category: "Éducation et formation", city: "Paris", lat: 48.857, lng: 2.352, photo: "/img/biz-students.jpg", summary: "Soutien scolaire du CP à la terminale, à domicile ou en ligne.", details: { services: "Maths, français, anglais, méthodologie. Stages pendant les vacances.", zone: "Paris et petite couronne", hours: "Après l'école et le samedi" } }),
  ex("entreprise", 4, { title: "Saveurs de Sion", category: "Restauration", city: "Marseille", lat: 43.296, lng: 5.37, photo: "/img/cat-food.jpg", summary: "Traiteur pour mariages, anniversaires et repas d'église.", details: { services: "Buffets, plats africains et méditerranéens, pâtisseries.", zone: "Marseille et Aix-en-Provence", hours: "Commandes 7 j/7" } }),
  ex("entreprise", 5, { title: "Nexa Digital", category: "Numérique", city: "Lyon", lat: 45.75, lng: 4.85, photo: "/img/biz-laptop.jpg", summary: "Sites internet et communication pour TPE, associations et églises.", details: { services: "Sites vitrines, réseaux sociaux, identité visuelle.", zone: "Partout en France (à distance)", hours: "Lundi – vendredi" } }),
  ex("emploi", 1, { title: "Assistant(e) administratif(ve)", category: "CDI", city: "Dijon", lat: 47.32, lng: 5.04, photo: "/img/biz-cowork.jpg", summary: "Accueil, devis, factures et suivi des chantiers d'une PME du bâtiment.", details: { company: "Bâti'Confiance", salary: "1 900 € – 2 100 € brut / mois", remote: "Sur place", hours: "Temps plein, 35 h", profile: "Rigueur, sens du contact, maîtrise d'Excel. Première expérience appréciée." } }),
  ex("emploi", 2, { title: "Animateur(trice) jeunesse", category: "CDD", city: "Lyon", lat: 45.76, lng: 4.84, photo: "/img/sol-kids.jpg", summary: "Animer les activités des 11–17 ans le mercredi et pendant les vacances.", details: { company: "Association Cap Jeunes", salary: "SMIC horaire", remote: "Sur place", hours: "20 h / semaine, 6 mois", profile: "BAFA souhaité, goût du travail en équipe." } }),
  ex("emploi", 3, { title: "Développeur(se) React", category: "Freelance", city: "Paris", lat: 48.86, lng: 2.34, photo: "/img/biz-laptop.jpg", summary: "Mission de 3 mois pour une plateforme associative.", details: { company: "Nexa Digital", salary: "400 € / jour", remote: "Télétravail", hours: "4 jours / semaine", profile: "3 ans d'expérience en React et TypeScript." } }),
  ex("emploi", 4, { title: "Commis de cuisine", category: "CDI", city: "Marseille", lat: 43.3, lng: 5.38, photo: "/img/cat-food2.jpg", summary: "Préparation des buffets et mise en place pour un traiteur.", details: { company: "Saveurs de Sion", salary: "1 850 € brut / mois", remote: "Sur place", hours: "Temps plein", profile: "CAP cuisine ou expérience, ponctualité." } }),
  ex("emploi", 5, { title: "Stage communication", category: "Stage", city: "Paris", lat: 48.85, lng: 2.36, photo: "/img/biz-talk.jpg", summary: "Réseaux sociaux et vidéos pour une association solidaire.", details: { company: "Mains Tendues", salary: "Gratification légale", remote: "Hybride", hours: "6 mois, temps plein", profile: "Étudiant(e) en communication, créatif(ve)." } }),
  ex("eglise", 1, { title: "Église Source de Vie", category: "Évangélique", city: "Dijon", lat: 47.33, lng: 5.03, photo: "/img/hero-worship.jpg", summary: "Une église chaleureuse et familiale au cœur de Dijon.", details: { services: "Dimanche 10 h 30 · Mercredi 19 h (prière)", languages: "Français", activities: "École du dimanche, groupe jeunes le vendredi, chorale, groupes de maison.", address: "Quartier Montchapet, Dijon" } }),
  ex("eglise", 2, { title: "Centre chrétien Le Rocher", category: "Pentecôtiste", city: "Lyon", lat: 45.77, lng: 4.88, photo: "/img/worship-hands.jpg", summary: "Louange vivante et accueil des nouveaux arrivants.", details: { services: "Dimanche 10 h et 17 h", languages: "Français, anglais", activities: "Jeunesse, femmes, hommes, accueil des étudiants.", address: "Villeurbanne" } }),
  ex("eglise", 3, { title: "Église baptiste de la Bastille", category: "Baptiste", city: "Paris", lat: 48.853, lng: 2.369, photo: "/img/bible.jpg", summary: "Étude de la Bible, prière et entraide dans le 11e.", details: { services: "Dimanche 10 h 30", languages: "Français", activities: "Études bibliques, entraide, aumônerie étudiante.", address: "Paris 11e" } }),
  ex("eglise", 4, { title: "Assemblée Lumière du Sud", category: "Évangélique", city: "Marseille", lat: 43.29, lng: 5.39, photo: "/img/worship-neon.jpg", summary: "Une communauté multiculturelle et pleine de vie.", details: { services: "Dimanche 9 h 30 et 11 h 30", languages: "Français, portugais, lingala", activities: "Groupe de louange, enfants, actions solidaires.", address: "Marseille 5e" } }),
  ex("evenement", 1, { title: "Concert de louange de Noël", category: "Concert", city: "Dijon", lat: 47.322, lng: 5.04, photo: "/img/worship-neon.jpg", starts_at: soon(5, 19), summary: "Une soirée de chants de Noël avec les chorales de la ville.", details: { place: "Salle Devosge, Dijon", price: "Gratuit", organizer: "Église Source de Vie" } }),
  ex("evenement", 2, { title: "Conférence : entreprendre avec sa foi", category: "Conférence", city: "Lyon", lat: 45.76, lng: 4.83, photo: "/img/conference.jpg", starts_at: soon(12, 14), summary: "Témoignages d'entrepreneurs et ateliers pratiques.", details: { place: "Lyon 2e", price: "10 €", organizer: "Réseau KOINÉO Lyon" } }),
  ex("evenement", 3, { title: "Soirée jeunes : jeux et louange", category: "Jeunesse", city: "Paris", lat: 48.86, lng: 2.35, photo: "/img/friends.jpg", starts_at: soon(3, 19), summary: "Pour les 15–25 ans : jeux, repas partagé, temps de louange.", details: { place: "Paris 11e", price: "Gratuit", organizer: "Église baptiste de la Bastille" } }),
  ex("evenement", 4, { title: "Collecte solidaire d'hiver", category: "Solidarité", city: "Marseille", lat: 43.3, lng: 5.37, photo: "/img/don-hiver.jpg", starts_at: soon(8, 10), summary: "Vêtements chauds, couvertures et repas pour les personnes à la rue.", details: { place: "Parvis de la gare Saint-Charles", price: "Gratuit", organizer: "Assemblée Lumière du Sud" } }),
];

/* ───────── Liste ───────── */
export function Directory({ kind }: { kind: DirKind }) {
  const c = DIR[kind];
  const me = useSession();
  const examples = useExamples();
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [cat, setCat] = useState("");
  const [edit, setEdit] = useState<DirEntry | "new" | null>(sp.get("publier") ? "new" : null);
  const [list, reload, loading] = useQuery(async () => {
    if (!supabase) return [] as DirEntry[];
    let r = supabase.from("directory").select("*").eq("kind", kind).eq("status", "publiee").order(kind === "evenement" ? "starts_at" : "created_at", { ascending: kind === "evenement" }).limit(300);
    if (kind === "evenement") r = r.gte("starts_at", new Date(Date.now() - 6 * 3600e3).toISOString());
    const { data } = await r;
    return (data ?? []) as DirEntry[];
  }, [kind]);
  const [mine, reloadMine] = useQuery(async () => {
    if (!supabase || !me) return [] as DirEntry[];
    const { data } = await supabase.from("directory").select("*").eq("kind", kind).eq("owner_id", me.id).order("created_at", { ascending: false });
    return (data ?? []) as DirEntry[];
  }, [kind, me?.id]);
  const all = useMemo(() => {
    const real = list ?? [];
    return [...real, ...(examples ? DIR_EXAMPLES.filter((e) => e.kind === kind) : [])];
  }, [list, examples, kind]);
  const shown = all.filter((e) => (!cat || e.category === cat) && (!city || norm(e.city ?? "").includes(norm(city))) && (!q || norm([e.title, e.summary, e.description, ...Object.values(e.details ?? {})].join(" ")).includes(norm(q))));
  const publish = () => { if (!me) { window.location.href = `/connexion?next=${c.path}?publier=1`; return; } setEdit("new"); };
  const Icon = c.icon;
  return (
    <>
      <PageTop crumbs={[[c.pole]]} title={c.title} subtitle={c.subtitle} action={<button onClick={publish} className="btn-accent"><Plus className="h-4 w-4" />{c.publish}</button>} />
      <div className="wrap py-8">
        <div className="grid gap-2 sm:grid-cols-[1fr_220px]">
          <label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-nuit-300" /><input value={q} onChange={(e) => setQ(e.target.value)} className="input !pl-9" placeholder={kind === "emploi" ? "Métier, entreprise, mot-clé…" : "Nom, activité, mot-clé…"} /></label>
          <label className="relative"><MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-nuit-300" /><input value={city} onChange={(e) => setCity(e.target.value)} className="input !pl-9" placeholder="Ville" /></label>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setCat("")} className={`chip shrink-0 ${!cat ? "chip-on" : "chip-off"}`}>Tout</button>
          {c.cats.map((k) => <button key={k} onClick={() => setCat(cat === k ? "" : k)} className={`chip shrink-0 ${cat === k ? "chip-on" : "chip-off"}`}>{k}</button>)}
        </div>

        {!!mine?.length && (
          <section className="mt-8 border border-ligne bg-nuit-50/60 p-4">
            <h2 className="text-[15px] font-semibold">Mes {kind === "emploi" ? "offres" : kind === "evenement" ? "événements" : "fiches"}</h2>
            <div className="mt-3 grid gap-2">{mine.map((e) => (
              <div key={e.id} className="flex flex-wrap items-center gap-3 border border-ligne bg-white px-3 py-2 text-[14px]">
                <Link to={`${c.path}/${e.id}`} className="min-w-0 flex-1 truncate font-medium">{e.title}</Link>
                <StatusTag s={e.status} />
                {e.status === "refusee" && e.moderation_note && <span className="w-full text-[12px] text-bordeaux">Motif : {e.moderation_note}</span>}
                <button onClick={() => setEdit(e)} className="btn-ghost btn-sm"><Pencil className="h-3.5 w-3.5" />Modifier</button>
              </div>
            ))}</div>
          </section>
        )}

        <div className="mt-6 text-[13px] text-nuit-400">{loading ? "Chargement…" : `${shown.length} résultat${shown.length > 1 ? "s" : ""}`}</div>
        {!loading && !shown.length ? (
          <div className="mt-4"><Empty title={all.length ? "Aucun résultat" : `Aucune ${c.one === "événement" ? "date" : c.one} pour l'instant`}>{all.length ? "Essayez un autre mot ou une autre ville." : <button onClick={publish} className="text-ciel-600">Soyez le premier : {c.publish.toLowerCase()}</button>}</Empty></div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((e) => <DirCard key={e.id} e={e} />)}</div>
        )}

        <div className="mt-10 grid gap-4 border border-ligne bg-white p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <span className="grid h-12 w-12 place-items-center bg-nuit text-white"><Icon className="h-6 w-6" /></span>
          <div><div className="font-semibold">{c.publish} sur KOINÉO</div><p className="text-[14px] text-nuit-400">C'est gratuit. Votre fiche est vérifiée par l'équipe avant publication, puis visible ici et sur la carte.</p></div>
          <button onClick={publish} className="btn-primary">{c.publish}</button>
        </div>
      </div>
      <DirForm kind={kind} open={edit !== null} entry={edit === "new" ? null : edit} onClose={() => { setEdit(null); if (sp.get("publier")) { sp.delete("publier"); setSp(sp, { replace: true }); } }} onSaved={() => { reload(); reloadMine(); }} />
    </>
  );
}

function StatusTag({ s }: { s: DirEntry["status"] }) {
  const m = { en_attente: ["En vérification", "bg-or-50 text-or-700"], publiee: ["En ligne", "bg-ciel-50 text-ciel-700"], refusee: ["Refusée", "bg-bordeaux/10 text-bordeaux"], archivee: ["Archivée", "bg-nuit-50 text-nuit-400"] }[s];
  return <span className={`tag ${m[1]}`}>{m[0]}</span>;
}

export function DirCard({ e }: { e: DirEntry }) {
  const c = DIR[e.kind];
  const Icon = c.icon;
  return (
    <Link to={`${c.path}/${e.id}`} className="group flex flex-col overflow-hidden border border-ligne bg-white transition hover:shadow-lift">
      <div className="relative aspect-[16/9] overflow-hidden bg-nuit-50">
        {e.photo ? <img src={e.photo} alt="" loading="lazy" className="img-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-nuit-200"><Icon className="h-10 w-10" /></div>}
        {e.example && <span className="absolute left-2 top-2 bg-white/85 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-nuit-400">Exemple</span>}
        {e.kind === "evenement" && e.starts_at && <span className="absolute bottom-2 left-2 bg-bordeaux px-2 py-1 text-[12px] font-medium text-white">{fmtDate(e.starts_at)}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[12px] text-nuit-400">{e.category && <span className="tag bg-nuit-50 text-nuit-500">{e.category}</span>}{e.city && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{e.city}</span>}</div>
        <div className="mt-2 text-[16px] font-semibold leading-snug">{e.title}</div>
        {e.kind === "emploi" && e.details?.company && <div className="text-[13px] text-nuit-500">{e.details.company}</div>}
        {e.summary && <p className="mt-1 line-clamp-2 text-[14px] text-nuit-400">{e.summary}</p>}
        {e.kind === "emploi" && e.details?.salary && <div className="mt-auto pt-3 text-[13px] font-medium text-nuit">{e.details.salary}</div>}
        {e.kind === "eglise" && e.details?.services && <div className="mt-auto flex items-center gap-1.5 pt-3 text-[13px] text-nuit-500"><Clock className="h-3.5 w-3.5" />{e.details.services}</div>}
      </div>
    </Link>
  );
}

/* ───────── Fiche ───────── */
export function DirectoryPage({ kind }: { kind: DirKind }) {
  const c = DIR[kind];
  const { id = "" } = useParams();
  const me = useSession();
  const nav = useNavigate();
  const [gate, gateEl] = useExampleGate("annuaire");
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const isEx = id.startsWith("ex-");
  const [e, reload, loading] = useQuery(async () => {
    if (isEx) return DIR_EXAMPLES.find((x) => x.id === id) ?? null;
    if (!supabase) return null;
    const { data } = await supabase.from("directory").select("*").eq("id", id).maybeSingle();
    return (data as DirEntry | null) ?? null;
  }, [id]);
  if (loading) return <div className="wrap py-16"><Loader2 className="mx-auto h-6 w-6 animate-spin text-nuit-300" /></div>;
  if (!e || e.kind !== kind) return <div className="wrap py-16"><Empty title="Fiche introuvable"><Link to={c.path} className="text-ciel-600">Retour</Link></Empty></div>;
  const own = !!me && me.id === e.owner_id;
  const contact = async () => {
    if (e.example) { gate(); return; }
    if (!me) { nav(`/connexion?next=${c.path}/${e.id}`); return; }
    setBusy(true);
    const { data: ex } = await supabase!.from("threads").select("id").eq("kind", e.kind).eq("ref_id", e.id).eq("member_id", me.id).maybeSingle();
    if (ex) { nav(`/echanges/${ex.id}`); return; }
    const { data, error } = await supabase!.from("threads").insert({ kind: e.kind, ref_id: e.id, title: e.title }).select("id").single();
    setBusy(false);
    if (error) { toast(dbError(error.message), "error"); return; }
    nav(`/echanges/${data.id}`);
  };
  const share = async () => {
    const url = window.location.href;
    try { if (navigator.share) await navigator.share({ title: e.title, url }); else { await navigator.clipboard.writeText(url); toast("Lien copié"); } } catch { /* annulé */ }
  };
  const archive = async () => {
    if (!confirm(e.status === "archivee" ? "Remettre en ligne ? (nouvelle vérification)" : "Retirer cette fiche du site ?")) return;
    const { error } = await supabase!.from("directory").update({ status: e.status === "archivee" ? "en_attente" : "archivee" }).eq("id", e.id);
    if (error) toast(dbError(error.message), "error"); else { toast("C'est fait"); reload(); }
  };
  const rows = c.fields.filter((f) => e.details?.[f.key] && !f.long);
  const longs = c.fields.filter((f) => e.details?.[f.key] && f.long);
  return (
    <div className="wrap py-8">
      {gateEl}
      <Link to={c.path} className="flex items-center gap-1 text-[13px] text-nuit-400 hover:text-nuit"><ArrowLeft className="h-4 w-4" />{c.pole}</Link>
      {own && <div className="mt-4 flex flex-wrap items-center gap-3 border border-ligne bg-nuit-50 px-4 py-3 text-[14px]"><StatusTag s={e.status} /><span className="flex-1 text-nuit-500">{e.status === "en_attente" ? "L'équipe vérifie votre fiche, elle sera visible dès validation." : e.status === "refusee" ? `Refusée${e.moderation_note ? ` : ${e.moderation_note}` : ""}. Modifiez-la pour la renvoyer.` : e.status === "archivee" ? "Cette fiche n'est plus visible." : "Votre fiche est en ligne."}</span><button onClick={() => setEdit(true)} className="btn-ghost btn-sm"><Pencil className="h-3.5 w-3.5" />Modifier</button><button onClick={archive} className="btn-ghost btn-sm">{e.status === "archivee" ? "Remettre en ligne" : "Retirer"}</button></div>}
      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_360px] grid-cols-1 [&>*]:min-w-0">
        <div>
          <div className="relative aspect-[16/8] overflow-hidden bg-nuit-50">{e.photo ? <img src={e.photo} alt="" className="img-cover" /> : <div className="grid h-full place-items-center text-nuit-200"><c.icon className="h-14 w-14" /></div>}{e.example && <span className="absolute left-3 top-3 bg-white/85 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-nuit-400">Exemple</span>}</div>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-[13px] text-nuit-400">{e.category && <span className="tag bg-nuit-50 text-nuit-500">{e.category}</span>}{e.city && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{e.city}</span>}</div>
          <h1 className="title mt-2 text-[28px] leading-tight sm:text-[34px]">{e.title}</h1>
          {e.kind === "emploi" && e.details?.company && <div className="mt-1 text-[16px] text-nuit-500">{e.details.company}</div>}
          {e.summary && <p className="mt-3 text-[17px] text-nuit-500">{e.summary}</p>}
          {longs.map((f) => <section key={f.key} className="mt-7"><h2 className="text-[18px] font-semibold">{f.label}</h2><p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-nuit-500">{e.details[f.key]}</p></section>)}
          {e.description && <section className="mt-7"><h2 className="text-[18px] font-semibold">{kind === "emploi" ? "Le poste" : "Présentation"}</h2><p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-nuit-500">{e.description}</p></section>}
        </div>
        <aside className="lg:sticky lg:top-[140px] lg:self-start">
          <div className="card p-6">
            <div className="grid gap-3 text-[14px]">
              {e.starts_at && <Row icon={CalendarDays} label="Date">{fmtDate(e.starts_at)}{e.ends_at ? ` → ${fmtDate(e.ends_at)}` : ""}</Row>}
              {rows.map((f) => <Row key={f.key} icon={f.key === "salary" || f.key === "price" ? Euro : f.key === "services" || f.key === "hours" ? Clock : f.key === "place" || f.key === "address" || f.key === "zone" ? MapPin : Building2} label={f.label}>{e.details[f.key]}</Row>)}
              {e.city && !rows.some((f) => f.key === "place" || f.key === "address") && <Row icon={MapPin} label="Ville">{[e.postcode, e.city].filter(Boolean).join(" ")}</Row>}
              {e.website && <Row icon={Globe} label="Site internet"><a href={e.website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-ciel-600">{e.website.replace(/^https:\/\/(www\.)?/, "").slice(0, 40)}<ExternalLink className="h-3 w-3" /></a></Row>}
            </div>
            {!own && <button onClick={contact} disabled={busy} className="btn-accent mt-6 w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}{c.contact}</button>}
            <button onClick={share} className="btn-ghost mt-2 w-full"><Share2 className="h-4 w-4" />Partager</button>
            <p className="mt-4 text-[12px] text-nuit-400">{CONTACT_RULE}</p>
          </div>
          {!e.example && !own && <ReportButton kind={kind} refId={e.id} className="mt-3" label="Signaler cette fiche" />}
        </aside>
      </div>
      {own && <DirForm kind={kind} open={edit} entry={e} onClose={() => setEdit(false)} onSaved={reload} />}
    </div>
  );
}

function Row({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: React.ReactNode }) {
  return <div className="flex gap-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-nuit-300" /><div className="min-w-0"><div className="text-[12px] text-nuit-400">{label}</div><div className="break-words">{children}</div></div></div>;
}

/* ───────── Formulaire (création / modification) ───────── */
const toLocal = (d: string | null) => (d ? new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
function DirForm({ kind, open, entry, onClose, onSaved }: { kind: DirKind; open: boolean; entry: DirEntry | null; onClose: () => void; onSaved: () => void }) {
  const c = DIR[kind];
  const me = useSession();
  const [f, setF] = useState(() => init(entry));
  const [key, setKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState(false);
  const k = entry?.id ?? "new";
  if (open && key !== k) { setKey(k); setF(init(entry)); }
  if (!open && key !== null) setKey(null);
  function init(e: DirEntry | null) {
    return { title: e?.title ?? "", summary: e?.summary ?? "", description: e?.description ?? "", category: e?.category ?? "", city: e?.city ?? "", photo: e?.photo ?? "", website: e?.website ?? "", details: { ...(e?.details ?? {}) } as Record<string, string>, starts_at: toLocal(e?.starts_at ?? null), ends_at: toLocal(e?.ends_at ?? null) };
  }
  const photo = async (file?: File) => {
    if (!file || !me) return;
    setUp(true); const u = await uploadPhoto(String(me.id), file); setUp(false);
    if (u) setF((x) => ({ ...x, photo: u })); else toast("La photo n'a pas pu être envoyée", "error");
  };
  const save = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!supabase || !me) return;
    const texts = [f.title, f.summary, f.description, ...Object.values(f.details)];
    if (texts.some((t) => hasContact(t))) { toast(CONTACT_RULE, "error"); return; }
    let website = f.website.trim();
    if (website && !/^https?:\/\//i.test(website)) website = "https://" + website;
    website = website.replace(/^http:\/\//i, "https://");
    if (c.date && !f.starts_at) { toast("Indiquez la date de l'événement", "error"); return; }
    setBusy(true);
    const geo = await geocode([f.details.address || f.details.place || "", f.city].filter(Boolean).join(" ")) ?? await geocode(f.city);
    const row = {
      kind, title: f.title.trim(), summary: f.summary.trim() || null, description: f.description.trim() || null, category: f.category || null,
      city: f.city.trim() || null, postcode: geo?.postcode ?? null, lat: geo?.lat ?? null, lng: geo?.lng ?? null, photo: f.photo || null, website: website || null,
      details: Object.fromEntries(Object.entries(f.details).map(([a, b]) => [a, b.trim()]).filter(([, b]) => b)),
      starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null, ends_at: f.ends_at ? new Date(f.ends_at).toISOString() : null,
    };
    const { error } = entry ? await supabase.from("directory").update(row).eq("id", entry.id) : await supabase.from("directory").insert(row);
    setBusy(false);
    if (error) { toast(dbError(error.message), "error"); return; }
    toast(entry ? "Modifications enregistrées" : "Merci ! L'équipe vérifie votre fiche, elle sera en ligne très vite.");
    onSaved(); onClose();
  };
  const set = (k2: string, v: string) => setF((x) => ({ ...x, details: { ...x.details, [k2]: v } }));
  return (
    <Drawer open={open} onClose={onClose} title={entry ? "Modifier" : c.publish} width={560}>
      <form onSubmit={save} className="grid gap-4">
        <p className="bg-nuit-50 px-3 py-2 text-[13px] text-nuit-500"><Sparkles className="mr-1 inline h-3.5 w-3.5 text-or-700" />Gratuit. Vérifiée par l'équipe avant publication. {CONTACT_RULE}</p>
        <div><span className="label">Photo</span>
          <div className="flex items-center gap-3">
            <div className="relative h-20 w-32 overflow-hidden bg-nuit-50">{f.photo ? <><img src={f.photo} alt="" className="img-cover" /><button type="button" onClick={() => setF({ ...f, photo: "" })} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90" aria-label="Retirer"><X className="h-3.5 w-3.5" /></button></> : <div className="grid h-full place-items-center text-nuit-200"><c.icon className="h-7 w-7" /></div>}</div>
            <label className="btn-ghost btn-sm cursor-pointer">{up ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}Choisir une photo<input type="file" accept="image/*" className="sr-only" onChange={(e) => photo(e.target.files?.[0])} /></label>
          </div>
        </div>
        <div><label className="label">{kind === "emploi" ? "Intitulé du poste *" : kind === "evenement" ? "Nom de l'événement *" : "Nom *"}</label><input required minLength={2} maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className="input" /></div>
        <div><label className="label">{c.catLabel} *</label><select required value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="input"><option value="">Choisir…</option>{c.cats.map((x) => <option key={x}>{x}</option>)}</select></div>
        {c.date && <div className="grid grid-cols-2 gap-3"><div><label className="label">Début *</label><input type="datetime-local" required value={f.starts_at} onChange={(e) => setF({ ...f, starts_at: e.target.value })} className="input" /></div><div><label className="label">Fin</label><input type="datetime-local" value={f.ends_at} onChange={(e) => setF({ ...f, ends_at: e.target.value })} className="input" /></div></div>}
        <div><label className="label">Ville *</label><input required maxLength={80} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} className="input" placeholder="Ex. Dijon" /><p className="mt-1 text-[12px] text-nuit-400">Sert à vous placer sur la carte (position approximative).</p></div>
        <div><label className="label">En une phrase</label><input maxLength={300} value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} className="input" placeholder="Ce qu'on doit retenir en un coup d'œil" /></div>
        {c.fields.map((fd) => (
          <div key={fd.key}><label className="label">{fd.label}</label>
            {fd.options ? <select value={f.details[fd.key] ?? ""} onChange={(e) => set(fd.key, e.target.value)} className="input"><option value="">Choisir…</option>{fd.options.map((o) => <option key={o}>{o}</option>)}</select>
              : fd.long ? <textarea rows={3} maxLength={2000} value={f.details[fd.key] ?? ""} onChange={(e) => set(fd.key, e.target.value)} className="input resize-none" placeholder={fd.placeholder} />
              : <input maxLength={200} value={f.details[fd.key] ?? ""} onChange={(e) => set(fd.key, e.target.value)} className="input" placeholder={fd.placeholder} />}
          </div>
        ))}
        <div><label className="label">{kind === "emploi" ? "Description du poste" : "Présentation"}</label><textarea rows={5} maxLength={5000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="input resize-none" /></div>
        {kind !== "emploi" && <div><label className="label">Site internet</label><input maxLength={300} value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} className="input" placeholder="https://…" /></div>}
        <button disabled={busy} className="btn-primary disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{entry ? "Enregistrer" : "Envoyer pour vérification"}</button>
      </form>
    </Drawer>
  );
}
