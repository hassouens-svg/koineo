<p align="center">
  <img src="public/logo.svg" width="120" alt="KOINÉO" />
</p>

<h1 align="center">KOINÉO</h1>
<p align="center"><em>L'écosystème qui nous connecte.</em></p>
<p align="center">Plateforme communautaire, professionnelle et solidaire pour la communauté chrétienne francophone.</p>

---

## Aperçu

![Landing page](docs/screens/d-landing.png)

| Espace connecté | KOINÉO MAP | Mobile |
|---|---|---|
| ![Accueil](docs/screens/d-home.png) | ![Carte](docs/screens/d-map.png) | ![Profil](docs/screens/m-map-profile.png) |

**Parcours :** splash (logo animé) → landing `/` → pages publiques (`/annonces`, `/membres`, `/a-propos`, `/contact`) → `/connexion`, `/inscription` (3 étapes + consentements) → espace connecté `/app` (accueil, carte, marketplace, business, emploi, solidarité, églises, messages, notifications, mon espace, back-office).

> Les captures de la carte utilisent un fond de carte simulé (l'environnement de build n'a pas accès aux tuiles). En production, ce sont les vraies tuiles CARTO / OpenStreetMap.

## Les 6 pôles

| | Pôle | Rôle |
|---|---|---|
| 🛍️ | **Marketplace** | Prestations, produits, locations, devis, avis vérifiés |
| 🏢 | **Business Network** | Réseau pro, partenariats, appels d'offres, groupes |
| 💼 | **Career & Jobs** | CDI, CDD, alternance, stages, freelance, alertes |
| 🤝 | **Solidarity** | Dons, troc de compétences, entraide, collectes |
| 🗺️ | **KOINÉO MAP** | Découvrir la communauté autour de soi (visibilité facultative, position approximative) |
| ⛪ | **Church & Community** | Pages d'églises et d'associations, événements, besoins |

## Stack

- **Front** : React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide icons
- **Carte** : Leaflet + tuiles CARTO / OpenStreetMap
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
Ajoutez `?nosplash` à l'URL pour passer l'écran d'ouverture.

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
  components/   AppShell (navigation), Logo animé, Splash, UI
  pages/        Home, MapPage, Marketplace, Sections (Business, Emploi, Solidarité, Églises, Messages, Notifications), Account (Mon espace, Inscription, Back-office)
  data/mock.ts  Données de démonstration
  lib/supabase.ts
supabase/migrations/0001_init.sql   Schéma, PostGIS, RLS, fonctions
docs/
  KOINEO_Dossier_Projet.pdf         Cahier des charges + design + plan de dev
  KOINEO_Presentation.pptx          Présentation premium
  PLAN_DE_DEVELOPPEMENT.md          Feuille de route détaillée
  screens/                          Captures d'écran
scripts/                            Génération du logo, captures, PDF, PPTX
```

## Documentation

- 📄 [Dossier projet (PDF)](docs/KOINEO_Dossier_Projet.pdf)
- 📊 [Présentation (PPTX)](docs/KOINEO_Presentation.pptx)
- 🗺️ [Plan de développement](docs/PLAN_DE_DEVELOPPEMENT.md)

## Identité visuelle

| Bleu nuit | Bordeaux | Or doux | Ivoire |
|---|---|---|---|
| `#182B45` | `#762F43` | `#C7A66A` | `#F5F3EF` |

Typographie unique : **Plus Jakarta Sans**. Vraies photos libres (Unsplash, voir `docs/CREDITS.md`), pictogrammes au trait monochromes, aucun dégradé décoratif.

---

*« Les talents se rencontrent. Les opportunités circulent. La communauté grandit. »*
