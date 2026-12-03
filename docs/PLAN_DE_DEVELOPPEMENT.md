# KOINÉO — Plan de développement

> Signature : *L'écosystème qui nous connecte.*
> Objectif immédiat : une application web premium, **100 % gratuite pour les membres et à coût d'infrastructure nul** pendant le lancement.

---

## 0. État actuel (sprint 0 — livré)

| Élément | Statut |
|---|---|
| Socle React 18 + TypeScript + Vite + Tailwind | ✅ |
| Identité visuelle : logo vectoriel (SVG), palette Bleu nuit / Bordeaux / Bleu ciel / Or doux / Ivoire, typographie Poppins, fond blanc et angles nets, photos réelles | ✅ |
| Landing page premium (hero photo animé, recherche Quoi/Où/Catégorie, narration des 6 pôles, constellation KOINÉO Map, pros vérifiés, CTA) | ✅ |
| Pages publiques : annonces, annuaire des professionnels, à propos / confidentialité, contact | ✅ |
| Authentification : connexion (e-mail, Google, Apple), mot de passe oublié, inscription en 3 étapes branchées sur Supabase Auth | ✅ |
| Splash screen animé (assemblage « liquide » du logo) | ✅ |
| En-tête à deux niveaux : pôles + barre des 12 catégories avec menu au survol (sous-services, prestataires) ; effets souris (curseur, lueur, boutons magnétiques) | ✅ |
| ~30 pages : accueil personnalisé, annonces + fiche, catégories, annuaire pros + profil, Business, Emploi, Solidarité, Églises + page église, Messages, Favoris, Notifications, Mon espace (11 onglets), Espace pro, Publier, À propos, Tarifs, Contact, Légal | ✅ (données de démo) |
| Back-office super-admin : 20 écrans (comptes, vérifications, contenus, signalements, transactions, commissions, abonnements, catégories, zones, activités suspectes, rôles et permissions, journal, paramètres) | ✅ (données de démo) |
| KOINÉO MAP : carte Leaflet, filtres catégories, rayons 1→100 km, fiche profil, mode invisible | ✅ |
| Schéma Supabase complet : tables, PostGIS, RLS, triggers, fonction `nearby_members` | ✅ (`supabase/migrations/0001_init.sql`) |
| PWA installable (manifest + icônes) | ✅ |
| Déploiement Vercel (`vercel.json`) | ✅ prêt |

L'app fonctionne **sans backend** (mode démo) : idéal pour montrer le produit dès aujourd'hui. Elle bascule sur Supabase dès que les deux variables d'environnement sont définies.

---

## 1. Stack 100 % gratuite pour démarrer

| Besoin | Outil | Offre gratuite | Quand payer |
|---|---|---|---|
| Hébergement front | **Vercel** Hobby | Illimité pour projet perso, HTTPS, CDN | Passage en Pro (≈20 $/mois) dès qu'il y a des revenus (Hobby = usage non commercial) |
| Base de données + Auth + Stockage | **Supabase** Free | 500 Mo DB, 1 Go stockage, 50 000 utilisateurs actifs/mois | Pro (25 $/mois) au-delà ou pour les sauvegardes quotidiennes |
| Géolocalisation | **PostGIS** (inclus Supabase) | ✅ | — |
| Fond de carte | **CARTO Voyager** / OpenStreetMap | Gratuit jusqu'à 75 000 vues/mois (usage non commercial) | Bascule possible vers **OpenFreeMap** (gratuit, sans quota) ou MapTiler |
| E-mails transactionnels | Supabase Auth (inclus) puis **Resend** | 3 000 e-mails/mois | Au-delà |
| Analytics | Vercel Analytics / Plausible self-host | Gratuit (quota Hobby) | — |
| Paiement | **Stripe Connect** | Pas de frais fixes, commission par transaction | Phase 2 uniquement |
| IA | OpenAI / Claude API | Pay-as-you-go | Phase 3 (quelques €/mois) |

**Coût mensuel Phase 1 : 0 €.**

---

## 2. Feuille de route

### Phase 1 — MVP (8 semaines)

| Sprint | Durée | Contenu | Critère de fin |
|---|---|---|---|
| **S1 — Branchement Supabase** | 1 sem. | Créer le projet Supabase, exécuter la migration, variables Vercel, Auth e-mail (magic link) + Google + Apple, trigger profil | Un utilisateur s'inscrit et voit son profil |
| **S2 — Profils** | 1 sem. | Édition profil (photo via Storage, bio, compétences, ville), types de compte, page profil publique, consentements stockés dans `consents` | Profil complet, consentements traçables |
| **S3 — Marketplace** | 2 sem. | CRUD annonces, upload photos, catégories, recherche plein texte (`pg_trgm`) + géo, favoris, modération « en attente » | Une annonce est publiée, trouvée, mise en favori |
| **S4 — KOINÉO MAP réelle** | 1 sem. | `set_my_position` (position floutée ~500 m), `nearby_members`, filtres, invisibilité, « Autour de moi » | Deux comptes se voient à Dijon, l'un devient invisible |
| **S5 — Messagerie** | 1 sem. | Conversations 1-1 et liées à une annonce, Supabase Realtime, pièces jointes, blocage/signalement | Échange en temps réel entre deux comptes |
| **S6 — Avis + Églises** | 1 sem. | Avis liés à une conversation (anti-faux avis), pages églises/associations, événements | Une église publie un événement visible sur la carte |
| **S7 — Back-office & lancement** | 1 sem. | Rôles (modérateur, super admin), file de signalements, journal admin, CGU/RGPD, tests, SEO, mise en ligne | Bêta privée ouverte (100 premiers membres) |

### Phase 2 — Développement commercial (10 semaines)
Stripe Connect (paiement, commissions), commandes & réservations, demandes de devis, appels d'offres, offres d'emploi & candidatures, tableau de bord pro (revenus, statistiques), abonnements Pro/Business, notifications e-mail + push.

### Phase 3 — Écosystème complet (12 semaines)
Troc de compétences, espace solidarité complet (dons, collectes), assistant IA KOINÉO (rédaction d'annonces, devis, recommandations), réseau pro avancé (groupes, partenariats), applications iOS/Android (Capacitor ou React Native), déploiement Belgique / Suisse / Afrique / Canada.

---

## 3. Parcours utilisateur cible

1. **Ouverture** → splash animé du logo (≈2,5 s, une fois par session).
2. **Inscription** → e-mail / Google / Apple → type de compte (4 choix) → consentements (CGU obligatoire, carte et donnée religieuse **facultatifs et distincts**).
3. **Accueil personnalisé** → recherche globale, 6 pôles en icônes, carte, « Autour de moi », recommandations.
4. **Action** → contacter, demander un devis, postuler, rejoindre un événement.
5. **Fidélisation** → messagerie, avis, notifications, résumé hebdomadaire.

---

## 4. Sécurité & conformité (RGPD)

- RLS activée sur **toutes** les tables ; lecture de la présence carte uniquement via une fonction qui filtre `visible = true`.
- Position **jamais exacte** : arrondie côté serveur sur une grille ~500 m.
- Donnée religieuse = catégorie particulière (art. 9 RGPD) → consentement **explicite et séparé**, désactivé par défaut.
- Export et suppression de compte depuis « Mon espace » (suppression en cascade).
- Journal des actions administratives (`admin_log`).
- Un membre ne peut pas s'auto-attribuer un rôle ou un niveau de vérification (trigger).
- À prévoir avant lancement : registre des traitements, politique de conservation (ex. messages 3 ans, comptes inactifs 2 ans), DPA Supabase/Vercel, mentions légales.

---

## 5. Indicateurs suivis dès le MVP

Inscriptions, profils pro actifs, églises référencées, annonces publiées, mises en relation (messages initiés), connexions issues de KOINÉO MAP, rétention J7 / J30, utilisateurs actifs par ville.

---

## 6. Mise en ligne — pas à pas

1. **Vercel** → *Add New Project* → importer `hassouens-svg/koineo` → framework Vite détecté → *Deploy*. (L'app tourne en mode démo.)
2. **Supabase** → *New project* (région Europe – Paris/Francfort) → *SQL Editor* → coller `supabase/migrations/0001_init.sql` → *Run*.
3. Supabase → *Project Settings › API* → copier `URL` et `anon key`.
4. Vercel → *Settings › Environment Variables* → `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` → *Redeploy*.
5. Supabase → *Authentication › URL Configuration* → ajouter l'URL Vercel ; activer Google et Apple dans *Providers*.
