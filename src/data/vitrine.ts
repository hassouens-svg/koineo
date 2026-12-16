// Exemples de vitrine : ils montrent à quoi ressemble KOINÉO avant l'arrivée des vrais vendeurs.
// Toujours affichés avec la mention « Exemple », jamais achetables, et retirés
// automatiquement quand une catégorie compte assez de vraies offres (voir useVitrine).
import type { Theme } from "../lib/shop";

const I = (n: string) => `/img/${n}.jpg`;
export const CITIES = ["Dijon", "Lyon", "Paris", "Marseille"] as const;
export const CATS: [string, string][] = [
  ["beaute", "Coiffure et beauté"], ["traiteur", "Cuisine et traiteur"], ["cours", "Cours et soutien scolaire"], ["musique", "Musique et louange"],
  ["photo", "Photo et vidéo"], ["evenement", "Événementiel"], ["maison", "Maison et petits travaux"], ["numerique", "Numérique et graphisme"],
  ["mode", "Mode et créations"], ["livres", "Livres et objets"], ["autre", "Autre"],
];
export const catLabel = (c?: string | null) => CATS.find(([k]) => k === c)?.[1] ?? "Autre";

export type VShop = { id: string; name: string; city: string; tagline: string; about: string; theme: Theme; cover: string; logo: string; highlights: string[] };
export type VOffer = { id: string; shop: string; title: string; kind: "produit" | "prestation"; cat: string; price: number; photo: string; duration?: string; place?: string; description: string };

export const VSHOPS: VShop[] = [
  { id: "v-grace", name: "Grâce Tresses & Soins", city: "Dijon", tagline: "Coiffure afro à domicile, tresses et soins naturels", about: "Coiffeuse depuis 12 ans, je me déplace chez vous à Dijon et alentours. Tresses, nattes collées, vanilles, soins hydratants pour cheveux crépus et bouclés.", theme: "bordeaux", cover: I("cat-hair"), logo: I("p-grace"), highlights: ["À domicile", "Produits naturels", "Enfants bienvenus"] },
  { id: "v-ava", name: "Ava Traiteur", city: "Dijon", tagline: "Cuisine afro-fusion pour vos fêtes et repas d'église", about: "Mariages, baptêmes, anniversaires, repas fraternels : je cuisine maison, avec des produits frais. Plateaux, buffets et plats à emporter.", theme: "or", cover: I("cat-food2"), logo: I("p-ava"), highlights: ["Fait maison", "Devis gratuit", "Dès 10 personnes"] },
  { id: "v-maria", name: "Maria Piano", city: "Dijon", tagline: "Cours de piano tous niveaux, enfants et adultes", about: "Professeure diplômée, j'enseigne le piano classique et le piano d'accompagnement pour la louange. Cours chez moi ou en visio.", theme: "nuit", cover: I("worship-neon"), logo: I("p-maria"), highlights: ["Premier cours offert", "Louange", "Visio possible"] },
  { id: "v-samuel", name: "Samuel Rénovation", city: "Dijon", tagline: "Peinture, placo et petits travaux", about: "Artisan depuis 15 ans. Peinture intérieure, pose de placo, montage de meubles, petites réparations. Travail propre et soigné.", theme: "ciel", cover: I("cat-build"), logo: I("p-samuel"), highlights: ["Devis sous 48 h", "Assuré", "Chantier propre"] },
  { id: "v-esther", name: "Esther Coaching", city: "Lyon", tagline: "Prise de parole, confiance en soi, orientation", about: "Coach certifiée, j'accompagne étudiants, salariés et responsables d'église : préparer un oral, un entretien, une prédication.", theme: "ciel", cover: I("biz-talk"), logo: I("p-esther"), highlights: ["Certifiée", "En visio", "Séance découverte"] },
  { id: "v-joel", name: "Joël Studio Photo", city: "Lyon", tagline: "Photographe de mariages et d'événements", about: "Mariages, baptêmes, portraits de famille, couverture de cultes et de conférences. Photos livrées retouchées sous 3 semaines.", theme: "nuit", cover: I("cat-wedding"), logo: I("p-joel"), highlights: ["Livraison en ligne", "Retouches incluses", "Déplacement région"] },
  { id: "v-prisca", name: "Prisca Couture", city: "Lyon", tagline: "Créations en wax et retouches", about: "Robes, chemises, sacs et accessoires en tissu wax, sur mesure ou en prêt-à-porter. Retouches et ourlets rapides.", theme: "bordeaux", cover: I("pj-fashion"), logo: I("p-prisca"), highlights: ["Sur mesure", "Tissus wax", "Retouches express"] },
  { id: "v-lina", name: "Lina Soutien Scolaire", city: "Lyon", tagline: "Maths et physique, du collège à la prépa", about: "Étudiante en école d'ingénieurs, j'aide les élèves à reprendre confiance : méthode, exercices, préparation du brevet et du bac.", theme: "ciel", cover: I("biz-students"), logo: I("p-lina"), highlights: ["Brevet et bac", "Chez vous ou en visio", "Suivi régulier"] },
  { id: "v-david", name: "David Sono & Lumière", city: "Paris", tagline: "Sonorisation pour cultes, concerts et mariages", about: "Location et installation de matériel son et lumière, avec technicien. Conseils pour équiper la salle de votre église.", theme: "nuit", cover: I("conference"), logo: I("p-david"), highlights: ["Technicien inclus", "Installation", "Conseil matériel"] },
  { id: "v-rebecca", name: "Les Gâteaux de Rebecca", city: "Paris", tagline: "Gâteaux d'anniversaire et pièces montées", about: "Pâtissière passionnée, je réalise des gâteaux personnalisés, cupcakes et pièces montées pour vos fêtes, à retirer à Paris 19e.", theme: "bordeaux", cover: I("pj-bakery"), logo: I("p-rebecca"), highlights: ["Personnalisé", "Sans colorants", "Commande 5 jours avant"] },
  { id: "v-kevin", name: "Kevin Web & Design", city: "Paris", tagline: "Sites internet et identité visuelle", about: "Développeur et graphiste, je crée des sites simples à gérer et des logos pour églises, associations et petites entreprises.", theme: "ciel", cover: I("biz-laptop"), logo: I("p-kevin"), highlights: ["Site livré en 3 semaines", "Formation incluse", "Prix associatif"] },
  { id: "v-claire", name: "Claire Ménage & Repassage", city: "Paris", tagline: "Ménage et repassage à domicile", about: "Ménage régulier ou ponctuel, repassage, grand nettoyage avant un déménagement. Je travaille avec mes propres produits.", theme: "or", cover: I("pj-home"), logo: I("p-claire"), highlights: ["Produits fournis", "Régulier ou ponctuel", "Sérieuse"] },
  { id: "v-yacine", name: "Yacine Déménagement", city: "Marseille", tagline: "Petits déménagements et transport d'objets", about: "Camion 12 m³ avec chauffeur. Déménagements de studio et T2, livraison de meubles, débarras. Marseille et alentours.", theme: "nuit", cover: I("sol-boxes"), logo: I("p-yacine"), highlights: ["Camion 12 m³", "Aide au portage", "Dimanche possible"] },
  { id: "v-aminata", name: "Aminata Saveurs", city: "Marseille", tagline: "Plats sénégalais et pâtisseries maison", about: "Thiéboudienne, yassa, mafé, pastels et beignets. Plats à emporter le samedi et buffets pour vos événements.", theme: "or", cover: I("cat-food"), logo: I("p-aminata"), highlights: ["Fait maison", "À emporter", "Buffets"] },
  { id: "v-timothee", name: "Timothée Guitare", city: "Marseille", tagline: "Cours de guitare et accompagnement de louange", about: "Guitariste dans une équipe de louange depuis 10 ans. J'enseigne la guitare acoustique et électrique, accords et rythmique.", theme: "bordeaux", cover: I("hero-worship"), logo: I("p-timothee"), highlights: ["Tous niveaux", "Répertoire louange", "Guitare prêtée"] },
  { id: "v-ines", name: "Inès Conseil Gestion", city: "Marseille", tagline: "Comptabilité et démarches pour micro-entrepreneurs", about: "Comptable de métier, j'aide les micro-entrepreneurs et les associations : déclarations URSSAF, factures, budget, dossiers.", theme: "ciel", cover: I("notes"), logo: I("p-ines"), highlights: ["Micro-entreprise", "Associations", "Tarifs clairs"] },
];

const O = (id: string, shop: string, title: string, kind: VOffer["kind"], cat: string, price: number, photo: string, description: string, extra: Partial<VOffer> = {}): VOffer => ({ id, shop, title, kind, cat, price, photo: I(photo), description, ...extra });
export const VOFFERS: VOffer[] = [
  O("x1", "v-grace", "Tresses box braids, longueur épaules", "prestation", "beaute", 6500, "cat-hair", "Tresses box braids, mèches fournies. Prévoir cheveux lavés et démêlés.", { duration: "4 h", place: "sur_place" }),
  O("x2", "v-grace", "Nattes collées enfant", "prestation", "beaute", 2500, "cat-salon", "Nattes collées simples pour enfant, avec ou sans perles.", { duration: "1 h 30", place: "sur_place" }),
  O("x3", "v-grace", "Soin hydratant cheveux crépus", "prestation", "beaute", 3000, "cat-salon", "Bain d'huile, masque et démêlage en douceur.", { duration: "1 h", place: "sur_place" }),
  O("x4", "v-ava", "Plateau poulet yassa (10 parts)", "produit", "traiteur", 7500, "cat-food", "Poulet mariné citron-oignons, riz parfumé. À retirer à Dijon."),
  O("x5", "v-ava", "Buffet fête d'église (30 personnes)", "prestation", "traiteur", 42000, "cat-food2", "Trois plats, accompagnements et desserts. Livraison et installation comprises.", { place: "sur_place" }),
  O("x6", "v-ava", "Beignets et pastels (40 pièces)", "produit", "traiteur", 2800, "pj-bakery", "Idéal pour un apéritif ou une sortie de culte."),
  O("x7", "v-maria", "Cours de piano (1 h)", "prestation", "musique", 3500, "worship-neon", "Cours individuel adapté à votre niveau. Classique ou accompagnement de chants.", { duration: "1 h", place: "les_deux" }),
  O("x8", "v-maria", "Stage louange au clavier (4 séances)", "prestation", "musique", 12000, "hero-worship", "Accords, enchaînements, jouer avec une équipe. Petits groupes de 4.", { duration: "4 × 1 h 30", place: "sur_place" }),
  O("x9", "v-samuel", "Peinture d'une pièce (jusqu'à 12 m²)", "prestation", "maison", 28000, "cat-build", "Préparation, deux couches, protection des sols. Peinture comprise.", { duration: "1 journée", place: "sur_place" }),
  O("x10", "v-samuel", "Montage de meubles (forfait 2 h)", "prestation", "maison", 6000, "pj-home", "Armoires, lits, cuisines en kit. Outils fournis.", { duration: "2 h", place: "sur_place" }),
  O("x11", "v-esther", "Séance de coaching prise de parole", "prestation", "cours", 5500, "biz-talk", "Préparer un oral, un entretien ou une intervention en public.", { duration: "1 h", place: "distance" }),
  O("x12", "v-esther", "Bilan d'orientation lycéen (3 séances)", "prestation", "cours", 15000, "biz-students", "Tests, entretiens et plan d'action pour Parcoursup.", { duration: "3 × 1 h", place: "les_deux" }),
  O("x13", "v-joel", "Reportage photo de mariage (journée)", "prestation", "photo", 120000, "cat-wedding", "Préparatifs, cérémonie, cocktail et soirée. 400 photos retouchées.", { duration: "10 h", place: "sur_place" }),
  O("x14", "v-joel", "Séance photo famille en extérieur", "prestation", "photo", 15000, "cat-photo", "Une heure au parc de la Tête d'Or ou chez vous. 30 photos retouchées.", { duration: "1 h", place: "sur_place" }),
  O("x15", "v-joel", "Couverture photo d'un culte ou d'une conférence", "prestation", "photo", 25000, "cat-photo2", "Photos pour vos réseaux et votre site, livrées sous 7 jours.", { duration: "3 h", place: "sur_place" }),
  O("x16", "v-prisca", "Robe en wax sur mesure", "produit", "mode", 9500, "pj-fashion", "Choix du tissu et du modèle, deux essayages."),
  O("x17", "v-prisca", "Sac cabas en wax", "produit", "mode", 3500, "pj-shop", "Doublé, avec poche intérieure. Plusieurs motifs disponibles."),
  O("x18", "v-prisca", "Retouches (ourlet, taille)", "prestation", "mode", 1500, "pj-fashion", "Ourlet de pantalon, reprise de taille, changement de fermeture.", { duration: "48 h", place: "sur_place" }),
  O("x19", "v-lina", "Soutien scolaire maths (1 h 30)", "prestation", "cours", 3000, "notes", "Collège et lycée. Méthode, exercices, préparation des contrôles.", { duration: "1 h 30", place: "les_deux" }),
  O("x20", "v-lina", "Stage révision bac de maths (5 jours)", "prestation", "cours", 18000, "biz-students", "Pendant les vacances, en petit groupe de 5 élèves.", { duration: "5 × 2 h", place: "sur_place" }),
  O("x21", "v-david", "Sonorisation d'un culte ou concert", "prestation", "evenement", 35000, "conference", "Console, enceintes, micros, retours et technicien pour 200 personnes.", { duration: "Demi-journée", place: "sur_place" }),
  O("x22", "v-david", "Location pack micro sans fil (week-end)", "produit", "evenement", 4500, "worship-hands", "Deux micros main sans fil avec récepteur. Retrait à Paris 12e."),
  O("x23", "v-rebecca", "Gâteau d'anniversaire personnalisé (12 parts)", "produit", "traiteur", 4800, "pj-bakery", "Génoise, crème au choix et décor personnalisé. À commander 5 jours avant."),
  O("x24", "v-rebecca", "Boîte de 12 cupcakes", "produit", "traiteur", 3000, "pj-coffee", "Parfums vanille, chocolat et fruits rouges."),
  O("x25", "v-rebecca", "Pièce montée (40 choux)", "produit", "traiteur", 9000, "cat-event", "Pour mariages et baptêmes, avec décor nougatine."),
  O("x26", "v-kevin", "Site vitrine pour église ou association", "prestation", "numerique", 69000, "biz-laptop", "Cinq pages, agenda, formulaire de contact. Vous le modifiez vous-même.", { duration: "3 semaines", place: "distance" }),
  O("x27", "v-kevin", "Création de logo", "prestation", "numerique", 18000, "pj-app", "Trois propositions, deux allers-retours, fichiers pour impression et web.", { duration: "10 jours", place: "distance" }),
  O("x28", "v-claire", "Ménage à domicile (3 h)", "prestation", "maison", 6600, "pj-home", "Ménage complet de l'appartement, produits fournis.", { duration: "3 h", place: "sur_place" }),
  O("x29", "v-claire", "Repassage (panier de 5 kg)", "prestation", "maison", 2500, "pj-home", "Rendu plié ou sur cintres sous 48 h.", { duration: "48 h", place: "sur_place" }),
  O("x30", "v-yacine", "Déménagement studio avec camion", "prestation", "maison", 22000, "sol-boxes", "Camion 12 m³, chauffeur et aide au portage. Marseille intra-muros.", { duration: "Demi-journée", place: "sur_place" }),
  O("x31", "v-yacine", "Livraison d'un meuble", "prestation", "maison", 4500, "sol-boxes", "Retrait en magasin ou chez un particulier, livraison et montée.", { duration: "1 à 2 h", place: "sur_place" }),
  O("x32", "v-aminata", "Thiéboudienne à emporter (4 parts)", "produit", "traiteur", 3600, "cat-food", "Le samedi, à retirer à Marseille 3e."),
  O("x33", "v-aminata", "Buffet sénégalais (20 personnes)", "prestation", "traiteur", 32000, "cat-food2", "Yassa, mafé, riz, pastels et bissap.", { place: "sur_place" }),
  O("x34", "v-timothee", "Cours de guitare (1 h)", "prestation", "musique", 3000, "hero-worship", "Débutant ou confirmé, acoustique ou électrique.", { duration: "1 h", place: "les_deux" }),
  O("x35", "v-timothee", "Atelier rythmique pour équipe de louange", "prestation", "musique", 15000, "worship-neon", "Deux heures avec votre équipe, dans votre église.", { duration: "2 h", place: "sur_place" }),
  O("x36", "v-ines", "Accompagnement déclaration micro-entreprise", "prestation", "autre", 4000, "notes", "On remplit ensemble vos déclarations URSSAF et on met en place vos factures.", { duration: "1 h", place: "les_deux" }),
  O("x37", "v-ines", "Mise en place de la comptabilité d'une association", "prestation", "autre", 25000, "biz-meeting", "Plan comptable, outil simple, formation du trésorier.", { duration: "3 séances", place: "les_deux" }),
  O("x38", "v-kevin", "Visuels pour les réseaux de votre église (10)", "prestation", "numerique", 12000, "pj-app", "Annonces de cultes et d'événements, aux couleurs de votre église.", { duration: "1 semaine", place: "distance" }),
  O("x39", "v-prisca", "Nœud papillon en wax", "produit", "mode", 1800, "pj-shop", "Ajustable, pour adulte ou enfant."),
  O("x40", "v-esther", "Préparation à un entretien d'embauche", "prestation", "cours", 6000, "biz-meeting", "Simulation d'entretien filmée et conseils personnalisés.", { duration: "1 h 30", place: "distance" }),
];

export type VGift = { id: string; title: string; city: string; cat: string; condition: string; photo: string; description: string };
export const VGIFTS: VGift[] = [
  { id: "g1", title: "Lot de vêtements enfant 4-6 ans", city: "Dijon", cat: "vetements", condition: "tres_bon", photo: I("don-vetements"), description: "Pulls, pantalons et deux manteaux, garçon." },
  { id: "g2", title: "Manteau d'hiver femme taille M", city: "Lyon", cat: "vetements", condition: "bon", photo: I("don-hiver"), description: "Chaud, porté deux hivers." },
  { id: "g3", title: "Poussette et siège auto", city: "Paris", cat: "puericulture", condition: "bon", photo: I("pj-kids"), description: "Poussette pliable et siège auto groupe 0+." },
  { id: "g4", title: "Table et 4 chaises", city: "Marseille", cat: "meubles", condition: "bon", photo: I("pj-home"), description: "Table en bois 120 cm, quelques rayures." },
  { id: "g5", title: "Cartons de livres jeunesse", city: "Dijon", cat: "livres", condition: "tres_bon", photo: I("bible"), description: "Une trentaine de livres de 6 à 12 ans." },
  { id: "g6", title: "Micro-ondes", city: "Lyon", cat: "electromenager", condition: "bon", photo: I("pj-home"), description: "Fonctionne très bien, 20 litres." },
  { id: "g7", title: "Jouets et jeux de société", city: "Paris", cat: "jouets", condition: "bon", photo: I("pj-kids"), description: "Puzzles, jeux de société complets, peluches." },
  { id: "g8", title: "Bureau d'étudiant", city: "Marseille", cat: "meubles", condition: "a_reparer", photo: I("pj-office"), description: "Un tiroir à recoller." },
];
export type VDrive = { id: string; organizer: string; title: string; city: string; place: string; needs: string[]; goal: number; count: number; photo: string; description: string };
export const VDRIVES: VDrive[] = [
  { id: "d1", organizer: "Association Les Mains Ouvertes", title: "Vêtements chauds pour l'hiver", city: "Dijon", place: "Dépôt le samedi de 10 h à 12 h", needs: ["Manteaux", "Bonnets et gants", "Couvertures"], goal: 150, count: 0, photo: I("don-hiver"), description: "Pour les familles accompagnées et les personnes à la rue." },
  { id: "d2", organizer: "Une église de Lyon 7e", title: "Colis alimentaires de Noël", city: "Lyon", place: "Dépôt à la sortie du culte", needs: ["Conserves", "Pâtes et riz", "Produits d'hygiène"], goal: 80, count: 0, photo: I("don-food"), description: "Colis distribués aux familles du quartier avant Noël." },
  { id: "d3", organizer: "Collectif étudiant", title: "Fournitures scolaires pour la rentrée", city: "Paris", place: "Dépôt sur rendez-vous", needs: ["Cahiers", "Trousses", "Calculatrices"], goal: 60, count: 0, photo: I("sol-kids"), description: "Pour les enfants de familles nouvellement arrivées." },
  { id: "d4", organizer: "Une association de Marseille", title: "Équiper un logement pour une famille", city: "Marseille", place: "Enlèvement possible", needs: ["Lits", "Vaisselle", "Linge de maison"], goal: 40, count: 0, photo: I("sol-boxes"), description: "Une famille emménage dans un logement vide." },
];
export type VMission = { id: string; organizer: string; title: string; city: string; when: string; places: number; photo: string; description: string };
export const VMISSIONS: VMission[] = [
  { id: "m1", organizer: "Une église de Dijon", title: "Maraude du samedi soir", city: "Dijon", when: "Chaque samedi, 19 h", places: 6, photo: I("sol-volunteer"), description: "Distribution de repas chauds et temps d'écoute." },
  { id: "m2", organizer: "Une association de Lyon", title: "Aide aux devoirs", city: "Lyon", when: "Mardi et jeudi, 17 h", places: 4, photo: I("sol-kids"), description: "Accompagner des collégiens une heure par semaine." },
  { id: "m3", organizer: "Une famille", title: "Aide à un déménagement", city: "Paris", when: "Samedi matin", places: 3, photo: I("hands-help"), description: "Porter des cartons, deux étages sans ascenseur." },
  { id: "m4", organizer: "Une banque alimentaire", title: "Tri de denrées", city: "Marseille", when: "Mercredi, 14 h", places: 8, photo: I("don-food"), description: "Trier et ranger les dons de la semaine." },
];
