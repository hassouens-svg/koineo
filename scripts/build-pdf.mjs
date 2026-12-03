// Génère docs/KOINEO_Dossier_Projet.pdf (HTML A4 → PDF via Playwright).
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const R = (p) => "file://" + resolve(p);
const img = (n) => R(`docs/screens/${n}.png`);

const poles = [
  ["01", "Marketplace", "Acheter, vendre, proposer et louer.", ["Annonces, prestations, produits, location", "Réservation et demande de devis", "Comparaison de prestataires", "Messagerie acheteur / vendeur", "Paiement en ligne, commandes, suivi", "Avis et évaluations vérifiés"], "#762F43"],
  ["02", "Business Network", "Entreprendre, collaborer, développer.", ["Profil pro et page entreprise", "Projets, actualités, portfolio", "Recherche de partenaires et fournisseurs", "Appels d'offres communautaires", "Besoin publié → propositions multiples", "Groupes thématiques, réseautage"], "#2A4468"],
  ["03", "Career & Jobs", "Travailler, recruter et évoluer.", ["CDI, CDD, alternance, stages", "Missions freelance", "CV, profil candidat, candidature en ligne", "Suivi des candidatures", "Alertes métier / ville / distance", "Formation et mentorat"], "#182B45"],
  ["04", "Solidarity", "Partager, donner et s'entraider.", ["Dons d'objets et de matériel", "Services gratuits, entraide familles", "Logement, déménagement, administratif", "Troc de compétences", "Appels à solidarité", "Collectes de projets communautaires"], "#933B54"],
  ["05", "KOINÉO MAP", "Découvrir la communauté autour de soi.", ["Carte interactive des membres visibles", "Rayons 1 à 100 km, ville, région", "Filtres : membres, pros, églises, événements…", "Fiche profil + prise de contact", "Page « Autour de moi »", "Vie privée : visibilité facultative, zone approximative"], "#9E7F45"],
  ["06", "Church & Community", "Connecter églises, associations et membres.", ["Page officielle d'église / association", "Activités et événements", "Recherche de prestataires", "Publication de besoins", "Mise en relation entre églises", "Annuaire et communautés locales"], "#9E7F45"],
];

const css = `
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-300-normal.woff2")}) format("woff2");font-weight:300}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-ext-300-normal.woff2")}) format("woff2");font-weight:300;unicode-range:U+0100-02AF}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2")}) format("woff2");font-weight:400}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-ext-400-normal.woff2")}) format("woff2");font-weight:400;unicode-range:U+0100-02AF}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2")}) format("woff2");font-weight:500}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-ext-500-normal.woff2")}) format("woff2");font-weight:500;unicode-range:U+0100-02AF}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2")}) format("woff2");font-weight:600}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-ext-600-normal.woff2")}) format("woff2");font-weight:600;unicode-range:U+0100-02AF}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2")}) format("woff2");font-weight:700}
@font-face{font-family:Poppins;src:url(${R("node_modules/@fontsource/poppins/files/poppins-latin-ext-700-normal.woff2")}) format("woff2");font-weight:700;unicode-range:U+0100-02AF}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Poppins,sans-serif;color:#182B45;font-size:10.5pt;line-height:1.55;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#fff;padding:22mm 20mm 20mm}
.dark{background:#0E1A2B;color:#fff}
h1,h2,h3{font-family:Poppins,sans-serif;font-weight:600;letter-spacing:-.02em;line-height:1.12}
h2{font-size:26pt;margin-bottom:6mm}
h3{font-size:14pt;margin-bottom:2mm}
.eyebrow{font-size:8pt;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#2F76B4;margin-bottom:3mm}
.lead{font-size:12pt;color:#4A5D78;max-width:150mm;margin-bottom:8mm}
.muted{color:#6B7C93}
.card{background:#fff;border-radius:1mm;padding:6mm;border:1px solid #E6E9EE}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5mm}
ul{padding-left:0;list-style:none}
li{padding-left:5mm;position:relative;margin:1.2mm 0}
li:before{content:"";position:absolute;left:0;top:2.3mm;width:2.4mm;height:.5mm;background:#4E95CF}
.foot{position:absolute;bottom:10mm;left:20mm;right:20mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#8A99AD;letter-spacing:.08em}
.dark .foot{color:rgba(255,255,255,.4)}
.num{font-family:Poppins;font-weight:600;font-size:44pt;color:#4E95CF;line-height:1}
.tag{display:inline-block;font-size:7.5pt;font-weight:600;padding:1mm 2.5mm;border-radius:.6mm;background:#EFF6FC;color:#245C8F;letter-spacing:.06em}
.shot{border-radius:1mm;border:1px solid #E6E9EE;box-shadow:0 6mm 16mm -8mm rgba(14,26,43,.35);display:block}
.blob{position:absolute;border-radius:50%;filter:blur(18mm)}
table{width:100%;border-collapse:collapse;font-size:9pt}
th{text-align:left;font-size:7.5pt;letter-spacing:.12em;text-transform:uppercase;color:#2F76B4;padding:2.5mm 3mm;border-bottom:1px solid #E5DFD4}
td{padding:2.5mm 3mm;border-bottom:1px solid #ECE8E1;vertical-align:top}
.price{font-family:Poppins;font-weight:600;letter-spacing:-.02em;font-size:24pt;font-weight:600}
`;

const foot = (n, title) => `<div class="foot"><span>KOINÉO · ${title}</span><span>${String(n).padStart(2, "0")}</span></div>`;

const pages = [];
// 1 — Couverture
pages.push(`<section class="page dark" style="padding:0">
  <img src="${R("public/img/hero-worship.jpg")}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,26,43,.55),rgba(14,26,43,.95))"></div>
  <div style="position:absolute;inset:0;padding:24mm 22mm;display:flex;flex-direction:column">
    <div style="display:flex;align-items:center;gap:4mm"><div style="width:16mm;height:16mm;border-radius:1mm;background:#fff;display:grid;place-items:center"><img src="${R("docs/assets/logo.png")}" style="width:11mm"></div><span style="font-family:Poppins;font-weight:600;letter-spacing:-.02em;font-weight:700;letter-spacing:.16em;font-size:13pt">KOINÉO</span></div>
    <div style="margin-top:auto">
      <div class="eyebrow" style="color:#8DBDE4">Cahier des charges fonctionnel & technique · Version 1.0 · Décembre 2026</div>
      <h1 style="font-size:54pt;font-weight:600">L'écosystème<br>qui nous <span style="color:#8DBDE4">connecte.</span></h1>
      <p style="margin-top:8mm;font-size:13pt;color:rgba(255,255,255,.7);max-width:140mm">Plateforme communautaire, professionnelle et commerciale destinée à la communauté chrétienne francophone. Dossier projet, parcours utilisateur, maquettes, back-office et plan de développement.</p>
    </div>
    <div style="margin-top:14mm;display:flex;gap:3mm">${["#182B45", "#762F43", "#4E95CF", "#C7A66A", "#F5F3EF"].map((c) => `<span style="width:12mm;height:12mm;border-radius:.6mm;background:${c};border:1px solid rgba(255,255,255,.2)"></span>`).join("")}</div>
  </div>
</section>`);

// 2 — Sommaire
const toc = ["Présentation du projet et le nom KOINÉO", "Architecture : les 6 pôles", "Pôles 1 à 4 en détail", "KOINÉO MAP", "Églises et fonctionnalités transversales", "Parcours utilisateur", "Maquettes et direction artistique", "Espaces membres et back-office super-admin", "Modèle économique", "Exigences techniques et sécurité", "Plan de développement", "Indicateurs et positionnement"];
pages.push(`<section class="page"><div class="eyebrow">Sommaire</div><h2>Au programme</h2>
<div style="margin-top:10mm">${toc.map((t, i) => `<div style="display:flex;align-items:baseline;gap:6mm;padding:4mm 0;border-bottom:1px solid #E5DFD4"><span style="font-family:Poppins;font-weight:600;letter-spacing:-.02em;font-size:18pt;color:#4E95CF;width:14mm">${String(i + 1).padStart(2, "0")}</span><span style="font-size:13pt;font-weight:600">${t}</span></div>`).join("")}</div>${foot(2, "Sommaire")}</section>`);

// 3 — Présentation
pages.push(`<section class="page"><div class="eyebrow">01 · Présentation</div><h2>Bien plus qu'un annuaire :<br>une infrastructure communautaire.</h2>
<p class="lead">KOINÉO a pour vocation de faciliter les connexions entre les chrétiens, de valoriser les talents, de développer les activités professionnelles, de favoriser les échanges de services et de créer des opportunités économiques et solidaires.</p><div class="card" style="margin-bottom:5mm;border-left:1.2mm solid #762F43"><div style="display:flex;gap:8mm;align-items:center"><span style="font-size:30pt;font-style:italic;font-weight:300;color:#C7A66A">κοινωνία</span><p class="muted">Le nom s'inspire de <i>Koinonia</i>, un terme grec associé à la communion, au partage et à la fraternité. Il évoque la connexion entre les personnes, la solidarité et le partage, les relations professionnelles, la communauté et la collaboration.</p></div></div>
<div class="grid2">
 <div class="card"><h3>Vision</h3><p class="muted">Devenir une plateforme de référence permettant à chaque membre de la communauté chrétienne francophone de trouver des opportunités, de développer son activité, de rencontrer des personnes et de bénéficier des ressources de son environnement.</p></div>
 <div class="card"><h3>Promesse</h3><p style="font-family:Poppins;font-weight:600;letter-spacing:-.02em;font-size:14pt;line-height:1.35">« Les talents se rencontrent. Les opportunités circulent. La communauté grandit. »</p></div>
 <div class="card"><h3>Public cible</h3><ul>${["Particuliers chrétiens", "Entrepreneurs & indépendants", "Professionnels & prestataires", "Entreprises", "Églises & ministères", "Associations chrétiennes", "Étudiants & jeunes diplômés", "Porteurs de projets"].map((x) => `<li>${x}</li>`).join("")}</ul></div>
 <div class="card"><h3>Déploiement progressif</h3>${["France", "Belgique & Suisse", "Afrique francophone", "Canada francophone", "International"].map((x, i) => `<div style="display:flex;align-items:center;gap:3mm;margin:2.2mm 0"><span style="width:7mm;height:7mm;border-radius:50%;background:${i === 0 ? "#762F43" : "#EFD5DD"};color:${i === 0 ? "#fff" : "#762F43"};display:grid;place-items:center;font-size:8pt;font-weight:800">${i + 1}</span>${x}</div>`).join("")}</div>
</div>${foot(3, "Présentation")}</section>`);

// 4 — 6 pôles
pages.push(`<section class="page dark"><img src="${R("public/img/community-sunset.jpg")}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.18">
<div style="position:relative"><div class="eyebrow" style="color:#8DBDE4">02 · Architecture</div><h2>Six pôles, une seule app.</h2>
<p class="lead" style="color:rgba(255,255,255,.65)">Chaque pôle répond à un besoin concret de la communauté, avec une navigation commune, une messagerie unique et un système de confiance partagé.</p>
<div class="grid2" style="margin-top:4mm">${poles.map(([n, t, d, , c]) => `<div style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:1mm;padding:6mm;display:flex;gap:5mm;align-items:flex-start"><span style="width:13mm;height:13mm;flex-shrink:0;border-radius:1mm;background:${c};display:grid;place-items:center;font-family:Poppins;font-weight:600;letter-spacing:-.02em;font-size:13pt">${n}</span><div><h3 style="color:#fff">${t}</h3><p style="color:rgba(255,255,255,.6)">${d}</p></div></div>`).join("")}</div></div>${foot(4, "Architecture")}</section>`);

// 5 — Pôles 1-4
pages.push(`<section class="page"><div class="eyebrow">03 · Pôles 1 à 4</div><h2>Commerce, réseau, emploi, solidarité.</h2>
<div class="grid2">${poles.slice(0, 4).map(([n, t, d, f, c]) => `<div class="card" style="border-top:2mm solid ${c}"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${t}</h3><span style="font-family:Poppins;font-weight:600;letter-spacing:-.02em;color:${c};font-size:16pt">${n}</span></div><p class="muted" style="margin-bottom:2mm">${d}</p><ul>${f.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>
<div class="card" style="margin-top:5mm;display:flex;gap:6mm;align-items:center;background:#0E1A2B;color:#fff"><span class="num" style="font-size:30pt">12</span><div><b>catégories Marketplace</b><p style="color:rgba(255,255,255,.6);font-size:9pt">Informatique · Graphisme · Beauté · Événementiel · Audiovisuel · Formation · Bâtiment · Transport · Administratif · Immobilier · Traiteur · Bien-être</p></div></div>
${foot(5, "Pôles 1 à 4")}</section>`);

// 6 — MAP
pages.push(`<section class="page" style="padding-bottom:0"><div class="eyebrow">04 · Pôle 5 — fonctionnalité différenciante</div><h2>KOINÉO MAP</h2>
<p class="lead">Ouvrir la carte à Dijon et découvrir, en un geste, les membres, entrepreneurs, églises, associations, événements et opportunités à proximité.</p>
<div style="display:grid;grid-template-columns:1.55fr 1fr;gap:6mm">
  <img class="shot" src="${img("d-map")}" style="width:100%">
  <div><h3>Filtres</h3><p class="muted" style="margin-bottom:3mm">1 · 5 · 10 · 25 · 50 · 100 km · ville · région — et par catégorie : membres, entrepreneurs, pros, prestataires, églises, associations, événements, opportunités.</p>
  <h3>Fiche profil</h3><p class="muted">Photo, nom public, présentation, ville, activités, compétences, centres d'intérêt, bouton de contact.</p></div>
</div>
<div style="display:grid;grid-template-columns:1fr 1.6fr;gap:6mm;margin-top:6mm">
  <img class="shot" src="${img("m-map-profile")}" style="width:100%;height:96mm;object-fit:cover;object-position:top">
  <div class="card" style="background:#EFF6FC;border-color:#DCEBF8"><h3>Vie privée dès la conception</h3><ul>${["Activation explicite de la visibilité", "Invisible à tout moment, en un toggle", "Jamais d'adresse exacte : zone ~500 m arrondie côté serveur", "Contrôle de qui peut contacter", "Aucun suivi en arrière-plan", "Appartenance religieuse jamais révélée automatiquement", "Consentement distinct (RGPD art. 9), durées de conservation définies"].map((x) => `<li>${x}</li>`).join("")}</ul></div>
</div>${foot(6, "KOINÉO MAP")}</section>`);

// 7 — Églises + transversal
pages.push(`<section class="page"><div class="eyebrow">05 · Pôle 6 & fonctionnalités transversales</div><h2>Ce qui relie tout.</h2>
<div class="grid2">
 <div class="card" style="border-top:2mm solid #B45309"><h3>Church & Community</h3><ul>${poles[5][3].map((x) => `<li>${x}</li>`).join("")}</ul><p class="muted" style="margin-top:2mm;font-size:9pt">Ex. : une église recherche un vidéaste, un développeur web, un décorateur ou un sonorisateur.</p></div>
 <div class="card"><h3>Inscription & profil</h3><ul><li>E-mail, Google, Apple</li><li>Particulier · Professionnel · Entreprise · Église/association</li><li>Nom public, photo, présentation, pays, ville</li><li>Compétences, intérêts, préférences de visibilité</li></ul></div>
 <div class="card"><h3>Messagerie</h3><ul><li>Conversations privées, photos, documents</li><li>Fils liés à une annonce ou une commande</li><li>Notifications, blocage, signalement</li></ul></div>
 <div class="card"><h3>Système de confiance</h3>${["Profil créé", "Identité vérifiée", "Professionnel vérifié", "Entreprise vérifiée", "Structure associative vérifiée"].map((x, i) => `<div style="display:flex;gap:3mm;align-items:center;margin:1.8mm 0"><span style="width:5mm;height:5mm;border-radius:50%;background:${["#DCC394", "#C7A66A", "#9E7F45", "#762F43", "#182B45"][i]}"></span>${x}</div>`).join("")}<p class="muted" style="font-size:9pt;margin-top:2mm">Avis rattachés à une interaction authentifiée.</p></div>
</div>
<div class="card" style="margin-top:5mm;background:#EFF6FC;border-color:#DCEBF8"><h3>Assistant IA KOINÉO</h3><p class="muted">Rédaction d'annonces et de descriptions, préparation de devis, réponses commerciales, optimisation des profils, recommandations de prestataires et d'opportunités locales. <b style="color:#762F43">L'IA ne prétend jamais vérifier la qualité ou la foi d'un membre.</b></p></div>
${foot(7, "Transversal")}</section>`);

// 8 — Parcours utilisateur
const step = (n, t, d) => `<div style="display:flex;gap:4mm;margin:0 0 3.2mm"><span style="width:7mm;height:7mm;flex-shrink:0;background:#182B45;color:#fff;display:grid;place-items:center;font-size:8pt;font-weight:600">${n}</span><div><b style="font-weight:600">${t}</b><div class="muted" style="font-size:9.3pt;line-height:1.45">${d}</div></div></div>`;
pages.push(`<section class="page"><div class="eyebrow">06 · Parcours utilisateur (1/2)</div><h2>Du visiteur au membre.</h2>
<p class="lead">Le site reste le même avant et après la connexion : pas de tableau de bord imposé. Le membre retrouve le site, personnalisé, et n'ouvre son espace que s'il le souhaite.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:7mm">
<div>
${step(1, "Ouverture", "Le logo s'assemble, puis le nom KOINÉO apparaît (une fois par session).")}
${step(2, "Accueil public", "Barre de catégories visible tout de suite sous le menu : au survol, chaque catégorie déroule ses services et trois prestataires recommandés. Recherche globale Services · Professionnels · Emplois · Églises · Événements.")}
${step(3, "Découverte libre", "Annonces, fiches prestataires, profils pros, églises, offres d'emploi et KOINÉO MAP sont consultables sans compte.")}
${step(4, "Passage à l'action", "Contacter, demander un devis, mettre en favori, postuler : l'action demande une connexion (e-mail, Google ou Apple).")}
${step(5, "Inscription en 3 étapes", "Type de compte (particulier, professionnel, entreprise, église ou association) → compte → consentements : CGU obligatoires, visibilité sur la carte et appartenance religieuse en consentements distincts et facultatifs.")}
${step(6, "Accueil personnalisé", "« Bonjour Nathan » : recherche globale, accès rapide à la carte, services populaires près de chez soi, prestataires recommandés, annonces récentes, événements, opportunités, nouveaux pros, actualités du réseau.")}
${step(7, "Mise en relation", "Messagerie liée à l'annonce, devis, commande, puis avis vérifié rattaché à l'interaction.")}
</div>
<div><img class="shot" src="${img("d-mega")}" style="width:100%;margin-bottom:4mm"><img class="shot" src="${img("d-listing")}" style="width:100%;margin-bottom:4mm"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm">${["m-landing", "m-auth", "m-home"].map((x) => `<img class="shot" src="${img(x)}" style="width:100%;height:62mm;object-fit:cover;object-position:top">`).join("")}</div></div>
</div>${foot(8, "Parcours utilisateur")}</section>`);

pages.push(`<section class="page"><div class="eyebrow">06 · Parcours utilisateur (2/2)</div><h2>Professionnels, églises, administration.</h2>
<div class="grid3" style="margin-bottom:6mm">
<div class="card"><h3>Professionnel</h3>${step(1, "Proposer", "Bouton « Proposer » dans le menu.")}${step(2, "Publier en 4 étapes", "Type d'offre et catégorie → description (aide de l'assistant) → photos, prix, délai → aperçu.")}${step(3, "Modération", "L'annonce est vérifiée avant publication.")}${step(4, "Espace pro", "Vues, demandes, devis, revenus, prestations.")}</div>
<div class="card"><h3>Église / association</h3>${step(1, "Page officielle", "Créée à l'inscription (type « Église ou association »).")}${step(2, "Vérification", "Statuts ou récépissé contrôlés par le gestionnaire de communauté.")}${step(3, "Besoins et événements", "« Recherche un vidéaste », « Soirée louange »…")}${step(4, "Propositions", "Les prestataires répondent ; mise en relation entre églises.")}</div>
<div class="card"><h3>Super administrateur</h3>${step(1, "Tableau de bord", "Les KPIs, les files à traiter, les dernières actions.")}${step(2, "Traiter", "Vérifications, annonces à modérer, signalements, activités suspectes.")}${step(3, "Piloter", "Commissions, abonnements, catégories, pays et villes, contenus.")}${step(4, "Tracer", "Chaque action est inscrite au journal d'administration.")}</div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm"><img class="shot" src="${img("d-publish")}" style="width:100%"><img class="shot" src="${img("d-pro")}" style="width:100%"><img class="shot" src="${img("a-dashboard")}" style="width:100%"><img class="shot" src="${img("a-user-drawer")}" style="width:100%"></div>
${foot(9, "Parcours utilisateur")}</section>`);

// 9 — Desktop screens
pages.push(`<section class="page" style="background:#0E1A2B;color:#fff"><div class="eyebrow" style="color:#8DBDE4">07 · Maquettes</div><h2>Site public et accueil connecté</h2>
<img class="shot" src="${img("d-landing")}" style="width:100%;margin-bottom:6mm">
<img class="shot" src="${img("d-home")}" style="width:100%">${foot(10, "Maquettes")}</section>`);

// 10 — DA
pages.push(`<section class="page"><div class="eyebrow">07 · Direction artistique</div><h2>Fond blanc, lignes nettes, charte stricte.</h2>
<div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6mm;align-items:center">
 <div class="card" style="display:grid;place-items:center;height:80mm"><img src="${R("docs/assets/logo.png")}" style="width:60mm"></div>
 <div><h3>Le symbole</h3><p class="muted">Des molécules qui s'assemblent : la <i>koinonia</i>, la communion. Le bleu nuit (l'individu) rejoint le bordeaux (la communauté). À l'ouverture de l'app, les cercles s'assemblent de façon « liquide » avant que le nom n'apparaisse.</p>
 <h3 style="margin-top:5mm">Typographies</h3><p style="font-size:24pt;font-weight:600">Poppins</p><p class="muted">Une seule famille, géométrique et lisible : titres en Semibold, interface en Regular et Medium.</p></div>
</div>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4mm;margin-top:8mm">${[["Bleu nuit", "#182B45", "#fff"], ["Bordeaux", "#762F43", "#fff"], ["Bleu ciel", "#4E95CF", "#fff"], ["Or doux", "#C7A66A", "#182B45"], ["Ivoire", "#F5F3EF", "#182B45"]].map(([n, c, t]) => `<div style="height:42mm;border-radius:1mm;background:${c};color:${t};padding:5mm;display:flex;flex-direction:column;justify-content:flex-end;border:1px solid #E5DFD4"><b>${n}</b><span style="opacity:.7;font-size:9pt">${c}</span></div>`).join("")}</div>
<div class="grid3" style="margin-top:8mm">${[["Style", "Fond blanc épuré, angles nets, filets fins. Une seule photo forte par écran : l'image n'écrase jamais le contenu."], ["Effets souris", "Curseur personnalisé qui s'agrandit sur les liens, lueur bleu ciel qui suit la souris sur les cartes, boutons magnétiques, menus de catégories au survol, photo d'accueil en léger relief."], ["Couleurs", "Bleu nuit pour la structure, bordeaux pour l'action, bleu ciel pour l'interaction et les liens, or pour la confiance (notes, vérification)."]].map(([a, b]) => `<div class="card"><h3>${a}</h3><p class="muted">${b}</p></div>`).join("")}</div>
${foot(11, "Direction artistique")}</section>`);

// 11 — Espaces & back-office
pages.push(`<section class="page"><div class="eyebrow">08 · Espaces membres et back-office</div><h2>Le super-admin voit et gère tout.</h2>
<img class="shot" src="${img("a-dashboard")}" style="width:100%;margin-bottom:5mm">
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2.5mm;margin-bottom:5mm">${[["Pilotage", "Tableau de bord · Statistiques (12 KPIs, entonnoir, rétention, KOINÉO MAP)"], ["Comptes", "Utilisateurs (fiche, consentements, activité, sanctions, export RGPD) · Professionnels · Vérifications · Entreprises · Églises et associations"], ["Contenus", "Annonces (modération, mise en avant) · Publications · Signalements · Contenus éditoriaux · Catégories"], ["Commerce", "Transactions (séquestre, remboursement, litiges) · Commissions par catégorie · Abonnements"], ["Plateforme", "Pays et villes (phases de déploiement) · Activités suspectes (score de risque) · Rôles et accès (matrice de permissions) · Journal · Paramètres"], ["Rôles", "Super administrateur · Modérateur · Gestionnaire professionnel · Gestionnaire de communauté"], ["Mon espace", "Profil, annonces, services, commandes, réservations, candidatures, favoris, connexions, avis, confidentialité, préférences géographiques"], ["Espace pro", "Vues, demandes, devis, revenus, prestations, assistant KOINÉO"]].map(([t, d]) => `<div class="card" style="padding:4mm"><b style="font-weight:600;font-size:9.5pt">${t}</b><div class="muted" style="font-size:8.3pt;line-height:1.4;margin-top:1mm">${d}</div></div>`).join("")}</div>
<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm">${["a-users", "a-roles", "a-transactions"].map((x) => `<img class="shot" src="${img(x)}" style="width:100%">`).join("")}</div>
${foot(12, "Back-office")}</section>`);

// 12 — Modèle économique
pages.push(`<section class="page"><div class="eyebrow">09 · Modèle économique</div><h2>Freemium — gratuit au lancement.</h2>
<p class="lead">Pendant la phase de lancement, <b>toutes les fonctionnalités sont gratuites</b> (« accès fondateur ») afin de constituer la communauté. Les offres payantes s'activent en Phase 2.</p>
<div class="grid3">
 ${[["Gratuit", "0 €", "Pour tous", ["Compte et profil communautaire", "Consultation des annonces", "Recherche géographique", "Messagerie (limites raisonnables)", "Publication limitée d'annonces"], false],
    ["Pro", "9,90 – 19,90 €", "/ mois", ["Profil pro enrichi", "Plus d'annonces", "Statistiques", "Visibilité améliorée", "Outils de gestion & commerciaux"], true],
    ["Business", "29,90 – 59,90 €", "/ mois", ["Page entreprise", "Gestion d'équipe", "Appels d'offres", "Offres d'emploi", "Statistiques avancées, multi-sites"], false]]
    .map(([n, p, u, f, hi]) => `<div class="card" style="${hi ? "background:#0E1A2B;color:#fff;transform:translateY(-3mm)" : ""}"><span class="tag" style="${hi ? "background:#C7A66A;color:#0E1A2B" : ""}">${n}</span><div class="price" style="margin-top:3mm;font-size:${p.length > 6 ? 17 : 24}pt">${p}</div><div class="${hi ? "" : "muted"}" style="opacity:.7;margin-bottom:3mm">${u}</div><ul>${f.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}
</div>
<div class="card" style="margin-top:7mm"><h3>Autres revenus</h3><p class="muted">Commissions sur transactions · mise en avant d'annonces · publicité sponsorisée · options de visibilité · services pro complémentaires — dans le respect des obligations réglementaires des marketplaces (DSA, DAC7, statut d'intermédiaire de paiement via Stripe Connect).</p></div>
${foot(13, "Modèle économique")}</section>`);

// 13 — Technique
pages.push(`<section class="page"><div class="eyebrow">10 · Exigences techniques</div><h2>Une stack moderne, sobre et gratuite pour démarrer.</h2>
<table><tr><th>Couche</th><th>Choix</th><th>Coût au lancement</th></tr>
${[["Frontend", "React 18 · TypeScript · Tailwind CSS · Framer Motion", "—"], ["Hébergement", "Vercel (CDN mondial, HTTPS, previews)", "0 € (Hobby)"], ["Backend", "Supabase : PostgreSQL, Auth, Storage, Realtime", "0 € (Free)"], ["Géo", "PostGIS + Leaflet, tuiles CARTO / OpenStreetMap", "0 €"], ["Paiement", "Stripe Connect (Phase 2)", "Commission / transaction"], ["Notifications", "E-mail (Supabase Auth, Resend) + Web Push", "0 € jusqu'à 3 000 mails/mois"], ["IA", "API OpenAI / Claude (Phase 3)", "À l'usage"], ["Analytics", "Vercel Analytics / Plausible", "0 €"], ["Compatibilité", "Desktop, tablette, smartphone, PWA installable, prêt iOS/Android", "—"]].map((r) => `<tr>${r.map((c, i) => `<td${i === 0 ? ' style="font-weight:700"' : ""}>${c}</td>`).join("")}</tr>`).join("")}
</table>
<div class="grid2" style="margin-top:7mm">
 <div class="card"><h3>Sécurité</h3><ul><li>RLS sur toutes les tables</li><li>Contrôle d'accès par rôle</li><li>Chiffrement des données sensibles</li><li>Anti-abus, limitation de débit</li><li>Sauvegardes, journal admin</li></ul></div>
 <div class="card"><h3>RGPD</h3><ul><li>Consentements distincts et traçables</li><li>Export & suppression des données</li><li>Position floutée côté serveur</li><li>Durées de conservation définies</li><li>Hébergement des données en UE</li></ul></div>
</div>${foot(14, "Technique")}</section>`);

// 14 — Plan de dev
const phases = [
  ["Sprint 0", "Livré", "Design system (Poppins, bleu ciel), en-tête à menus de catégories, landing, 30 pages publiques et membres, authentification, back-office super-admin (20 écrans), schéma Supabase + RLS, PWA, prêt Vercel", "#4E95CF"],
  ["Phase 1 · MVP", "8 semaines", "Auth (e-mail, Google, Apple) · profils · marketplace · recherche · messagerie temps réel · avis · KOINÉO MAP réelle · pages églises · back-office", "#762F43"],
  ["Phase 2 · Commercial", "10 semaines", "Stripe Connect · commandes · réservations · devis · appels d'offres · abonnements · tableau de bord pro · emploi · notifications", "#2A4468"],
  ["Phase 3 · Écosystème", "12 semaines", "Troc · solidarité complète · assistant IA · réseau avancé · apps iOS/Android · international", "#182B45"],
];
pages.push(`<section class="page"><div class="eyebrow">11 · Plan de développement</div><h2>De la démo à l'écosystème.</h2>
<div style="position:relative;margin-top:6mm;padding-left:10mm"><div style="position:absolute;left:3mm;top:2mm;bottom:2mm;width:1mm;background:#C3CEDC"></div>
${phases.map(([t, d, c, col]) => `<div style="position:relative;margin-bottom:6mm"><span style="position:absolute;left:-9.5mm;top:1.5mm;width:6mm;height:6mm;border-radius:50%;background:${col};border:1.2mm solid #fff"></span><div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>${t}</h3><span class="tag">${d}</span></div><p class="muted">${c}</p></div></div>`).join("")}
</div>
<h3 style="margin-top:4mm">Détail du MVP</h3>
<table><tr><th>Sprint</th><th>Durée</th><th>Livrable</th></tr>
${[["S1 Branchement Supabase", "1 sem.", "Inscription fonctionnelle, profil créé automatiquement"], ["S2 Profils", "1 sem.", "Photo, compétences, consentements stockés"], ["S3 Marketplace", "2 sem.", "Annonces, photos, recherche texte + géo, favoris"], ["S4 KOINÉO MAP", "1 sem.", "Position floutée, « Autour de moi », invisibilité"], ["S5 Messagerie", "1 sem.", "Temps réel, pièces jointes, blocage"], ["S6 Avis & églises", "1 sem.", "Avis vérifiés, pages églises, événements"], ["S7 Back-office & bêta", "1 sem.", "Modération, CGU/RGPD, 100 premiers membres"]].map((r) => `<tr>${r.map((c, i) => `<td${i === 0 ? ' style="font-weight:700"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</table>
${foot(15, "Plan de développement")}</section>`);

// 15 — KPI + fin
pages.push(`<section class="page dark"><img src="${R("public/img/friends.jpg")}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.22">
<div style="position:relative"><div class="eyebrow" style="color:#8DBDE4">12 · Indicateurs & positionnement</div><h2>Mesurer ce qui compte :<br>les connexions réelles.</h2>
<div class="grid3" style="margin-top:6mm">${["Membres inscrits", "Profils pro actifs", "Entreprises inscrites", "Églises référencées", "Annonces publiées", "Demandes de devis", "Mises en relation", "Transactions", "Rétention J30", "Actifs par ville", "Connexions via MAP", "Taux de conversion"].map((k) => `<div style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:1mm;padding:4mm;font-weight:500">${k}</div>`).join("")}</div>
<p style="font-family:Poppins;font-weight:600;letter-spacing:-.02em;font-size:24pt;line-height:1.25;margin-top:16mm;max-width:160mm">« Les talents se rencontrent.<br><span style="color:#8DBDE4">Les opportunités circulent.</span><br>La communauté grandit. »</p>
<div style="display:flex;align-items:center;gap:4mm;margin-top:14mm"><div style="width:14mm;height:14mm;border-radius:1mm;background:#fff;display:grid;place-items:center"><img src="${R("docs/assets/logo.png")}" style="width:10mm"></div><span style="font-family:Poppins;font-weight:600;letter-spacing:-.02em;font-weight:700;letter-spacing:.16em">KOINÉO</span><span style="opacity:.5">— L'écosystème qui nous connecte.</span></div></div>
${foot(16, "Positionnement")}</section>`);

const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>${css}</style></head><body>${pages.join("")}</body></html>`;
writeFileSync("docs/.dossier.html", html);
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(R("docs/.dossier.html"));
await p.waitForTimeout(800);
await p.pdf({ path: "docs/KOINEO_Dossier_Projet.pdf", format: "A4", printBackground: true, preferCSSPageSize: true });
await b.close();
console.log("pdf ok");
