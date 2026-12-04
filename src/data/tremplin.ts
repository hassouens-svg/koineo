// KOINÉO Tremplin : des membres présentent leur projet, d'autres choisissent de les accompagner.
// Personnes fictives (photos Unsplash), projets inspirés de créations courantes dans la région.

const img = (name: string) => `/img/${name}.jpg`;

/** Vocabulaire commun aux projets et aux profils : c'est lui qui sert au calcul de compatibilité. */
export const ASSET_SKILLS = ["Développement", "Produit", "Design", "Marketing", "Vente", "Partenariats", "Finance", "Gestion", "Juridique", "Logistique", "Restauration", "Petite enfance", "Audio", "Apport financier"] as const;
export type AssetSkill = (typeof ASSET_SKILLS)[number];

/** Les façons d'accompagner un projet (mêmes valeurs que l'énumération support_kind en base). */
export const SUPPORTS = [
  { k: "rejoindre", l: "Rejoindre l'équipe", short: "Rejoindre", d: "Devenir associé·e ou bénévole régulier." },
  { k: "conseiller", l: "Conseiller, mentorer", short: "Conseiller", d: "Partager votre expérience, quelques heures par mois." },
  { k: "financer", l: "Soutenir financièrement", short: "Financer", d: "Prêt, apport ou don, toujours encadré par écrit." },
  { k: "reseau", l: "Ouvrir mon réseau", short: "Réseau", d: "Présenter des clients, fournisseurs ou partenaires." },
  { k: "lieu", l: "Prêter un lieu ou du matériel", short: "Lieu", d: "Un local, une salle, un véhicule, des outils." },
] as const;
export type SupportKind = (typeof SUPPORTS)[number]["k"];
export const supportOf = (k: string) => SUPPORTS.find((s) => s.k === k) ?? SUPPORTS[0];

export const STAGES = ["Idée", "Prototype", "Premiers clients", "En croissance"] as const;
export const COMMITMENTS = ["Soirs et week-ends", "Temps partiel", "Temps plein"] as const;

export type Project = {
  id: string; name: string; pitch: string; sector: string; city: string; remote: boolean; photo: string;
  stage: (typeof STAGES)[number]; since: string;
  founder: { name: string; photo: string; role: string; verified?: boolean };
  seeking: string; wants: AssetSkill[]; commitment: (typeof COMMITMENTS)[number]; deal: string;
  brings: string[]; problem: string; done: string[]; values: string;
  /** Visible seulement après accord mutuel */
  private: { figures: string[]; needs: string; next: string };
  interested: number; posted: string;
  /** Les formes d'accompagnement recherchées */
  supports?: SupportKind[];
  /** Projet venant de la base (et non d'un exemple) */
  live?: boolean; ownerId?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "a1", name: "Maison Ndiaye", pitch: "Tenues de cérémonie en wax et en lin, cousues à Dijon, vendues en ligne.", sector: "Mode", city: "Dijon", remote: true, photo: img("pj-fashion"),
    stage: "Premiers clients", since: "2024", founder: { name: "Prisca Ndiaye", photo: img("p-prisca"), role: "Styliste couturière", verified: true },
    seeking: "Associé·e e-commerce et marketing", wants: ["Marketing", "Vente", "Design"], commitment: "Temps partiel", deal: "Parts du capital (20 à 30 %)",
    brings: ["Atelier équipé et deux couturières formées", "120 commandes en 2025, sans publicité", "Fournisseurs de tissus au Sénégal et à Lyon"],
    problem: "Les familles cherchent des tenues assorties pour les mariages et les baptêmes, mais l'offre sur mesure est rare et souvent hors de prix.",
    done: ["Collection de 14 modèles", "Boutique en ligne ouverte", "Clientèle fidèle dans 6 églises"], values: "Travail bien fait, prix juste, transmission du savoir-faire.",
    private: { figures: ["Chiffre d'affaires 2025 : 38 000 €", "Marge brute : 52 %", "Panier moyen : 165 €"], needs: "Lancer la vente aux couples (tenues assorties) et ouvrir un point de retrait à Lyon.", next: "Café de rencontre, puis 30 jours de mission test sur la collection de printemps." },
    interested: 9, posted: "il y a 3 jours",
  },
  {
    id: "a2", name: "Bâtir Ensemble", pitch: "La plateforme qui relie les artisans de la communauté aux chantiers des églises et des associations.", sector: "Numérique", city: "Chenôve", remote: true, photo: img("pj-board"),
    stage: "Idée", since: "2025", founder: { name: "Samuel Kouassi", photo: img("p-samuel"), role: "Artisan rénovation", verified: true },
    seeking: "Associé·e technique (développeur·se)", wants: ["Développement", "Produit", "Design"], commitment: "Temps partiel", deal: "Parts du capital (25 à 35 %)",
    brings: ["Dix ans de chantiers et un carnet de 40 artisans", "Trois fédérations d'églises prêtes à tester", "Connaissance fine des devis et des assurances"],
    problem: "Les églises peinent à trouver des artisans fiables pour rénover leurs locaux ; les artisans, eux, n'ont pas le temps de prospecter.",
    done: ["Entretiens avec 22 responsables d'églises", "Maquette papier validée", "Liste d'attente de 31 artisans"], values: "Fiabilité, transparence des prix, chantiers rendus propres.",
    private: { figures: ["Budget travaux recensé : 1,2 M€ sur 3 fédérations", "Commission envisagée : 5 %"], needs: "Construire une première version en 3 mois (devis, planning, avis).", next: "Atelier produit d'une demi-journée, puis prototype en 6 semaines." },
    interested: 14, posted: "il y a 1 semaine",
  },
  {
    id: "a3", name: "Le Pain Partagé", pitch: "Boulangerie-café qui forme et embauche des personnes éloignées de l'emploi.", sector: "Restauration", city: "Chenôve", remote: false, photo: img("pj-cafe"),
    stage: "Idée", since: "2025", founder: { name: "Priscille Ramos", photo: img("p-priscille"), role: "Pâtissière", verified: true },
    seeking: "Associé·e gestion et financement", wants: ["Gestion", "Finance", "Restauration"], commitment: "Temps plein", deal: "Parts du capital et co-gérance",
    brings: ["CAP pâtisserie et 8 ans d'expérience", "Local repéré près du centre de Chenôve", "Partenariat de principe avec une association d'insertion"],
    problem: "Dans le quartier, pas de lieu chaleureux où prendre un café, et beaucoup de jeunes sans première expérience.",
    done: ["Étude de marché sur 200 habitants", "Recettes testées sur les marchés", "Premier contact avec France Active"], values: "Accueil, dignité, pain fait maison.",
    private: { figures: ["Besoin de financement : 140 000 €", "Prêt d'honneur pré-accordé : 15 000 €"], needs: "Monter le dossier bancaire et le statut d'entreprise d'insertion.", next: "Visite du local ensemble, puis rendez-vous avec Bernard Collin (mentor)." },
    interested: 6, posted: "il y a 5 jours",
  },
  {
    id: "a4", name: "Petits Pas", pitch: "Micro-crèche bilingue de 12 places, ouverte aux horaires décalés.", sector: "Petite enfance", city: "Talant", remote: false, photo: img("pj-kids"),
    stage: "Idée", since: "2025", founder: { name: "Claire Fontaine", photo: img("p-claire"), role: "Professeure de français", verified: true },
    seeking: "Associé·e directeur·rice (EJE ou infirmier·e puériculteur·rice)", wants: ["Petite enfance", "Gestion"], commitment: "Temps plein", deal: "Parts du capital et salariat",
    brings: ["Un bâtiment familial à rénover", "Réseau de parents et d'écoles", "Expérience pédagogique de 15 ans"],
    problem: "Les parents qui travaillent tôt ou tard (soignants, commerce) ne trouvent pas de mode de garde.",
    done: ["Questionnaire rempli par 140 familles", "Rencontre avec la PMI", "Plan d'aménagement par un architecte"], values: "Douceur, rigueur, ouverture.",
    private: { figures: ["Coût d'aménagement estimé : 95 000 €", "Aides CAF possibles : 40 %"], needs: "Une direction diplômée pour déposer le dossier d'agrément.", next: "Visite du bâtiment et échange avec la PMI." },
    interested: 4, posted: "il y a 2 semaines",
  },
  {
    id: "a5", name: "Louange Studio", pitch: "Studio d'enregistrement et de podcast pensé pour les églises et les artistes chrétiens.", sector: "Audiovisuel", city: "Dole", remote: true, photo: img("pj-podcast"),
    stage: "Premiers clients", since: "2024", founder: { name: "Hugo Marchand", photo: img("p-hugo"), role: "Monteur vidéo" },
    seeking: "Associé·e ingénieur·e du son", wants: ["Audio", "Vente"], commitment: "Soirs et week-ends", deal: "Parts du capital (30 à 40 %)",
    brings: ["Local insonorisé et matériel vidéo", "18 églises clientes pour le montage", "Une chaîne YouTube de 6 000 abonnés"],
    problem: "Enregistrer un album ou un podcast coûte cher et les studios ne connaissent pas les besoins des églises.",
    done: ["Premier album enregistré", "Formule podcast testée par 3 églises"], values: "Excellence, humilité, prix accessibles.",
    private: { figures: ["Chiffre d'affaires 2025 : 21 000 €", "Carnet de commandes : 9 projets"], needs: "Prendre en charge le son pour doubler la capacité.", next: "Une session d'enregistrement ensemble." },
    interested: 11, posted: "hier",
  },
  {
    id: "a6", name: "Vert Demain", pitch: "Paniers de légumes bio et jardins partagés, livrés dans les églises et les entreprises.", sector: "Alimentation", city: "Nuits-Saint-Georges", remote: false, photo: img("pj-garden"),
    stage: "Premiers clients", since: "2023", founder: { name: "Timothée Weber", photo: img("p-timothee"), role: "Paysagiste", verified: true },
    seeking: "Associé·e logistique et livraison", wants: ["Logistique", "Gestion", "Vente"], commitment: "Temps plein", deal: "Associé·e salarié·e avec parts",
    brings: ["2 hectares en maraîchage", "40 paniers par semaine", "Un camion frigorifique"],
    problem: "Les producteurs locaux perdent du temps sur les livraisons au lieu de cultiver.",
    done: ["12 points de retrait", "Partenariat avec 2 entreprises de Dijon"], values: "Terre respectée, circuits courts, accueil des bénévoles.",
    private: { figures: ["Chiffre d'affaires 2025 : 54 000 €", "Objectif 2026 : 120 paniers par semaine"], needs: "Organiser les tournées et ouvrir la livraison à domicile.", next: "Une journée sur l'exploitation, tournée comprise." },
    interested: 5, posted: "il y a 4 jours",
  },
  {
    id: "a7", name: "Kotiz", pitch: "L'épargne collective et les tontines en ligne, simples et sécurisées.", sector: "Finance", city: "Besançon", remote: true, photo: img("pj-app"),
    stage: "Prototype", since: "2025", founder: { name: "Daniel Rakoto", photo: img("p-daniel"), role: "Consultant cybersécurité", verified: true },
    seeking: "Associé·e business et partenariats", wants: ["Partenariats", "Vente", "Finance", "Marketing"], commitment: "Temps partiel", deal: "Parts du capital (15 à 25 %)",
    brings: ["Prototype fonctionnel sur iOS et Android", "Expertise sécurité et conformité", "Échanges en cours avec un établissement de paiement"],
    problem: "Des milliers de familles pratiquent la tontine avec des carnets et des virements, sans traçabilité.",
    done: ["Prototype testé par 4 groupes (60 personnes)", "Avis juridique sur le cadre réglementaire"], values: "Confiance, clarté, sécurité.",
    private: { figures: ["Montant épargné pendant le test : 48 000 €", "Taux de remboursement : 100 %"], needs: "Signer un partenaire bancaire et recruter 50 groupes pilotes.", next: "Visio de présentation, puis rencontre à Besançon." },
    interested: 17, posted: "il y a 6 jours",
  },
  {
    id: "a8", name: "Kairos Fit", pitch: "Une salle de sport de quartier, avec du coaching et des créneaux pour les familles.", sector: "Sport", city: "Dijon", remote: false, photo: img("pj-gym"),
    stage: "Prototype", since: "2025", founder: { name: "Moïse Tshibanda", photo: img("p-moise"), role: "Coach sportif", verified: true },
    seeking: "Associé·e investisseur·se et gestion", wants: ["Apport financier", "Gestion", "Finance"], commitment: "Temps partiel", deal: "Parts du capital",
    brings: ["120 clients en coaching", "Un local de 300 m² en vue aux Grésilles", "Diplôme d'État et 9 ans de métier"],
    problem: "Les salles low-cost sont impersonnelles ; les familles du quartier n'y trouvent pas leur place.",
    done: ["Cours en plein air depuis 2 ans", "Pré-inscriptions : 85 personnes"], values: "Persévérance, bienveillance, santé pour tous.",
    private: { figures: ["Investissement : 180 000 €", "Point mort : 260 abonnés"], needs: "Un apport de 40 000 € et une personne pour la gestion.", next: "Visite du local et rencontre avec l'expert-comptable." },
    interested: 8, posted: "il y a 2 jours",
  },
];

export type Talent = { id: string; name: string; photo: string; headline: string; city: string; remote: boolean; skills: AssetSkill[]; commitment: (typeof COMMITMENTS)[number]; looking: string; brings: string; verified?: boolean };

export const TALENTS: Talent[] = [
  { id: "t1", name: "Lucas Nguyen", photo: img("p-lucas"), headline: "Développeur no-code, 4 ans d'expérience", city: "Dijon", remote: true, skills: ["Développement", "Produit"], commitment: "Temps partiel", looking: "Un projet à impact où je peux construire le produit de A à Z.", brings: "Deux jours par semaine, et l'envie d'apprendre vite.", verified: false },
  { id: "t2", name: "Mélissa Tran", photo: img("p-melissa"), headline: "Marketing et réseaux sociaux", city: "Lyon", remote: true, skills: ["Marketing", "Design"], commitment: "Soirs et week-ends", looking: "Une marque à faire grandir : mode, alimentation ou culture.", brings: "Une communauté de 12 000 personnes sur Instagram." },
  { id: "t3", name: "Karim Benali", photo: img("p-karim"), headline: "Commercial, 9 ans dans l'immobilier", city: "Dijon", remote: false, skills: ["Vente", "Partenariats", "Apport financier"], commitment: "Temps partiel", looking: "Un projet local avec un vrai lieu : commerce, sport, restauration.", brings: "Réseau de propriétaires et apport possible.", verified: true },
  { id: "t4", name: "Rayan Belkacem", photo: img("p-rayan"), headline: "Chauffeur et organisateur de tournées", city: "Dijon", remote: false, skills: ["Logistique", "Gestion"], commitment: "Temps plein", looking: "M'associer dans un projet où la logistique est au cœur.", brings: "Permis D, sens de l'organisation, disponibilité." },
  { id: "t5", name: "Thomas Vidal", photo: img("p-thomas"), headline: "Développeur mobile senior", city: "Dijon", remote: true, skills: ["Développement", "Produit", "Design"], commitment: "Soirs et week-ends", looking: "Une application utile à la communauté, avec un fondateur qui connaît son terrain.", brings: "Six ans d'applications publiées sur les stores.", verified: true },
  { id: "t6", name: "Inès Haddad", photo: img("p-ines"), headline: "Expert-comptable", city: "Marseille", remote: true, skills: ["Finance", "Gestion", "Juridique"], commitment: "Soirs et week-ends", looking: "Accompagner un projet solidaire sur les chiffres et le financement.", brings: "Prévisionnels, dossiers bancaires, levée de fonds.", verified: true },
];

export const MENTORS = [
  { name: "Bernard Collin", photo: img("p-bernard"), role: "Expert-comptable honoraire", topic: "Statut, prévisionnel, banque", pro: "p17" },
  { name: "Olivier Fabre", photo: img("p-olivier"), role: "Juriste", topic: "Pacte d'associés, répartition des parts", pro: "p36" },
  { name: "Esther Moreau", photo: img("p-esther"), role: "Coach professionnelle", topic: "Se répartir les rôles, gérer les désaccords", pro: "p3" },
];

/** Mon profil associé par défaut (compte de démonstration : Nathan, consultant marketing). */
export const MY_DEFAULT_SKILLS: AssetSkill[] = ["Marketing", "Vente", "Partenariats"];

/** Compatibilité : compétences complémentaires d'abord, puis disponibilité et distance. */
export function compat(p: Project, mine: string[], myCommit = "Temps partiel", myCity = "Dijon") {
  const hits = p.wants.filter((w) => mine.includes(w));
  const skill = p.wants.length ? hits.length / p.wants.length : 0;
  const ci = COMMITMENTS.indexOf(p.commitment), mi = COMMITMENTS.indexOf(myCommit as (typeof COMMITMENTS)[number]);
  const commit = mi >= ci ? 1 : mi === ci - 1 ? 0.5 : 0;
  const place = p.city === myCity || p.remote ? 1 : 0.4;
  const score = Math.round(30 + skill * 50 + commit * 12 + place * 6);
  const why: string[] = [];
  if (hits.length) why.push(`Vous apportez : ${hits.join(", ")}`);
  else why.push(`Compétences recherchées : ${p.wants.join(", ")}`);
  if (commit === 1) why.push(`Disponibilité compatible (${p.commitment.toLowerCase()})`);
  else why.push(`Le projet demande : ${p.commitment.toLowerCase()}`);
  why.push(p.city === myCity ? "Même ville" : p.remote ? "À distance possible" : `Basé à ${p.city}`);
  return { score: Math.min(score, 98), hits, why };
}

/** Coordonnées approximatives des projets pour la carte. */
export const PROJECT_SPOTS: Record<string, [number, number]> = {
  a1: [47.3262, 5.0322], a2: [47.2968, 5.0151], a3: [47.2894, 5.0024], a4: [47.3391, 4.9978],
  a5: [47.0951, 5.4842], a6: [47.1402, 4.9526], a7: [47.2411, 6.0198], a8: [47.3365, 5.0627],
};

/** Formes d'accompagnement recherchées par les projets d'exemple. */
const EX_SUPPORTS: Record<string, SupportKind[]> = {
  a1: ["rejoindre", "reseau"], a2: ["rejoindre", "conseiller"], a3: ["financer", "conseiller", "lieu"], a4: ["rejoindre", "lieu"],
  a5: ["rejoindre", "reseau"], a6: ["rejoindre", "lieu", "financer"], a7: ["conseiller", "reseau"], a8: ["financer", "reseau", "lieu"],
};
PROJECTS.forEach((p) => { p.supports = EX_SUPPORTS[p.id] ?? ["rejoindre"]; });

/** Lieux publics suggérés pour une première rencontre en présentiel. */
export const MEETING_PLACES = ["Café du Théâtre, place du Théâtre, Dijon", "Locaux KOINÉO (salle de réunion), Dijon", "Médiathèque Champollion, Dijon", "Accueil de mon église"];

/** Prochaines soirées Tremplin (pitchs en salle et en direct en ligne). */
export const EVENINGS = [
  { date: "2027-01-12T19:00", place: "Dijon, salle Jean-Baptiste Lallemand", pitches: 5 },
  { date: "2027-02-09T19:00", place: "En ligne uniquement", pitches: 6 },
  { date: "2027-03-09T19:00", place: "Besançon, espace Grette", pitches: 5 },
];
