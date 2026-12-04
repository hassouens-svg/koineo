/* Pop-ups administrables : lecture, règles d'affichage, réponses.
   Supabase en mode réel, localStorage en démonstration. */
import { isDemo, supabase } from "./supabase";

export type PopupField = { name: string; label: string; type: "text" | "textarea" | "select"; options?: string[]; required?: boolean; placeholder?: string };
export type Popup = {
  id: string; name: string; kind: "annonce" | "don" | "evenement" | "collecte" | "nouveaute" | "appel";
  title: string; body: string; media_type: "aucun" | "photo" | "video"; media_url: string;
  cta_label: string; cta_url: string; form: boolean; form_fields: PopupField[];
  audience: "tous" | "visiteurs" | "membres" | "pros"; pages: string[];
  frequency: "une_fois" | "chaque_visite" | "chaque_jour" | "chaque_semaine" | "tous_les_n_jours"; every_days: number; delay_sec: number;
  position: "centre" | "bas"; starts_at: string | null; ends_at: string | null; active: boolean; priority: number; views: number; clicks: number;
};
export type PopupResponse = { id: string; popup_id: string; answers: Record<string, string>; photo_url: string | null; status: "nouveau" | "traite" | "archive"; created_at: string };

export const KINDS: Record<Popup["kind"], string> = { annonce: "Annonce", don: "Don", evenement: "Événement", collecte: "Collecte", nouveaute: "Nouveauté", appel: "Appel à bénévoles" };
export const FREQUENCIES: Record<Popup["frequency"], string> = { une_fois: "Une seule fois par personne", chaque_visite: "À chaque visite", chaque_jour: "Une fois par jour", chaque_semaine: "Une fois par semaine", tous_les_n_jours: "Tous les N jours" };
export const AUDIENCES: Record<Popup["audience"], string> = { tous: "Tout le monde", visiteurs: "Visiteurs non connectés", membres: "Membres connectés", pros: "Professionnels" };

const DON_FIELDS: PopupField[] = [
  { name: "items", label: "Ce que vous donnez", type: "textarea", required: true, placeholder: "Ex. 2 manteaux enfant 8 ans, 1 couverture" },
  { name: "size", label: "Tailles", type: "text", placeholder: "Ex. 8 ans, M, 42" },
  { name: "state", label: "État", type: "select", options: ["Très bon état", "Bon état", "Usé mais propre"] },
  { name: "city", label: "Ville", type: "text", required: true },
  { name: "pickup", label: "Récupération", type: "select", options: ["Je dépose moi-même", "À récupérer chez moi"] },
  { name: "contact", label: "Téléphone ou e-mail", type: "text", required: true },
];
const base = (): Omit<Popup, "id" | "name" | "kind" | "title" | "body"> => ({
  media_type: "aucun", media_url: "", cta_label: "", cta_url: "", form: false, form_fields: [], audience: "tous", pages: ["*"],
  frequency: "chaque_jour", every_days: 3, delay_sec: 4, position: "centre", starts_at: null, ends_at: null, active: false, priority: 0, views: 0, clicks: 0,
});

/** Modèles prêts à l'emploi : on en choisit un, on l'adapte, on l'active. */
export const TEMPLATES: { key: string; label: string; hint: string; make: () => Omit<Popup, "id"> }[] = [
  { key: "hiver", label: "Don de vêtements d'hiver", hint: "Formulaire de don avec photo", make: () => ({ ...base(), name: "Collecte vêtements hiver", kind: "don", title: "C'est l'hiver : vos vêtements peuvent réchauffer quelqu'un", body: "Manteaux, pulls, couvertures, chaussures en bon état : décrivez ce que vous donnez, ajoutez une photo, une église partenaire vient le récupérer ou vous indique le point de dépôt le plus proche.", media_type: "photo", media_url: "/img/don-hiver.jpg", cta_label: "Je fais un don", form: true, form_fields: DON_FIELDS, frequency: "tous_les_n_jours", every_days: 3, delay_sec: 5, priority: 10 }) },
  { key: "alimentaire", label: "Collecte alimentaire", hint: "Formulaire de don", make: () => ({ ...base(), name: "Collecte alimentaire", kind: "collecte", title: "Collecte alimentaire de la communauté", body: "Conserves, pâtes, riz, produits d'hygiène : proposez ce que vous pouvez donner, nous organisons la collecte avec les églises de votre ville.", media_type: "photo", media_url: "/img/don-food.jpg", cta_label: "Je propose un don", form: true, form_fields: [{ name: "items", label: "Ce que vous donnez", type: "textarea", required: true }, { name: "city", label: "Ville", type: "text", required: true }, { name: "contact", label: "Téléphone ou e-mail", type: "text", required: true }], frequency: "chaque_semaine", priority: 8 }) },
  { key: "evenement", label: "Événement à venir", hint: "Photo et bouton vers l'agenda", make: () => ({ ...base(), name: "Soirée Tremplin", kind: "evenement", title: "Soirée Tremplin, mardi 12 janvier à 19 h", body: "Cinq porteurs de projet présentent leur idée en 5 minutes. En salle à Dijon et en direct en ligne.", media_type: "photo", media_url: "/img/pj-deal.jpg", cta_label: "Je m'inscris", cta_url: "/evenements", frequency: "une_fois", pages: ["/", "/tremplin"] }) },
  { key: "benevoles", label: "Appel à bénévoles", hint: "Formulaire court", make: () => ({ ...base(), name: "Bénévoles distribution", kind: "appel", title: "On cherche 6 bénévoles samedi matin", body: "Distribution de repas à Dijon, de 9 h à 12 h. Une matinée suffit pour faire la différence.", media_type: "photo", media_url: "/img/don-vetements.jpg", cta_label: "Je suis disponible", form: true, form_fields: [{ name: "name", label: "Prénom et nom", type: "text", required: true }, { name: "contact", label: "Téléphone ou e-mail", type: "text", required: true }, { name: "when", label: "Disponibilité", type: "select", options: ["Toute la matinée", "9 h – 10 h 30", "10 h 30 – 12 h"] }], frequency: "chaque_jour" }) },
  { key: "video", label: "Message en vidéo", hint: "Vidéo (lien MP4 ou YouTube)", make: () => ({ ...base(), name: "Vidéo de bienvenue", kind: "annonce", title: "Bienvenue sur KOINÉO", body: "Deux minutes pour comprendre comment trouver, proposer et s'entraider près de chez vous.", media_type: "video", media_url: "", cta_label: "Découvrir", cta_url: "/a-propos", audience: "visiteurs", frequency: "une_fois", pages: ["/"] }) },
  { key: "nouveaute", label: "Nouveauté", hint: "Bandeau en bas de l'écran", make: () => ({ ...base(), name: "Nouveauté Tremplin", kind: "nouveaute", title: "Nouveau : KOINÉO Tremplin", body: "Présentez votre projet, la communauté vous accompagne.", cta_label: "Voir", cta_url: "/tremplin", position: "bas", frequency: "une_fois" }) },
  { key: "vide", label: "Pop-up vierge", hint: "Tout à remplir", make: () => ({ ...base(), name: "Nouvelle pop-up", kind: "annonce", title: "", body: "" }) },
];

/* ───────── Stockage démo ───────── */
const DKEY = "koineo-popups", RKEY = "koineo-popup-responses";
function demoList(): Popup[] {
  try { const r = JSON.parse(localStorage.getItem(DKEY) || "null"); if (Array.isArray(r)) return r; } catch { /* ignore */ }
  const seed = [{ ...TEMPLATES[0].make(), id: "pp1", active: true, views: 214, clicks: 37 }, { ...TEMPLATES[2].make(), id: "pp2", views: 0, clicks: 0 }] as Popup[];
  try { localStorage.setItem(DKEY, JSON.stringify(seed)); } catch { /* ignore */ }
  return seed;
}
const demoSave = (l: Popup[]) => { try { localStorage.setItem(DKEY, JSON.stringify(l)); } catch { /* ignore */ } };
function demoResponses(): PopupResponse[] {
  try { const r = JSON.parse(localStorage.getItem(RKEY) || "null"); if (Array.isArray(r)) return r; } catch { /* ignore */ }
  return [
    { id: "r1", popup_id: "pp1", answers: { items: "3 manteaux adulte, 2 écharpes", size: "M, L", state: "Très bon état", city: "Dijon", pickup: "Je dépose moi-même", contact: "06 12 34 56 78" }, photo_url: "/img/don-vetements.jpg", status: "nouveau", created_at: new Date(Date.now() - 36e5).toISOString() },
    { id: "r2", popup_id: "pp1", answers: { items: "Couvertures et pulls enfant", size: "6 et 8 ans", state: "Bon état", city: "Chenôve", pickup: "À récupérer chez moi", contact: "claire.f@exemple.fr" }, photo_url: null, status: "traite", created_at: new Date(Date.now() - 864e5).toISOString() },
  ];
}
const live = () => !!supabase && !isDemo;

/* ───────── API ───────── */
export async function listPopups(all = false): Promise<Popup[]> {
  if (!live()) { const l = demoList(); return all ? l : l.filter((p) => p.active); }
  let q = supabase!.from("popups").select("*").order("priority", { ascending: false }).order("created_at", { ascending: false });
  if (!all) q = q.eq("active", true);
  const { data } = await q;
  return (data ?? []) as Popup[];
}
export async function savePopup(p: Partial<Popup> & { id?: string }): Promise<{ ok: boolean; error?: string; id?: string }> {
  if (!live()) {
    const l = demoList(); const id = p.id ?? "pp" + Math.random().toString(36).slice(2, 7);
    const i = l.findIndex((x) => x.id === id);
    if (i >= 0) l[i] = { ...l[i], ...p } as Popup; else l.unshift({ ...(TEMPLATES.at(-1)!.make()), ...p, id } as Popup);
    demoSave(l); return { ok: true, id };
  }
  const { id, views: _v, clicks: _c, ...rest } = p; // eslint-disable-line @typescript-eslint/no-unused-vars
  const row = { ...rest, starts_at: rest.starts_at || null, ends_at: rest.ends_at || null, updated_at: new Date().toISOString() };
  const r = id ? await supabase!.from("popups").update(row).eq("id", id).select("id").single() : await supabase!.from("popups").insert(row).select("id").single();
  return r.error ? { ok: false, error: r.error.message } : { ok: true, id: r.data.id };
}
export async function deletePopup(id: string) {
  if (!live()) return demoSave(demoList().filter((x) => x.id !== id));
  await supabase!.from("popups").delete().eq("id", id);
}
export async function hit(id: string, what: "view" | "click") {
  if (!live()) { const l = demoList(); const p = l.find((x) => x.id === id); if (p) { if (what === "view") p.views++; else p.clicks++; demoSave(l); } return; }
  await supabase!.rpc("popup_hit", { p: id, what });
}
/** Envoie un fichier (photo ou vidéo) dans le stockage public « popups ». */
export async function upload(file: File, folder: "medias" | "reponses"): Promise<string | null> {
  if (!live()) return URL.createObjectURL(file);
  const path = `${folder}/${Date.now()}-${file.name.normalize("NFD").replace(/[^\w.-]/g, "_")}`;
  const { error } = await supabase!.storage.from("popups").upload(path, file, { contentType: file.type, upsert: false });
  if (error) return null;
  return supabase!.storage.from("popups").getPublicUrl(path).data.publicUrl;
}
export async function respond(popupId: string, answers: Record<string, string>, photo: File | null, userId?: string) {
  const photo_url = photo ? await upload(photo, "reponses") : null;
  if (!live()) {
    const l = demoResponses(); l.unshift({ id: "r" + Date.now(), popup_id: popupId, answers, photo_url, status: "nouveau", created_at: new Date().toISOString() });
    try { localStorage.setItem(RKEY, JSON.stringify(l)); } catch { /* ignore */ } return true;
  }
  const { error } = await supabase!.from("popup_responses").insert({ popup_id: popupId, answers, photo_url, user_id: userId ?? null });
  return !error;
}
export async function listResponses(): Promise<PopupResponse[]> {
  if (!live()) return demoResponses();
  const { data } = await supabase!.from("popup_responses").select("*").order("created_at", { ascending: false }).limit(300);
  return (data ?? []) as PopupResponse[];
}
export async function setResponseStatus(id: string, status: PopupResponse["status"]) {
  if (!live()) { const l = demoResponses().map((r) => (r.id === id ? { ...r, status } : r)); try { localStorage.setItem(RKEY, JSON.stringify(l)); } catch { /* ignore */ } return; }
  await supabase!.from("popup_responses").update({ status }).eq("id", id);
}

/* ───────── Règles d'affichage ───────── */
const SEEN = "koineo-popup-seen";
const seenMap = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(SEEN) || "{}"); } catch { return {}; } };
const sessionSeen = (id: string) => { try { return sessionStorage.getItem("koineo-pp-" + id) === "1"; } catch { return false; } };
export function markSeen(id: string) {
  try { const m = seenMap(); m[id] = Date.now(); localStorage.setItem(SEEN, JSON.stringify(m)); sessionStorage.setItem("koineo-pp-" + id, "1"); } catch { /* ignore */ }
}
export function eligible(p: Popup, path: string, role: "visiteur" | "membre" | "pro" | "admin") {
  const now = Date.now();
  if (p.starts_at && +new Date(p.starts_at) > now) return false;
  if (p.ends_at && +new Date(p.ends_at) < now) return false;
  if (!p.pages.includes("*") && !p.pages.some((x) => (x === "/" ? path === "/" : path.startsWith(x)))) return false;
  if (p.audience === "visiteurs" && role !== "visiteur") return false;
  if (p.audience === "membres" && role === "visiteur") return false;
  if (p.audience === "pros" && role !== "pro" && role !== "admin") return false;
  if (sessionSeen(p.id)) return false; // jamais deux fois dans la même visite
  const last = seenMap()[p.id];
  if (!last) return true;
  const days = (now - last) / 864e5;
  switch (p.frequency) {
    case "une_fois": return false;
    case "chaque_visite": return true;
    case "chaque_jour": return days >= 1;
    case "chaque_semaine": return days >= 7;
    case "tous_les_n_jours": return days >= p.every_days;
  }
}

/** Lien YouTube ou Vimeo → adresse intégrable ; sinon null (fichier vidéo direct). */
export function embedUrl(u: string) {
  const y = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (y) return `https://www.youtube-nocookie.com/embed/${y[1]}?rel=0`;
  const v = u.match(/vimeo\.com\/(\d+)/);
  if (v) return `https://player.vimeo.com/video/${v[1]}`;
  return null;
}
