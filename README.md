<p align="center">
  <img src="public/logo.svg" width="120" alt="KOINÉO" />
</p>

<h1 align="center">KOINÉO</h1>
<p align="center"><em>L'écosystème qui nous connecte.</em></p>
<p align="center">Plateforme communautaire, professionnelle et solidaire pour la communauté chrétienne francophone.</p>

---

## Aperçu

![Landing page](docs/screens/d-landing.png)

| Menu catégories au survol | Accueil membre | Back-office super-admin |
|---|---|---|
| ![Menu](docs/screens/d-mega.png) | ![Accueil](docs/screens/d-home.png) | ![Admin](docs/screens/a-dashboard.png) |

### Parcours utilisateur

1. **Ouverture** : le logo s'assemble, puis le nom KOINÉO apparaît.
2. **Accueil public** `/` : les 12 catégories sont visibles en haut ; au survol, sous-services, prestataires recommandés et photo.
3. **Découverte libre** : `/annonces`, `/professionnels`, `/entreprises`, `/eglises`, `/evenements`, `/emploi`, `/business`, `/tremplin`, `/tremplin/:id`, `/appels-offres/:id`, `/solidarite`, `/carte`, `/recherche`, `/a-propos`.
4. **Passage à l'action** (contacter, devis, favori, postuler) : `/connexion` ou `/inscription` (type de compte → compte → consentements).
5. **Membre connecté** : le même site, avec un accueil personnalisé, `/messages`, `/favoris`, `/notifications`, `/mon-espace` (11 onglets).
6. **Espace professionnel (facultatif)** : `/proposer` (publication en 4 étapes) et `/espace-pro` (demandes, devis, revenus).
7. **Super-admin** `/admin` : 20 écrans (tableau de bord, statistiques, utilisateurs, pros, vérifications, entreprises, églises, annonces, publications, signalements, éditorial, catégories, transactions, commissions, abonnements, pays et villes, activités suspectes, rôles et accès, journal, paramètres).

> Les captures de la carte utilisent un fond de carte simulé (l'environnement de build n'a pas accès aux tuiles). En production, c'est la vraie carte vectorielle OpenFreeMap.

## Les 6 pôles

| | Pôle | Rôle |
|---|---|---|
| 🛍️ | **Marketplace** | Prestations, produits, locations, devis, avis vérifiés |
| 🏢 | **Business Network** | Réseau pro, KOINÉO Tremplin (projets à accompagner), appels d'offres, groupes |
| 💼 | **Career & Jobs** | CDI, CDD, alternance, stages, freelance, alertes |
| 🤝 | **Solidarity** | Dons, troc de compétences, entraide, collectes |
| 🗺️ | **KOINÉO MAP** | Découvrir la communauté autour de soi (visibilité facultative, position approximative) |
| ⛪ | **Church & Community** | Pages d'églises et d'associations, événements, besoins |

## Stack

- **Front** : React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide icons
- **Carte** : MapLibre GL (open source) + style vectoriel OpenFreeMap « liberty » (données OpenStreetMap), vue 3D
- **Back** : Supabase (PostgreSQL + PostGIS, Auth, Storage, Realtime, RLS)
- **Hébergement** : Vercel
- **PWA** installable (manifest + icônes)

Coût d'infrastructure en Phase 1 : **0 €** (offres gratuites Vercel + Supabase).

## Démarrer en local

```bash
npm install
npm run dev
```

Sans variables d'environnement, l'application tourne en **mode démo** (données fictives autour de Dijon).
Fond de carte : style vectoriel OpenFreeMap, gratuit et sans clé d'API. Si le style ne répond pas, la carte bascule sur un fond raster Esri. `VITE_MAP_STYLE` permet d'imposer une autre URL de style MapLibre (ex. MapTiler, Stadia).

Apple Maps (MapKit JS) n'est pas open source : il exige un compte Apple Developer payant et un jeton signé. MapLibre donne un rendu équivalent (vectoriel, fluide, 3D) sans dépendance.

Ajoutez `?nosplash` à l'URL pour passer l'écran d'ouverture, `?nocursor` pour le curseur natif.

**Accès démo :** `?as=membre` ouvre la session d'un membre, `?as=admin` celle du super-administrateur (ou connectez-vous avec une adresse qui commence par `admin`, par ex. `admin@koineo.fr`).

## Brancher Supabase

1. Créer un projet sur [supabase.com](https://supabase.com) (région Europe).
2. *SQL Editor* → exécuter [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
3. Copier `.env.example` en `.env.local` et renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.

## Déployer sur Vercel

1. *Add New Project* → importer ce dépôt → *Deploy* (Vite détecté, `vercel.json` gère le routage SPA).
2. *Settings › Environment Variables* → ajouter les deux variables Supabase → *Redeploy*.

## Structure

```
src/
  components/   Header (pôles + catégories), SiteLayout, Cursor, Logo animé, Splash, UI
  pages/        Landing, Home, Marketplace, MapPage, Tremplin, Sections, More, Account, PublicPages, Auth
  pages/admin/  AdminLayout + 20 écrans du back-office
  data/         mock.ts (site), admin.ts (back-office)
  lib/          supabase.ts, session.ts (session démo)
supabase/migrations/0001_init.sql   Schéma, PostGIS, RLS, fonctions
docs/
  KOINEO_Dossier_Projet.pdf         Cahier des charges + design + plan de dev
  KOINEO_Presentation.pptx          Présentation premium
  KOINEO_Guide_Fonctionnel.pptx     Guide fonctionnel : toute l'app page par page
  PLAN_DE_DEVELOPPEMENT.md          Feuille de route détaillée
  screens/                          Captures d'écran
scripts/                            Génération du logo, captures, PDF, PPTX
```

## Documentation

- 📄 [Dossier projet (PDF)](docs/KOINEO_Dossier_Projet.pdf)
- 📊 [Présentation (PPTX)](docs/KOINEO_Presentation.pptx)
- 🧭 [Guide fonctionnel (PPTX)](docs/KOINEO_Guide_Fonctionnel.pptx) : vision, parcours, chaque page, chaque fonctionnalité et sa valeur
- 🗺️ [Plan de développement](docs/PLAN_DE_DEVELOPPEMENT.md)

## Identité visuelle

| Bleu nuit | Bordeaux | Bleu ciel | Or doux | Ivoire |
|---|---|---|---|---|
| `#182B45` | `#762F43` | `#4E95CF` | `#C7A66A` | `#F5F3EF` |

Typographie unique : **Poppins**. Fond blanc, angles nets, une seule photo forte par écran (photos libres Unsplash, voir `docs/CREDITS.md`). Bleu nuit pour la structure, bordeaux pour l'action, bleu ciel pour l'interaction, or pour la confiance. Effets souris : curseur personnalisé, lueur qui suit la souris, menus au survol, boutons magnétiques.

---

*« Les talents se rencontrent. Les opportunités circulent. La communauté grandit. »*
