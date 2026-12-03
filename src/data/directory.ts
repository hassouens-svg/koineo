// Annuaire élargi : prestataires, professionnels et entrepreneurs de démonstration.
// Les métiers, tarifs et délais sont ceux qu'on trouve couramment en Bourgogne-Franche-Comté ;
// les personnes sont fictives (photos de modèles Unsplash, voir docs/CREDITS.md).

const img = (name: string) => `/img/${name}.jpg`;

/** Villes de référence (positions arrondies, jamais d'adresse exacte). */
export const CITIES: Record<string, [number, number]> = {
  Dijon: [47.322, 5.0415], Chenôve: [47.293, 5.008], Talant: [47.336, 5.005], Quetigny: [47.313, 5.106],
  "Fontaine-lès-Dijon": [47.343, 5.02], Longvic: [47.287, 5.063], Beaune: [47.025, 4.84], Dole: [47.092, 5.49],
  Auxonne: [47.193, 5.388], Besançon: [47.238, 6.024], "Chalon-sur-Saône": [46.78, 4.854], Genlis: [47.241, 5.222],
  "Nuits-Saint-Georges": [47.137, 4.949], Lyon: [45.764, 4.835], Paris: [48.857, 2.352], Genève: [46.204, 6.143],
  Lausanne: [46.519, 6.632], Bruxelles: [50.85, 4.352], Lille: [50.629, 3.057], Strasbourg: [48.573, 7.752],
  Nantes: [47.218, -1.553], Marseille: [43.296, 5.37], Bordeaux: [44.837, -0.579],
};

export type Provider = {
  key: string; name: string; photo: string; role: string; cat: string; city: string; kind: "service" | "pro" | "entrepreneur";
  verified?: boolean; skills: string[]; bio: string; rating: number; reviews: number; years: number;
  offer: { title: string; price: string; unit?: string; photo: string; desc: string; includes: string[]; delay: string; tag?: string };
};

const P = (key: string, name: string, role: string, cat: string, city: string, kind: Provider["kind"], verified: boolean, skills: string[], bio: string, rating: number, reviews: number, years: number, offer: Provider["offer"]): Provider =>
  ({ key, name, photo: img("p-" + key), role, cat, city, kind, verified, skills, bio, rating, reviews, years, offer });

export const PROVIDERS: Provider[] = [
  P("joel", "Joël Mbala", "Électricien", "batiment", "Quetigny", "service", true, ["Électricité", "Mise aux normes", "Dépannage"],
    "Électricien depuis 12 ans. Mise aux normes, tableaux, éclairage de salles et de lieux de culte. Je préviens toujours si je suis en retard.", 4.8, 41, 12,
    { title: "Mise aux normes électrique et dépannage", price: "Devis gratuit", photo: img("pj-home"), desc: "Diagnostic, remplacement de tableau, prises et éclairage. Attestation de conformité fournie à la fin du chantier.", includes: ["Diagnostic sur place", "Devis détaillé", "Attestation de conformité"], delay: "Intervention sous 72 h" }),
  P("clara", "Clara Rousseau", "Wedding planner", "evenementiel", "Beaune", "service", true, ["Mariage", "Coordination", "Décoration"],
    "J'organise des mariages en Bourgogne, du premier rendez-vous au dernier slow. Habituée des cérémonies à l'église et des réceptions en domaine viticole.", 4.9, 28, 7,
    { title: "Organisation complète de mariage", price: "Sur devis", photo: img("cat-wedding"), desc: "Rétroplanning, budget, choix des prestataires, coordination de la cérémonie et de la réception le jour J.", includes: ["Rétroplanning et budget", "Sélection des prestataires", "Coordination le jour J"], delay: "Réservation 6 mois avant", tag: "Coup de cœur" }),
  P("rayan", "Rayan Belkacem", "Chauffeur VTC · transport de groupes", "transport", "Dijon", "service", false, ["VTC", "Navette", "Aéroport"],
    "Navettes pour mariages, sorties d'église et transferts vers les gares et aéroports. Van 8 places, sièges enfants sur demande.", 4.7, 63, 5,
    { title: "Navette mariage et transferts aéroport", price: "dès 45 €", photo: img("pj-car"), desc: "Transferts Dijon – Lyon Saint-Exupéry, Genève ou Paris, navettes d'invités entre église et salle.", includes: ["Van 8 places", "Attente incluse 30 min", "Sièges enfants"], delay: "Réservation 48 h avant" }),
  P("thomas", "Thomas Vidal", "Développeur mobile", "numerique", "Dijon", "pro", true, ["Flutter", "iOS", "Android"],
    "Applications mobiles pour associations, commerces et églises. Six ans chez Lumen Tech avant de me lancer en indépendant.", 4.8, 15, 6,
    { title: "Application mobile iOS et Android", price: "Sur devis", photo: img("pj-app"), desc: "De l'idée à la publication sur les stores : ateliers de cadrage, maquettes, développement et maintenance.", includes: ["Ateliers de cadrage", "Maquettes cliquables", "Publication sur les stores"], delay: "8 à 12 semaines" }),
  P("bernard", "Bernard Collin", "Expert-comptable honoraire · mentor", "administratif", "Fontaine-lès-Dijon", "pro", true, ["Mentorat", "Gestion", "Création d'entreprise"],
    "Quarante ans de cabinet. Aujourd'hui j'accompagne bénévolement les jeunes entrepreneurs de la communauté : statut, prévisionnel, banque.", 5.0, 63, 40,
    { title: "Premier rendez-vous création d'entreprise", price: "Offert", photo: img("pj-office"), desc: "Une heure pour poser votre projet : choix du statut, prévisionnel simple, questions à préparer pour la banque.", includes: ["Choix du statut", "Prévisionnel simple", "Préparation du rendez-vous bancaire"], delay: "Sous 1 semaine", tag: "Bénévole" }),
  P("moise", "Moïse Tshibanda", "Coach sportif", "bien-etre", "Dijon", "service", true, ["Remise en forme", "Course à pied", "Coaching"],
    "Coach diplômé d'État. Séances au parc de la Colombière, en salle ou à domicile. Programmes adaptés aux débutants.", 4.9, 52, 9,
    { title: "Coaching sportif individuel", price: "40 €", unit: "/ séance", photo: img("pj-gym"), desc: "Bilan de forme, programme personnalisé et suivi chaque semaine, en extérieur ou à domicile.", includes: ["Bilan de forme", "Programme personnalisé", "Suivi hebdomadaire"], delay: "Sous 48 h" }),
  P("claire", "Claire Fontaine", "Professeure de français · soutien scolaire", "formation", "Talant", "service", true, ["Soutien scolaire", "Français", "Brevet"],
    "Professeure certifiée. J'aide les collégiens et lycéens à reprendre confiance, avec une méthode simple et beaucoup de patience.", 4.9, 34, 15,
    { title: "Soutien scolaire collège et lycée", price: "25 €", unit: "/ heure", photo: img("biz-students"), desc: "Français, méthodologie, préparation au brevet et au bac de français. À domicile ou en visio.", includes: ["Bilan des besoins", "Méthodologie", "Préparation aux examens"], delay: "Sous 3 jours" }),
  P("yanis", "Yanis Ferreira", "Ingénieur du son", "evenementiel", "Chenôve", "service", false, ["Sonorisation", "Régie", "Concerts"],
    "Sonorisation de cultes, concerts et conférences. Matériel pour 50 à 1 000 personnes, régie façade et retours.", 4.7, 19, 8,
    { title: "Sonorisation de concert et de conférence", price: "Sur devis", photo: img("worship-neon"), desc: "Façade, retours, micros sans fil et technicien présent du montage au démontage.", includes: ["Façade et retours", "Technicien sur place", "Montage et démontage"], delay: "Selon date" }),
  P("kevin", "Kevin Asante", "Plombier chauffagiste", "batiment", "Longvic", "service", true, ["Plomberie", "Chauffage", "Dépannage"],
    "Dépannage, chaudières et salles de bains. Assurance décennale, devis clair et chantier rendu propre.", 4.8, 47, 10,
    { title: "Dépannage plomberie et chauffage", price: "Devis gratuit", photo: img("cat-build"), desc: "Fuites, chauffe-eau, entretien de chaudière, rénovation de salle de bains.", includes: ["Déplacement et diagnostic", "Devis avant travaux", "Garantie pièces et main-d'œuvre"], delay: "Sous 24 h" }),
  P("aminata", "Aminata Diallo", "Cheffe à domicile · cuisine ouest-africaine", "traiteur", "Dijon", "entrepreneur", true, ["Cuisine africaine", "Chef à domicile", "Buffets"],
    "Thiéboudiène, yassa, mafé, pastels… Je cuisine chez vous pour vos fêtes de famille ou pour les repas d'église jusqu'à 150 personnes.", 5.0, 39, 6,
    { title: "Cheffe à domicile, cuisine ouest-africaine", price: "dès 35 €", unit: "/ personne", photo: img("cat-food2"), desc: "Menu construit avec vous, courses, cuisine sur place, service et rangement.", includes: ["Menu sur mesure", "Courses comprises", "Service et rangement"], delay: "Réservation 2 semaines avant", tag: "Populaire" }),
  P("camille", "Camille Perrin", "Psychologue clinicienne", "bien-etre", "Dijon", "pro", true, ["Écoute", "Couple", "Deuil"],
    "Consultations individuelles et de couple, en cabinet près de la place Wilson ou en visio. Je respecte la foi de chacun.", 5.0, 22, 11,
    { title: "Consultation d'écoute et d'accompagnement", price: "60 €", unit: "/ séance", photo: img("hands-help"), desc: "Un espace confidentiel pour traverser un deuil, une période de doute ou des difficultés de couple.", includes: ["Premier entretien", "Cabinet ou visio", "Confidentialité"], delay: "Sous 1 semaine" }),
  P("antoine", "Antoine Lefort", "Professeur de guitare", "formation", "Dijon", "service", false, ["Guitare", "Louange", "Solfège"],
    "Guitariste de louange depuis 15 ans. Cours pour débutants et pour les musiciens d'église qui veulent progresser.", 4.9, 26, 15,
    { title: "Cours de guitare, louange et accompagnement", price: "30 €", unit: "/ heure", photo: img("worship-hands"), desc: "Accords, rythmiques, accompagnement du chant et préparation des temps de louange.", includes: ["Cours à domicile ou en visio", "Partitions et grilles", "Répertoire de louange"], delay: "Sous 3 jours" }),
  P("karim", "Karim Benali", "Agent immobilier indépendant", "immobilier", "Dijon", "pro", true, ["Vente", "Estimation", "Location"],
    "Estimation gratuite et accompagnement jusqu'à la signature chez le notaire. Je connais bien Dijon centre et la Toison d'Or.", 4.7, 18, 9,
    { title: "Estimation gratuite de votre bien", price: "Offert", photo: img("biz-team"), desc: "Visite, étude des ventes récentes du quartier et avis de valeur écrit.", includes: ["Visite", "Étude de marché", "Avis de valeur écrit"], delay: "Sous 1 semaine" }),
  P("daniel", "Daniel Rakoto", "Consultant cybersécurité", "numerique", "Besançon", "pro", true, ["Cybersécurité", "Réseaux", "RGPD"],
    "Audit et sécurisation des réseaux de PME, d'associations et d'églises. Ancien responsable sécurité dans l'industrie.", 4.9, 14, 13,
    { title: "Audit sécurité et mise en conformité RGPD", price: "Sur devis", photo: img("pj-lab"), desc: "État des lieux, rapport clair, plan d'action et sensibilisation de vos équipes ou bénévoles.", includes: ["Audit", "Rapport et plan d'action", "Sensibilisation des équipes"], delay: "Sous 2 semaines" }),
  P("lina", "Lina Okafor", "Maquilleuse professionnelle", "beaute", "Dijon", "service", true, ["Maquillage", "Mariée", "Shooting"],
    "Maquillage de mariée, de shooting et d'événement, pour toutes les carnations. Je me déplace avec tout le matériel.", 4.9, 31, 6,
    { title: "Maquillage de mariée, essai inclus", price: "dès 120 €", photo: img("cat-salon"), desc: "Essai quelques semaines avant, maquillage le jour J et kit de retouche.", includes: ["Essai", "Maquillage le jour J", "Kit de retouche"], delay: "Réservation 2 mois avant" }),
  P("melissa", "Mélissa Tran", "Community manager", "graphisme", "Lyon", "pro", false, ["Réseaux sociaux", "Contenu", "Instagram"],
    "Je gère les réseaux sociaux de marques, d'églises et de projets solidaires. Ton sobre, publications régulières.", 4.8, 23, 5,
    { title: "Gestion de vos réseaux sociaux", price: "Sur devis", unit: "/ mois", photo: img("notes"), desc: "Ligne éditoriale, création des visuels, publication et rapport chaque mois.", includes: ["Ligne éditoriale", "12 publications par mois", "Rapport mensuel"], delay: "Démarrage sous 2 semaines" }),
  P("hugo", "Hugo Marchand", "Monteur vidéo", "audiovisuel", "Dole", "service", false, ["Montage", "YouTube", "Motion design"],
    "Montage de prédications, de témoignages et de clips. Sous-titres inclus pour la diffusion sur les réseaux.", 4.8, 29, 7,
    { title: "Montage de prédications et de clips", price: "dès 80 €", photo: img("pj-podcast"), desc: "Montage, étalonnage, sous-titres et formats courts pour Instagram et YouTube.", includes: ["Montage", "Sous-titres", "Formats courts"], delay: "Sous 5 jours" }),
  P("lucas", "Lucas Nguyen", "Développeur no-code", "numerique", "Dijon", "entrepreneur", false, ["Webflow", "Automatisation", "Airtable"],
    "Sites et outils internes sans code pour aller vite et pour pas cher. J'aime les projets qui ont du sens.", 4.7, 11, 4,
    { title: "Site Webflow et automatisations", price: "Sur devis", photo: img("biz-laptop"), desc: "Site sur mesure, formulaires reliés à vos tableaux et automatisations des tâches répétitives.", includes: ["Site sur mesure", "Formulaires", "Automatisations"], delay: "3 à 4 semaines", tag: "Nouveau" }),
  P("priscille", "Priscille Ramos", "Pâtissière", "traiteur", "Chenôve", "entrepreneur", true, ["Pâtisserie", "Wedding cake", "Ateliers"],
    "Wedding cakes, pièces montées et buffets sucrés. J'anime aussi des ateliers pâtisserie pour les enfants.", 4.9, 44, 8,
    { title: "Wedding cake et buffet sucré", price: "Sur devis", photo: img("pj-bakery"), desc: "Dégustation, création sur mesure, livraison et installation sur le lieu de réception.", includes: ["Dégustation", "Livraison", "Installation"], delay: "Commande 1 mois avant" }),
  P("raphael", "Raphaël Costa", "Architecte d'intérieur", "batiment", "Dijon", "pro", true, ["Aménagement", "Rénovation", "3D"],
    "Aménagement de logements, de commerces et de lieux de culte. Je travaille avec des artisans de la communauté.", 4.8, 16, 12,
    { title: "Plans et visuels 3D d'aménagement", price: "Sur devis", photo: img("pj-home"), desc: "Relevé, plans, visuels 3D et suivi de chantier en option.", includes: ["Relevé", "Plans et visuels 3D", "Suivi de chantier (option)"], delay: "Sous 3 semaines" }),
  P("jade", "Jade Santos", "Prothésiste ongulaire", "beaute", "Quetigny", "service", false, ["Onglerie", "Manucure", "Pédicure"],
    "Pose de gel, semi-permanent et soins des mains en salon, dans une ambiance calme.", 4.8, 58, 5,
    { title: "Pose de gel et semi-permanent", price: "dès 35 €", photo: img("cat-hair"), desc: "Préparation de l'ongle, pose, décoration simple et conseils d'entretien.", includes: ["Préparation", "Pose", "Conseils d'entretien"], delay: "Sous 3 jours" }),
  P("pierre", "Pierre-Yves Morel", "Barbier", "beaute", "Dijon", "service", true, ["Barbe", "Coupe homme", "Rasage"],
    "Barbier à l'ancienne, rue Monge. Coupe, taille de barbe et rasage à la serviette chaude, sur rendez-vous.", 4.9, 96, 14,
    { title: "Coupe et taille de barbe", price: "dès 25 €", photo: img("cat-salon"), desc: "Coupe aux ciseaux ou à la tondeuse, taille de barbe et serviette chaude.", includes: ["Coupe", "Taille de barbe", "Serviette chaude"], delay: "Sous 2 jours" }),
  P("emma", "Emma Laurent", "Photographe portrait", "audiovisuel", "Beaune", "service", true, ["Portrait", "Famille", "Corporate"],
    "Portraits de famille, photos professionnelles et reportages d'entreprise, en studio ou en extérieur.", 5.0, 37, 8,
    { title: "Séance photo portrait ou famille", price: "dès 150 €", photo: img("cat-photo2"), desc: "Une heure de séance, retouche des meilleures images et galerie privée à partager.", includes: ["1 h de séance", "20 photos retouchées", "Galerie privée"], delay: "Livraison 2 semaines" }),
  P("olivier", "Olivier Fabre", "Juriste · droit des associations", "administratif", "Dijon", "pro", true, ["Associations", "Statuts", "Pacte d'associés"],
    "Statuts d'associations loi 1901 et 1905, pactes d'associés, assemblées générales. J'explique les choses simplement.", 4.9, 27, 16,
    { title: "Statuts d'association ou pacte d'associés", price: "Sur devis", photo: img("bible-hands"), desc: "Rédaction ou relecture de statuts, de règlement intérieur ou de pacte d'associés.", includes: ["Rendez-vous de cadrage", "Rédaction", "Relecture commentée"], delay: "Sous 2 semaines" }),
  P("yacine", "Yacine Amrani", "Déménageur", "transport", "Dijon", "service", false, ["Déménagement", "Monte-meuble", "Garde-meuble"],
    "Déménagements de particuliers et de bureaux avec équipe et camion de 20 m³. Cartons fournis.", 4.6, 35, 7,
    { title: "Déménagement avec équipe et camion", price: "Devis gratuit", photo: img("sol-boxes"), desc: "Visite ou visio pour estimer le volume, cartons fournis, démontage et remontage des meubles.", includes: ["Estimation du volume", "Cartons fournis", "Démontage et remontage"], delay: "Selon date" }),
  P("christian", "Christian Mavoungou", "Graphiste et illustrateur", "graphisme", "Dijon", "service", true, ["Logo", "Affiches", "Illustration"],
    "Identités visuelles et affiches d'événements. Style épuré, délais tenus, deux allers-retours inclus.", 4.9, 42, 9,
    { title: "Logo et identité visuelle", price: "dès 290 €", photo: img("pj-board"), desc: "Trois pistes, deux allers-retours, logo final décliné et mini-charte.", includes: ["3 pistes créatives", "2 allers-retours", "Mini-charte"], delay: "Sous 2 semaines" }),
  P("maxime", "Maxime Roux", "Formateur bureautique", "formation", "Genlis", "service", false, ["Excel", "Word", "Seniors"],
    "Initiation à l'informatique pour les seniors et formation Excel pour les pros. Toujours avec des exemples concrets.", 4.8, 21, 6,
    { title: "Formation Excel et bureautique", price: "35 €", unit: "/ heure", photo: img("cat-training"), desc: "De l'initiation aux tableaux croisés dynamiques, à votre rythme.", includes: ["Évaluation du niveau", "Exercices sur vos fichiers", "Support de cours"], delay: "Sous 1 semaine" }),
  P("francois", "François Petit", "Courtier en assurances", "administratif", "Chalon-sur-Saône", "pro", false, ["Assurance", "Prévoyance", "Indépendants"],
    "Assurances pour particuliers, indépendants et associations. Je compare pour vous et je reste votre interlocuteur.", 4.6, 12, 18,
    { title: "Bilan assurance gratuit", price: "Offert", photo: img("pj-deal"), desc: "On passe en revue vos contrats pour éviter les doublons et combler les manques.", includes: ["Revue des contrats", "Comparatif", "Recommandations écrites"], delay: "Sous 1 semaine" }),
  P("timothee", "Timothée Weber", "Paysagiste", "batiment", "Nuits-Saint-Georges", "entrepreneur", true, ["Jardin", "Taille", "Entretien"],
    "Création et entretien de jardins. Chèque emploi service accepté pour l'entretien.", 4.7, 24, 6,
    { title: "Entretien de jardin et taille de haies", price: "dès 30 €", unit: "/ heure", photo: img("pj-garden"), desc: "Tonte, taille, désherbage et évacuation des déchets verts.", includes: ["Tonte et taille", "Désherbage", "Évacuation des déchets"], delay: "Sous 1 semaine" }),
  P("rebecca", "Rebecca Lambert", "Avocate en droit de la famille", "administratif", "Paris", "pro", true, ["Famille", "Divorce", "Médiation"],
    "Avocate au barreau de Paris et médiatrice familiale. Consultations en visio partout en France.", 5.0, 19, 14,
    { title: "Consultation juridique, droit de la famille", price: "80 €", unit: "/ heure", photo: img("pj-office"), desc: "Séparation, garde d'enfants, succession : un premier avis clair et des options concrètes.", includes: ["Consultation en visio", "Analyse des documents", "Compte rendu écrit"], delay: "Sous 1 semaine" }),
  P("prisca", "Prisca Ndiaye", "Styliste couturière", "evenementiel", "Dijon", "entrepreneur", true, ["Couture", "Wax", "Sur mesure"],
    "Tenues de cérémonie sur mesure en wax et en lin, pour les mariages, baptêmes et cultes de fête.", 4.9, 33, 7,
    { title: "Tenue de cérémonie sur mesure", price: "Sur devis", photo: img("pj-fashion"), desc: "Prise de mesures, choix des tissus, deux essayages et retouches comprises.", includes: ["Prise de mesures", "Deux essayages", "Retouches"], delay: "4 à 6 semaines" }),
  P("joseph", "Joseph Mendès", "Chef de chœur · professeur de chant", "formation", "Besançon", "service", true, ["Chant", "Chorale", "Technique vocale"],
    "Direction de chorales depuis vingt ans et cours de chant individuels. J'interviens aussi en week-end de formation.", 5.0, 18, 20,
    { title: "Cours de chant et coaching de chorale", price: "35 €", unit: "/ heure", photo: img("worship-neon"), desc: "Respiration, justesse, harmonies et préparation des chorales pour les grands événements.", includes: ["Bilan vocal", "Exercices enregistrés", "Répertoire"], delay: "Sous 1 semaine" }),
  P("anne", "Anne Duval", "Auxiliaire de vie", "bien-etre", "Dijon", "service", true, ["Aide à domicile", "Aînés", "Courses"],
    "Auxiliaire de vie diplômée : présence, courses, repas et accompagnement aux rendez-vous médicaux.", 4.9, 40, 11,
    { title: "Aide à domicile pour les aînés", price: "22 €", unit: "/ heure", photo: img("sol-volunteer"), desc: "Présence, aide au repas, courses et accompagnement. Éligible au crédit d'impôt.", includes: ["Visite de rencontre", "Planning régulier", "Compte rendu aux familles"], delay: "Sous 1 semaine" }),
];

/** Position approximative : la ville + un décalage stable (~1 à 3 km). */
export function spot(city: string, i: number): [number, number] {
  const [lat, lng] = CITIES[city] ?? CITIES.Dijon;
  const a = i * 2.39996, r = 0.006 + ((i * 7) % 11) * 0.0019;
  return [+(lat + Math.sin(a) * r).toFixed(4), +(lng + Math.cos(a) * r * 1.45).toFixed(4)];
}
