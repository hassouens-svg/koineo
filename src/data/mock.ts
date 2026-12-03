// Données de démonstration (utilisées tant que Supabase n'est pas connecté).
// Positions volontairement approximatives (zone ~500 m), jamais l'adresse exacte.
// Photos : Unsplash (voir docs/CREDITS.md) — noms fictifs.

export const img = (name: string) => `/img/${name}.jpg`;

export type MapKind = "membre" | "entrepreneur" | "pro" | "service" | "eglise" | "asso" | "evenement" | "emploi";

/** Uniquement des teintes de la charte (bleu nuit, bordeaux, or) */
export const KIND_META: Record<MapKind, { label: string; color: string }> = {
  membre: { label: "Membres", color: "#182B45" },
  entrepreneur: { label: "Entrepreneurs", color: "#762F43" },
  pro: { label: "Professionnels", color: "#2A4468" },
  service: { label: "Prestataires", color: "#933B54" },
  eglise: { label: "Églises", color: "#9E7F45" },
  asso: { label: "Associations", color: "#C7A66A" },
  evenement: { label: "Événements", color: "#C27D91" },
  emploi: { label: "Opportunités", color: "#7F93B0" },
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

export const CATEGORIES = [
  { label: "Informatique & web", photo: img("cat-tech"), count: 128 },
  { label: "Photo & vidéo", photo: img("cat-photo2"), count: 64 },
  { label: "Événementiel", photo: img("cat-event"), count: 91 },
  { label: "Traiteur", photo: img("cat-food2"), count: 47 },
  { label: "Coiffure & beauté", photo: img("cat-salon"), count: 76 },
  { label: "Bâtiment & travaux", photo: img("cat-build"), count: 58 },
  { label: "Formation & coaching", photo: img("cat-training"), count: 83 },
  { label: "Mariage", photo: img("cat-wedding"), count: 39 },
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
