// Données de démonstration (utilisées tant que Supabase n'est pas connecté).
import { PROVIDERS, spot } from "./directory";
import { PROJECTS, PROJECT_SPOTS } from "./associes";
// Positions volontairement approximatives (zone ~500 m), jamais l'adresse exacte.
// Photos : Unsplash (voir docs/CREDITS.md) — noms fictifs.

export const img = (name: string) => `/img/${name}.jpg`;

export type MapKind = "membre" | "entrepreneur" | "projet" | "pro" | "service" | "eglise" | "asso" | "evenement" | "emploi";

/** Uniquement des teintes de la charte (bleu nuit, bordeaux, or) */
export const KIND_META: Record<MapKind, { label: string; color: string }> = {
  membre: { label: "Membres", color: "#4E95CF" },
  entrepreneur: { label: "Entrepreneurs", color: "#762F43" },
  projet: { label: "Projets à rejoindre", color: "#B08A4A" },
  pro: { label: "Professionnels", color: "#182B45" },
  service: { label: "Prestataires", color: "#2F76B4" },
  eglise: { label: "Églises", color: "#C7A66A" },
  asso: { label: "Associations", color: "#9E7F45" },
  evenement: { label: "Événements", color: "#933B54" },
  emploi: { label: "Opportunités", color: "#56698A" },
};

export type MapItem = {
  id: string; kind: MapKind; name: string; subtitle: string; lat: number; lng: number; city: string;
  bio: string; tags: string[]; photo: string; verified?: boolean; age?: number;
};

export const CENTER = { lat: 47.322, lng: 5.0415, city: "Dijon" };

export const MAP_ITEMS: MapItem[] = [
  { id: "m1", kind: "membre", name: "Chloé", subtitle: "Étudiante en design", age: 22, lat: 47.3314, lng: 5.0223, city: "Dijon", photo: img("p-chloe"), bio: "Passionnée de graphisme et de louange. Je cherche un stage en studio créatif.", tags: ["Figma", "Illustration", "Louange"] },
  { id: "m2", kind: "pro", name: "Ben Lefèvre", subtitle: "Développeur web freelance", age: 29, lat: 47.3358, lng: 5.0502, city: "Dijon", photo: img("p-ben"), bio: "Sites vitrines, e-commerce et applications. 8 ans d'expérience.", tags: ["React", "Shopify", "SEO"], verified: true },
  { id: "m3", kind: "entrepreneur", name: "Ava Mensah", subtitle: "Fondatrice · Ava Traiteur", lat: 47.3132, lng: 5.0657, city: "Dijon", photo: img("p-ava"), bio: "Traiteur afro-fusion pour mariages, baptêmes et séminaires.", tags: ["Traiteur", "Événementiel"], verified: true },
  { id: "m4", kind: "service", name: "Kai Studio", subtitle: "Photographe & vidéaste", lat: 47.3071, lng: 5.0270, city: "Dijon", photo: img("p-kai"), bio: "Captation de cultes, clips, mariages. Drone certifié.", tags: ["Vidéo", "Drone", "Mariage"], verified: true },
  { id: "m5", kind: "membre", name: "Liam", subtitle: "Infirmier", age: 24, lat: 47.3454, lng: 5.0099, city: "Dijon", photo: img("p-liam"), bio: "Nouveau à Dijon, j'aimerais rencontrer des jeunes de la communauté.", tags: ["Sport", "Musique"] },
  { id: "m6", kind: "eglise", name: "Église Le Rocher", subtitle: "Église évangélique · 350 membres", lat: 47.3263, lng: 5.0735, city: "Dijon", photo: img("worship-hands"), bio: "Culte le dimanche à 10h. Groupes de jeunes, chorale, aide alimentaire.", tags: ["Culte 10h", "Jeunesse"], verified: true },
  { id: "m7", kind: "asso", name: "Les Mains Ouvertes", subtitle: "Association solidaire", lat: 47.2986, lng: 5.0526, city: "Dijon", photo: img("sol-boxes"), bio: "Collecte de vêtements, aide aux devoirs et accompagnement administratif.", tags: ["Solidarité", "Bénévolat"], verified: true },
  { id: "m8", kind: "evenement", name: "Afterwork Entrepreneurs", subtitle: "Jeu. 18h30 · 24 inscrits", lat: 47.3195, lng: 5.0356, city: "Dijon", photo: img("biz-friends"), bio: "Networking, témoignages et pitchs de 3 minutes. Entrée libre.", tags: ["Networking", "Gratuit"] },
  { id: "m9", kind: "emploi", name: "Assistant·e de direction", subtitle: "CDI · Groupe Horizon", lat: 47.3339, lng: 5.0812, city: "Dijon", photo: img("biz-cowork"), bio: "PME de 40 salariés recherche assistant·e polyvalent·e.", tags: ["CDI", "Temps plein"] },
  { id: "m10", kind: "membre", name: "Maria", subtitle: "Professeure de piano", age: 31, lat: 47.3088, lng: 5.0066, city: "Dijon", photo: img("p-maria"), bio: "Cours de piano tous niveaux, enfants et adultes.", tags: ["Piano", "Cours"] },
  { id: "m11", kind: "service", name: "Grâce Beauté", subtitle: "Coiffure afro & tresses", lat: 47.3500, lng: 5.0418, city: "Dijon", photo: img("p-grace"), bio: "À domicile ou en salon. Tresses, locks, soins naturels.", tags: ["Coiffure", "Domicile"] },
  { id: "m12", kind: "entrepreneur", name: "Samuel Kouassi", subtitle: "Artisan rénovation", lat: 47.2952, lng: 5.0219, city: "Chenôve", photo: img("p-samuel"), bio: "Peinture, placo, petits travaux. Devis gratuit sous 48h.", tags: ["Bâtiment", "Devis 48h"], verified: true },
  { id: "m13", kind: "eglise", name: "Paroisse Saint-Michel", subtitle: "Catholique · Centre-ville", lat: 47.3218, lng: 5.0496, city: "Dijon", photo: img("bible"), bio: "Messes quotidiennes, aumônerie étudiante, chorale.", tags: ["Messe", "Étudiants"] },
  { id: "m14", kind: "evenement", name: "Soirée louange", subtitle: "Sam. 20h · Place Darcy", lat: 47.3247, lng: 5.0283, city: "Dijon", photo: img("hero-worship"), bio: "Soirée de louange inter-églises en plein air.", tags: ["Louange", "Inter-églises"] },
];

export type Listing = { id: string; title: string; seller: string; sellerPhoto: string; price: string; unit?: string; category: string; rating: number; reviews: number; city: string; photo: string; verified?: boolean; tag?: string };

export const LISTINGS: Listing[] = [
  { id: "l1", title: "Création de site vitrine premium", seller: "Ben Lefèvre", sellerPhoto: img("p-ben"), price: "690 €", category: "Informatique", rating: 4.9, reviews: 38, city: "Dijon", photo: img("cat-tech"), verified: true, tag: "Top prestataire" },
  { id: "l2", title: "Captation vidéo de culte en 4K", seller: "Kai Studio", sellerPhoto: img("p-kai"), price: "250 €", unit: "/ prestation", category: "Audiovisuel", rating: 5.0, reviews: 21, city: "Dijon", photo: img("cat-photo"), verified: true },
  { id: "l3", title: "Traiteur mariage — 100 couverts", seller: "Ava Mensah", sellerPhoto: img("p-ava"), price: "Sur devis", category: "Restauration", rating: 4.8, reviews: 54, city: "Dijon", photo: img("cat-food"), verified: true, tag: "Populaire" },
  { id: "l4", title: "Décoration de mariage & réception", seller: "Noémie Déco", sellerPhoto: img("p-noemie"), price: "dès 450 €", category: "Événementiel", rating: 4.7, reviews: 12, city: "Beaune", photo: img("cat-event") },
  { id: "l5", title: "Formation prise de parole en public", seller: "Esther Conseil", sellerPhoto: img("p-esther"), price: "60 €", unit: "/ heure", category: "Formation", rating: 5.0, reviews: 9, city: "Lyon", photo: img("cat-training"), verified: true },
  { id: "l6", title: "Tresses & soins naturels à domicile", seller: "Grâce Beauté", sellerPhoto: img("p-grace"), price: "dès 45 €", category: "Beauté", rating: 4.9, reviews: 87, city: "Dijon", photo: img("cat-hair"), tag: "Nouveau" },
  { id: "l7", title: "Rénovation intérieure, peinture, placo", seller: "Samuel Kouassi", sellerPhoto: img("p-samuel"), price: "Devis 48h", category: "Bâtiment", rating: 4.6, reviews: 33, city: "Chenôve", photo: img("cat-build"), verified: true },
  { id: "l8", title: "Reportage photo de mariage", seller: "Kai Studio", sellerPhoto: img("p-kai"), price: "dès 890 €", category: "Audiovisuel", rating: 4.9, reviews: 17, city: "Dijon", photo: img("cat-wedding") },
];

export const CATEGORY_NAMES = ["Informatique", "Audiovisuel", "Événementiel", "Restauration", "Beauté", "Bâtiment", "Formation", "Transport", "Administratif", "Immobilier", "Bien-être", "Graphisme"];

export const JOBS = [
  { id: "j1", title: "Assistant·e de direction", company: "Groupe Horizon", type: "CDI", city: "Dijon", distance: "2 km", salary: "28–32 k€", posted: "il y a 2 j", photo: img("biz-cowork") },
  { id: "j2", title: "Développeur·se React", company: "Lumen Tech", type: "Freelance", city: "Télétravail", distance: "—", salary: "450 €/j", posted: "aujourd'hui", photo: img("biz-laptop") },
  { id: "j3", title: "Animateur·rice jeunesse", company: "Église Le Rocher", type: "CDD", city: "Dijon", distance: "1 km", salary: "SMIC +", posted: "il y a 4 j", photo: img("conference") },
  { id: "j4", title: "Chargé·e de communication", company: "Mission Espoir", type: "Alternance", city: "Lyon", distance: "190 km", salary: "Selon grille", posted: "il y a 1 sem.", photo: img("biz-meeting") },
  { id: "j5", title: "Stage photographe", company: "Kai Studio", type: "Stage", city: "Dijon", distance: "3 km", salary: "Gratification", posted: "hier", photo: img("cat-photo") },
];

export const SOLIDARITY = [
  { id: "s1", kind: "Don", title: "Poussette et siège auto", who: "Famille Ndiaye", city: "Dijon", photo: img("sol-boxes") },
  { id: "s2", kind: "Troc", title: "Un logo contre une séance photo", who: "Chloé", city: "Dijon", photo: img("cat-photo2") },
  { id: "s3", kind: "Entraide", title: "Aide au déménagement samedi", who: "Liam", city: "Talant", photo: img("hands-help") },
  { id: "s4", kind: "Logement", title: "Chambre pour étudiant·e", who: "Maria", city: "Dijon", photo: img("biz-students") },
  { id: "s5", kind: "Collecte", title: "Rénovation de la salle des jeunes", who: "Église Le Rocher", city: "Dijon", photo: img("sol-kids"), progress: 68 },
  { id: "s6", kind: "Administratif", title: "Aide dossier CAF / titre de séjour", who: "Les Mains Ouvertes", city: "Dijon", photo: img("notes") },
];

export const POSTS = [
  { id: "p1", author: "Ava Mensah", photo: img("p-ava"), role: "Fondatrice · Ava Traiteur", time: "2 h", text: "Nous recrutons deux extras pour la saison des mariages. Expérience en service appréciée — écrivez-moi !", likes: 48, comments: 12, image: img("cat-food") },
  { id: "p2", author: "Lumen Tech", photo: img("p-marc"), role: "Entreprise · 12 salariés", time: "5 h", text: "Appel d'offres : refonte de l'intranet d'une fédération d'églises. Budget 8–12 k€. Réponses avant le 20/12.", likes: 31, comments: 7, tender: true },
  { id: "p3", author: "Samuel Kouassi", photo: img("p-samuel"), role: "Artisan rénovation", time: "1 j", text: "Chantier terminé pour l'Église Le Rocher : la nouvelle salle des jeunes a été livrée en trois semaines.", likes: 112, comments: 23, image: img("cat-build") },
];

export const CONVERSATIONS = [
  { id: "c1", name: "Ben Lefèvre", photo: img("p-ben"), last: "Je vous envoie le devis ce soir.", time: "14:02", unread: 2, context: "Site vitrine premium" },
  { id: "c2", name: "Église Le Rocher", photo: img("worship-hands"), last: "Merci pour la captation de dimanche !", time: "11:47", unread: 0 },
  { id: "c3", name: "Ava Mensah", photo: img("p-ava"), last: "Êtes-vous disponible le 14 juin ?", time: "hier", unread: 1, context: "Traiteur mariage" },
  { id: "c4", name: "Chloé", photo: img("p-chloe"), last: "Parfait, on fait le troc logo ↔ photos.", time: "lun.", unread: 0 },
];

export const MEMBERS = [
  { name: "Ben Lefèvre", role: "Développeur web", city: "Dijon", photo: img("p-ben"), verified: true },
  { name: "Ava Mensah", role: "Traiteur", city: "Dijon", photo: img("p-ava"), verified: true },
  { name: "Esther Moreau", role: "Coach professionnelle", city: "Lyon", photo: img("p-esther"), verified: true },
  { name: "Samuel Kouassi", role: "Artisan rénovation", city: "Chenôve", photo: img("p-samuel"), verified: true },
  { name: "Julie Bernard", role: "Avocate", city: "Paris", photo: img("p-julie"), verified: true },
  { name: "Kai Durand", role: "Photographe & vidéaste", city: "Dijon", photo: img("p-kai"), verified: true },
  { name: "Inès Haddad", role: "Expert-comptable", city: "Marseille", photo: img("p-ines"), verified: true },
  { name: "Paul Girard", role: "Agent immobilier", city: "Bordeaux", photo: img("p-paul") },
  { name: "Grâce Nkemba", role: "Coiffeuse afro", city: "Dijon", photo: img("p-grace"), verified: true },
  { name: "David Martin", role: "Consultant RH", city: "Lille", photo: img("p-david") },
  { name: "Sarah Lemoine", role: "Graphiste", city: "Nantes", photo: img("p-sarah"), verified: true },
  { name: "Marc Aubert", role: "Dirigeant · Lumen Tech", city: "Lyon", photo: img("p-marc"), verified: true },
];

export const ME = { name: "Nathan Mbeki", first: "Nathan", role: "Consultant marketing · Fondateur de Lumen Studio", city: "Dijon", photo: img("p-nathan") };

/* ───────── Catégories du cahier des charges (Pôle 1) ───────── */
export type Category = { slug: string; label: string; short: string; photo: string; count: number; subs: string[] };
export const CATEGORIES: Category[] = [
  { slug: "numerique", label: "Informatique et numérique", short: "Numérique", photo: img("cat-tech"), count: 128, subs: ["Création de site web", "Application mobile", "Maintenance informatique", "Référencement (SEO)", "Formation bureautique"] },
  { slug: "graphisme", label: "Communication et graphisme", short: "Graphisme", photo: img("notes"), count: 74, subs: ["Logo et identité", "Flyers et affiches", "Réseaux sociaux", "Rédaction", "Impression"] },
  { slug: "beaute", label: "Coiffure et beauté", short: "Beauté", photo: img("cat-salon"), count: 96, subs: ["Coiffure afro", "Tresses et locks", "Maquillage", "Onglerie", "Barbier"] },
  { slug: "evenementiel", label: "Événementiel et décoration", short: "Événementiel", photo: img("cat-event"), count: 91, subs: ["Décoration de mariage", "Sonorisation", "Location de salle", "Animation", "Wedding planner"] },
  { slug: "audiovisuel", label: "Photographie et audiovisuel", short: "Audiovisuel", photo: img("cat-photo2"), count: 64, subs: ["Photographe", "Vidéaste", "Captation de culte", "Montage vidéo", "Drone"] },
  { slug: "formation", label: "Formation et accompagnement", short: "Formation", photo: img("cat-training"), count: 83, subs: ["Soutien scolaire", "Cours de musique", "Coaching professionnel", "Langues", "Prise de parole"] },
  { slug: "batiment", label: "Bâtiment et bricolage", short: "Bâtiment", photo: img("cat-build"), count: 58, subs: ["Peinture", "Plomberie", "Électricité", "Rénovation", "Petits travaux"] },
  { slug: "transport", label: "Transport et logistique", short: "Transport", photo: img("sol-boxes"), count: 37, subs: ["Déménagement", "Livraison", "Chauffeur", "Location de véhicule", "Transport de groupe"] },
  { slug: "administratif", label: "Services administratifs", short: "Administratif", photo: img("bible-hands"), count: 42, subs: ["Comptabilité", "Juridique", "Démarches administratives", "Secrétariat", "Assurances"] },
  { slug: "immobilier", label: "Immobilier", short: "Immobilier", photo: img("biz-team"), count: 29, subs: ["Location", "Achat et vente", "Colocation", "Gestion locative", "Diagnostics"] },
  { slug: "traiteur", label: "Restauration et traiteur", short: "Traiteur", photo: img("cat-food2"), count: 47, subs: ["Traiteur mariage", "Pâtisserie", "Cuisine africaine", "Repas d'église", "Chef à domicile"] },
  { slug: "bien-etre", label: "Bien-être et accompagnement", short: "Bien-être", photo: img("hands-help"), count: 33, subs: ["Écoute et accompagnement", "Sport et coaching", "Massage", "Nutrition", "Aide aux aînés"] },
];

export const LISTING_DETAILS: Record<string, { desc: string; includes: string[]; delay: string; cat: string }> = {
  l1: { cat: "numerique", desc: "Site vitrine sur mesure pour indépendants, associations et églises : maquette, développement, mise en ligne et formation à la prise en main.", includes: ["Maquette personnalisée", "Jusqu'à 6 pages", "Formulaire de contact", "Référencement de base", "Formation 1 h"], delay: "3 semaines" },
  l2: { cat: "audiovisuel", desc: "Captation de culte, conférence ou concert en multicaméra 4K, avec son professionnel et diffusion en direct possible.", includes: ["3 caméras 4K", "Prise de son", "Montage", "Diffusion en direct (option)"], delay: "Sous 7 jours" },
  l3: { cat: "traiteur", desc: "Cuisine afro-fusion pour mariages, baptêmes et séminaires. Service, vaisselle et dressage inclus.", includes: ["Menu personnalisé", "Dégustation", "Service en salle", "Vaisselle"], delay: "Réservation 2 mois avant" },
  l4: { cat: "evenementiel", desc: "Décoration complète de salle de réception : arches, centres de table, éclairage et mise en place le jour J.", includes: ["Visite technique", "Installation", "Démontage"], delay: "Selon date" },
  l5: { cat: "formation", desc: "Gagner en assurance à l'oral : prédication, présentation professionnelle, prise de parole en réunion.", includes: ["Séance individuelle", "Exercices filmés", "Plan de progression"], delay: "Sous 48 h" },
  l6: { cat: "beaute", desc: "Tresses, locks et soins naturels, à domicile ou en salon, pour femmes, hommes et enfants.", includes: ["Conseil", "Soin du cuir chevelu", "Produits naturels"], delay: "Sous 3 jours" },
  l7: { cat: "batiment", desc: "Peinture, placo, petits travaux de rénovation. Devis gratuit envoyé sous 48 heures.", includes: ["Visite gratuite", "Devis détaillé", "Nettoyage du chantier"], delay: "Devis sous 48 h" },
  l8: { cat: "audiovisuel", desc: "Reportage photo de mariage, de la préparation à la soirée, avec galerie en ligne.", includes: ["Préparatifs", "Cérémonie", "Soirée", "Galerie privée"], delay: "Livraison 4 semaines" },
};

export const PROS = MEMBERS.map((m, i) => ({
  id: `p${i + 1}`, ...m,
  rating: [4.9, 4.8, 5.0, 4.6, 4.9, 5.0, 4.7, 4.5, 4.9, 4.6, 4.8, 4.9][i],
  reviews: [38, 54, 9, 33, 21, 17, 26, 8, 87, 12, 19, 44][i],
  skills: [["React", "Shopify", "SEO"], ["Traiteur", "Mariage"], ["Coaching", "Prise de parole"], ["Peinture", "Placo"], ["Droit du travail", "Associations"], ["Vidéo", "Drone"], ["Comptabilité", "Paie"], ["Location", "Vente"], ["Tresses", "Locks"], ["Recrutement", "RH"], ["Identité visuelle", "Print"], ["Direction", "Digital"]][i],
  bio: "Membre de la communauté, je mets mes compétences au service des particuliers, des entreprises et des églises.",
}));

export const EVENTS = [
  { id: "e1", title: "Soirée louange inter-églises", date: "Sam. 13 déc.", time: "20 h", place: "Place Darcy, Dijon", by: "Collectif Dijon Louange", going: 214 },
  { id: "e2", title: "Afterwork entrepreneurs chrétiens", date: "Jeu. 18 déc.", time: "18 h 30", place: "Lumen Studio, Dijon", by: "KOINÉO Business", going: 24 },
  { id: "e3", title: "Collecte de vêtements d'hiver", date: "Dim. 21 déc.", time: "14 h", place: "Les Mains Ouvertes", by: "Les Mains Ouvertes", going: 38 },
  { id: "e4", title: "Atelier CV et entretien", date: "Mer. 7 janv.", time: "19 h", place: "Église Le Rocher", by: "Église Le Rocher", going: 17 },
];

export const CHURCHES = [
  { id: "c1", name: "Église Le Rocher", type: "Église évangélique", city: "Dijon", members: 350, photo: img("worship-hands"), verified: true, need: "Recherche un vidéaste pour la captation du dimanche" },
  { id: "c2", name: "Paroisse Saint-Michel", type: "Paroisse catholique", city: "Dijon", members: 600, photo: img("bible"), verified: true, need: "Recherche un développeur web pour le site paroissial" },
  { id: "c3", name: "Les Mains Ouvertes", type: "Association solidaire", city: "Dijon", members: 45, photo: img("sol-boxes"), verified: true, need: "Recherche des bénévoles pour l'aide aux devoirs" },
  { id: "c4", name: "Centre Chrétien de Lyon", type: "Église protestante", city: "Lyon", members: 900, photo: img("conference"), verified: true, need: "Recherche un prestataire de sonorisation" },
  { id: "c5", name: "Jeunesse en Mission", type: "Ministère jeunesse", city: "Besançon", members: 120, photo: img("biz-students"), need: "Recherche un décorateur pour le camp d'été" },
  { id: "c6", name: "Église Vie Nouvelle", type: "Église évangélique", city: "Beaune", members: 180, photo: img("worship-neon"), need: "Recherche un traiteur pour le repas de Noël" },
];

export const TENDERS = [
  { id: "t1", title: "Refonte de l'intranet d'une fédération d'églises", by: "Lumen Tech", budget: "8–12 k€", deadline: "20 déc.", offers: 6 },
  { id: "t2", title: "Sonorisation pour un concert de 800 personnes", by: "Centre Chrétien de Lyon", budget: "3–5 k€", deadline: "5 janv.", offers: 3 },
  { id: "t3", title: "Identité visuelle d'une association jeunesse", by: "Jeunesse en Mission", budget: "1,5 k€", deadline: "10 janv.", offers: 9 },
];

export const GROUPS = [
  { name: "Entrepreneurs Bourgogne", members: 312 }, { name: "Créatifs & médias", members: 198 },
  { name: "Femmes entrepreneures", members: 254 }, { name: "Tech & numérique", members: 176 },
];

export const NOTIFS = [
  { t: "Ben Lefèvre a répondu à votre demande de devis", time: "il y a 5 min", kind: "devis", unread: true },
  { t: "Nouvel événement près de chez vous : Soirée louange inter-églises", time: "il y a 1 h", kind: "evenement", unread: true },
  { t: "Ava Mensah a accepté votre demande de connexion", time: "il y a 3 h", kind: "connexion", unread: false },
  { t: "Une offre correspond à votre alerte « Communication · Dijon »", time: "hier", kind: "emploi", unread: false },
  { t: "Votre annonce « Accompagnement marketing » a été validée", time: "lun.", kind: "annonce", unread: false },
];

/* Détails des événements (photo, description, catégorie) */
export const EVENT_DETAILS: Record<string, { photo: string; kind: string; desc: string }> = {
  e1: { photo: img("worship-neon"), kind: "Louange", desc: "Une soirée de louange qui réunit les églises de Dijon. Entrée libre, ouverte à tous." },
  e2: { photo: img("biz-cowork"), kind: "Business", desc: "Rencontrer d'autres entrepreneurs chrétiens, présenter son activité, trouver des partenaires." },
  e3: { photo: img("sol-boxes"), kind: "Solidarité", desc: "Collecte de manteaux, couvertures et vêtements chauds pour les familles accompagnées." },
  e4: { photo: img("conference"), kind: "Formation", desc: "Atelier pratique : rédiger son CV, préparer un entretien, se présenter en deux minutes." },
};

/* Pages entreprises (Business Network) */
export const COMPANIES_PUB = [
  { id: "co1", name: "Lumen Tech", sector: "Numérique", city: "Dijon", staff: "6–20 salariés", photo: img("biz-laptop"), logo: img("p-marc"), verified: true, desc: "Agence web : sites, applications et intranets pour les entreprises, églises et associations." },
  { id: "co2", name: "Groupe Horizon", sector: "Conseil", city: "Dijon", staff: "21–50 salariés", photo: img("biz-meeting"), logo: img("p-david"), verified: true, desc: "Conseil en organisation et accompagnement des dirigeants." },
  { id: "co3", name: "Kai Studio", sector: "Audiovisuel", city: "Dijon", staff: "1–5 salariés", photo: img("cat-photo"), logo: img("p-kai"), verified: true, desc: "Photo, vidéo et captation de cultes et d'événements." },
  { id: "co4", name: "Mission Espoir", sector: "Associatif", city: "Lyon", staff: "6–20 salariés", photo: img("sol-volunteer"), logo: img("p-sarah"), verified: true, desc: "Association d'accompagnement social et d'insertion professionnelle." },
  { id: "co5", name: "Bâti Concept", sector: "Bâtiment", city: "Chenôve", staff: "6–20 salariés", photo: img("cat-build"), logo: img("p-samuel"), verified: false, desc: "Rénovation intérieure, peinture, plâtrerie et petits travaux." },
  { id: "co6", name: "Ava Traiteur", sector: "Restauration", city: "Dijon", staff: "1–5 salariés", photo: img("cat-food"), logo: img("p-ava"), verified: true, desc: "Traiteur pour mariages, baptêmes, repas d'église et séminaires." },
];

/* Détails des appels d'offres */
export const TENDER_DETAILS: Record<string, { desc: string; needs: string[]; city: string; cat: string }> = {
  t1: { desc: "Une fédération de 40 églises souhaite refaire son intranet : annuaire, agenda partagé, documents et espace par église.", needs: ["Développement web", "Gestion des droits par église", "Formation des administrateurs"], city: "Dijon / à distance", cat: "Numérique" },
  t2: { desc: "Concert de louange en plein air : sonorisation, lumières et régie pour environ 800 personnes.", needs: ["Sonorisation façade et retours", "Éclairage scène", "Technicien sur place"], city: "Lyon", cat: "Événementiel" },
  t3: { desc: "Création de l'identité visuelle d'une association jeunesse : logo, charte, gabarits pour les réseaux sociaux.", needs: ["Logo et déclinaisons", "Charte graphique", "Gabarits réseaux sociaux"], city: "À distance", cat: "Graphisme" },
};

/* ───────── Annuaire élargi (voir directory.ts) ───────── */
const CAT_LABEL: Record<string, string> = { numerique: "Informatique", graphisme: "Graphisme", beaute: "Beauté", evenementiel: "Événementiel", audiovisuel: "Audiovisuel", formation: "Formation", batiment: "Bâtiment", transport: "Transport", administratif: "Administratif", immobilier: "Immobilier", traiteur: "Restauration", "bien-etre": "Bien-être" };
PROVIDERS.forEach((d, i) => {
  const id = `l${9 + i}`;
  LISTINGS.push({ id, title: d.offer.title, seller: d.name, sellerPhoto: d.photo, price: d.offer.price, unit: d.offer.unit, category: CAT_LABEL[d.cat], rating: d.rating, reviews: d.reviews, city: d.city, photo: d.offer.photo, verified: d.verified, tag: d.offer.tag });
  LISTING_DETAILS[id] = { cat: d.cat, desc: d.offer.desc, includes: d.offer.includes, delay: d.offer.delay };
  PROS.push({ id: `p${13 + i}`, name: d.name, role: d.role, city: d.city, photo: d.photo, verified: !!d.verified, rating: d.rating, reviews: d.reviews, skills: d.skills, bio: d.bio });
  const [lat, lng] = spot(d.city, i + 3);
  MAP_ITEMS.push({ id: `d${i + 1}`, kind: d.kind, name: d.name, subtitle: d.role, lat, lng, city: d.city, photo: d.photo, bio: d.bio, tags: d.skills, verified: d.verified });
});

/* Projets qui cherchent un associé, visibles sur la carte */
PROJECTS.forEach((p) => {
  const [lat, lng] = PROJECT_SPOTS[p.id];
  MAP_ITEMS.push({ id: p.id, kind: "projet", name: p.name, subtitle: `Cherche : ${p.seeking}`, lat, lng, city: p.city, photo: p.founder.photo, bio: p.pitch, tags: p.wants, verified: p.founder.verified });
});
