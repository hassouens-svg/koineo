// Données de démonstration du back-office (générées de façon déterministe).
import { CATEGORIES, LISTINGS, PROS, img } from "./mock";

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
const FIRST = ["Nathan", "Chloé", "Ben", "Ava", "Kai", "Liam", "Maria", "Grâce", "Samuel", "Esther", "Julie", "Inès", "Paul", "David", "Sarah", "Marc", "Noémie", "Léa", "Joël", "Ruth", "Élie", "Myriam", "Timothée", "Débora", "Caleb", "Priscille", "Jonas", "Naomi", "Gédéon", "Lydie"];
const LAST = ["Mbeki", "Lefèvre", "Mensah", "Durand", "Kouassi", "Moreau", "Bernard", "Haddad", "Girard", "Nkemba", "Martin", "Lemoine", "Aubert", "Diallo", "Petit", "Ndiaye", "Laurent", "Traoré", "Rousseau", "Kaboré"];
const CITIES = ["Dijon", "Lyon", "Paris", "Marseille", "Lille", "Bordeaux", "Nantes", "Besançon", "Beaune", "Strasbourg", "Bruxelles", "Genève", "Abidjan", "Montréal"];
const PHOTOS = ["p-ava", "p-ben", "p-chloe", "p-david", "p-esther", "p-grace", "p-ines", "p-julie", "p-kai", "p-lea", "p-liam", "p-marc", "p-maria", "p-nathan", "p-noemie", "p-paul", "p-samuel", "p-sarah"];
const date = (maxDays: number) => { const d = new Date(2026, 11, 3); d.setDate(d.getDate() - Math.floor(rnd() * maxDays)); return d.toLocaleDateString("fr-FR"); };

export type AUser = { id: string; name: string; email: string; photo?: string; type: string; city: string; verif: string; status: string; joined: string; last: string; role: string; plan: string };
export const USERS: AUser[] = Array.from({ length: 64 }, (_, i) => {
  const f = FIRST[i % FIRST.length], l = LAST[(i * 7) % LAST.length];
  const type = pick(["Particulier", "Particulier", "Particulier", "Professionnel", "Professionnel", "Entreprise", "Église / association"]);
  return {
    id: `U-${(1000 + i * 37).toString()}`, name: `${f} ${l}`, email: `${f.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.${l.toLowerCase().replace(/[^a-z]/g, "")}@exemple.fr`,
    photo: i % 3 === 2 ? undefined : img(PHOTOS[i % PHOTOS.length]), type, city: pick(CITIES),
    verif: pick(["Profil créé", "Identité vérifiée", "Professionnel vérifié", "Profil créé", "En attente"]),
    status: i % 17 === 5 ? "Suspendu" : i % 11 === 3 ? "Inactif" : "Actif", joined: date(330), last: pick(["il y a 5 min", "il y a 1 h", "hier", "il y a 3 j", "il y a 2 sem."]),
    role: i === 0 ? "Super administrateur" : i === 4 ? "Modérateur" : i === 9 ? "Gestionnaire professionnel" : i === 13 ? "Gestionnaire de communauté" : "Membre",
    plan: type === "Professionnel" ? pick(["Gratuit", "Pro", "Pro"]) : type === "Entreprise" ? pick(["Business", "Pro"]) : "Gratuit",
  };
});

export const PROS_ADMIN = PROS.map((p, i) => ({ ...p, cat: CATEGORIES[i % CATEGORIES.length].short, plan: pick(["Gratuit", "Pro", "Business"]), listings: 1 + Math.floor(rnd() * 9), revenue: `${(300 + Math.floor(rnd() * 4200)).toLocaleString("fr-FR")} €`, status: p.verified ? "Vérifié" : "En attente" }));

export const COMPANIES = ["Lumen Tech", "Groupe Horizon", "Ava Traiteur", "Kai Studio", "Mission Espoir", "Bâti Concept", "Grâce Beauté", "Atelier Siloé", "Éditions Béthel", "Cabinet Haddad"].map((n, i) => ({
  id: `E-${200 + i}`, name: n, sector: pick(["Numérique", "Restauration", "Audiovisuel", "Bâtiment", "Conseil", "Édition", "Beauté"]), city: pick(CITIES), staff: pick(["1–5", "6–20", "21–50", "50+"]), plan: pick(["Business", "Pro", "Business"]), sites: 1 + (i % 3), jobs: Math.floor(rnd() * 6), status: i === 6 ? "En attente" : "Vérifiée",
}));

export const ORGS = [
  ["Église Le Rocher", "Église évangélique", "Dijon", 350], ["Paroisse Saint-Michel", "Paroisse catholique", "Dijon", 600], ["Les Mains Ouvertes", "Association", "Dijon", 45], ["Centre Chrétien de Lyon", "Église protestante", "Lyon", 900],
  ["Jeunesse en Mission", "Ministère", "Besançon", 120], ["Église Vie Nouvelle", "Église évangélique", "Beaune", 180], ["Secours Fraternel", "Association", "Paris", 75], ["Communauté de l'Alliance", "Église", "Bruxelles", 260],
].map(([n, t, c, m], i) => ({ id: `O-${300 + i}`, name: n as string, type: t as string, city: c as string, members: m as number, manager: `${FIRST[i + 3]} ${LAST[i + 5]}`, verified: i % 4 !== 3, events: Math.floor(rnd() * 8), needs: Math.floor(rnd() * 4) }));

export const LISTINGS_ADMIN = [...LISTINGS, ...LISTINGS.map((l) => ({ ...l, id: l.id + "b", title: l.title.replace(/premium|4K/, "").trim() + " — offre découverte" }))].map((l, i) => ({
  ...l, status: i % 5 === 1 ? "À modérer" : i % 7 === 3 ? "Refusée" : i % 9 === 4 ? "Mise en avant" : "En ligne", reports: i % 6 === 2 ? 2 : 0, published: date(60), views: 40 + Math.floor(rnd() * 900),
}));

export const POSTS_ADMIN = [
  ["Ava Mensah", "Nous recrutons deux extras pour la saison des mariages…", "Actualité"], ["Lumen Tech", "Appel d'offres : refonte de l'intranet d'une fédération…", "Appel d'offres"], ["Samuel Kouassi", "Chantier terminé pour l'Église Le Rocher…", "Réalisation"],
  ["Compte anonyme", "Gagnez 500 € par jour depuis chez vous, cliquez ici…", "Actualité"], ["Kai Studio", "Nouveau showreel 2026 disponible !", "Portfolio"], ["Esther Moreau", "Atelier prise de parole le 14 janvier à Lyon…", "Événement"],
].map(([a, t, k], i) => ({ id: `P-${500 + i}`, author: a, text: t, kind: k, reactions: Math.floor(rnd() * 140), reports: i === 3 ? 7 : i === 5 ? 1 : 0, status: i === 3 ? "Masquée" : "Publiée", date: date(14) }));

export const REPORTS = [
  ["Annonce « Location sono »", "Prix suspect", "2 membres", "Moyenne", "À traiter"], ["Profil « Pasteur J. »", "Usurpation d'identité", "Église Le Rocher", "Haute", "En cours"],
  ["Commentaire sur un post Business", "Propos injurieux", "Ava Mensah", "Haute", "À traiter"], ["Message privé", "Harcèlement", "Chloé", "Critique", "À traiter"],
  ["Annonce « Gagnez 500 €/jour »", "Arnaque", "5 membres", "Critique", "Résolu"], ["Avis sur Kai Studio", "Faux avis", "Kai Durand", "Basse", "Classé sans suite"],
  ["Événement « Soirée VIP »", "Contenu inapproprié", "Modération auto", "Moyenne", "En cours"], ["Profil entreprise « Bâti Plus »", "Société inexistante", "Samuel Kouassi", "Moyenne", "À traiter"],
].map(([o, m, by, p, s], i) => ({ id: `S-${700 + i}`, object: o, reason: m, by, priority: p, status: s, assignee: i % 2 ? "Modérateur · Kai" : "Non assigné", date: date(10) }));

export const TRANSACTIONS = Array.from({ length: 36 }, (_, i) => {
  const l = LISTINGS[i % LISTINGS.length];
  const amount = [690, 250, 1450, 480, 60, 45, 980, 890][i % 8];
  return { id: `TX-${(24800 + i * 13)}`, buyer: `${FIRST[(i * 3) % FIRST.length]} ${LAST[(i * 5) % LAST.length]}`, seller: l.seller, item: l.title, amount, fee: Math.round(amount * 0.08 * 100) / 100, method: pick(["Carte", "Carte", "Virement", "Apple Pay"]), status: i % 13 === 4 ? "Litige" : i % 9 === 2 ? "Remboursée" : i % 4 === 1 ? "En séquestre" : "Payée", date: date(45) };
});

export const ALERTS = [
  ["Comptes multiples", "Même appareil pour 4 comptes", "Jonas Petit", 92], ["Messages en masse", "312 messages identiques en 1 h", "Compte anonyme", 88], ["Paiement suspect", "3 cartes refusées puis acceptée", "Caleb Diallo", 74],
  ["Usurpation possible", "Nom proche d'un pasteur vérifié", "Pasteur J.", 81], ["Avis suspects", "6 avis 5★ en 10 min", "Bâti Plus", 66], ["Connexion inhabituelle", "Super admin depuis un nouveau pays", "Nathan Mbeki", 40],
].map(([t, d, u, r], i) => ({ id: `A-${900 + i}`, type: t as string, detail: d as string, user: u as string, risk: r as number, status: i === 5 ? "Vérifiée" : i === 4 ? "En analyse" : "Nouvelle", date: date(5) }));

export const AUDIT = [
  ["Nathan Mbeki", "A suspendu le compte", "U-1185 · Jonas Petit"], ["Kai (modérateur)", "A refusé l'annonce", "Annonce « Gagnez 500 €/jour »"], ["Nathan Mbeki", "A modifié le taux de commission", "Événementiel : 8 % → 7 %"],
  ["Esther (gest. communauté)", "A vérifié la structure", "Église Le Rocher"], ["Ben (gest. pro)", "A validé le justificatif", "Kbis · Lumen Tech"], ["Nathan Mbeki", "A ajouté la ville", "Genève (Suisse)"],
  ["Kai (modérateur)", "A masqué la publication", "P-503"], ["Nathan Mbeki", "A exporté les données", "Demande RGPD U-1037"], ["Système", "Sauvegarde quotidienne", "Base de données · 2,4 Go"],
  ["Nathan Mbeki", "A modifié le rôle", "Esther Moreau → Gestionnaire de communauté"],
].map(([a, act, t], i) => ({ id: `L-${i}`, at: `03/12/2026 ${String(18 - i).padStart(2, "0")}:${String((i * 17) % 60).padStart(2, "0")}`, admin: a, action: act, target: t, ip: `86.${200 + i}.14.${10 + i * 7}` }));

export const VERIFS = [
  ["Ben Lefèvre", "Professionnel vérifié", "Kbis + pièce d'identité", "p-ben"], ["Grâce Nkemba", "Identité vérifiée", "Pièce d'identité", "p-grace"], ["Groupe Horizon", "Entreprise vérifiée", "Kbis", "biz-team"],
  ["Jeunesse en Mission", "Structure associative vérifiée", "Statuts + récépissé de déclaration", "biz-students"], ["Paul Girard", "Professionnel vérifié", "Carte professionnelle (immobilier)", "p-paul"], ["David Martin", "Identité vérifiée", "Pièce d'identité", "p-david"],
].map(([n, lvl, docs, p], i) => ({ id: `V-${400 + i}`, name: n, level: lvl, docs, photo: img(p), date: date(4) }));

export const KPIS = [
  ["Membres inscrits", "2 431", "+12 %"], ["Profils pro actifs", "318", "+8 %"], ["Entreprises inscrites", "64", "+6"], ["Églises référencées", "47", "+5"],
  ["Annonces publiées", "1 126", "+15 %"], ["Demandes de devis", "412", "+22 %"], ["Mises en relation", "1 204", "+21 %"], ["Transactions réalisées", "286", "+18 %"],
  ["Taux de conversion", "4,8 %", "+0,6 pt"], ["Rétention à 30 jours", "61 %", "+3 pts"], ["Actifs par ville (Dijon)", "512", "+9 %"], ["Connexions via KOINÉO MAP", "389", "+34 %"],
] as const;

export const ROLES = ["Super administrateur", "Modérateur", "Gestionnaire professionnel", "Gestionnaire de communauté"] as const;
export const PERMS: [string, boolean[]][] = [
  ["Voir le tableau de bord et les statistiques", [true, true, true, true]], ["Gérer les utilisateurs (suspendre, supprimer)", [true, false, false, false]],
  ["Vérifier les identités et les professionnels", [true, false, true, false]], ["Vérifier les églises et associations", [true, false, false, true]],
  ["Modérer les annonces et publications", [true, true, false, true]], ["Traiter les signalements", [true, true, false, false]],
  ["Gérer les transactions et remboursements", [true, false, true, false]], ["Modifier les commissions et abonnements", [true, false, false, false]],
  ["Gérer les catégories", [true, false, true, false]], ["Gérer les pays et villes", [true, false, false, false]],
  ["Publier les contenus éditoriaux", [true, false, false, true]], ["Gérer les rôles et accès", [true, false, false, false]],
  ["Exporter des données personnelles (RGPD)", [true, false, false, false]], ["Paramètres de la plateforme", [true, false, false, false]],
];
