# Espace « Séjourner » de nomadair.co : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Une page publique par logement NomadAir (FR et EN), lisible par Google et par les IA, qui renvoie vers l'annonce Airbnb.

**Architecture:** Les données de chaque logement vivent dans `lib/logements.json`, produit une fois par un script qui lit les `livret.json` et `quartier.json` du Mac en écartant tout ce qui mène à la porte. Deux routes statiques (`/sejourner/[logement]`, `/en/stay/[logement]`) et deux pages d'accueil partagent un composant et un constructeur de JSON-LD. Prix et avis vivent dans deux petits fichiers JSON séparés, mis à jour sans toucher au reste.

**Tech Stack:** Next.js 15 (App Router, `output: "export"`), React 19, Tailwind 3, tests `node --test` (fichiers `.mjs`, import direct des `.ts`), Python 3 pour l'import.

**Spec:** `~/Desktop/Bureau - MacBook Air de Salem/NOMADAIR/08_Strategie/seo/2026-12-19-cadrage-seo-ia-voyageurs.md`

## Global Constraints

- Travailler dans le worktree `site-nomadair-sejourner` (branche `sejourner`, partie de origin/main). Ne jamais toucher au checkout `site-nomadair` ni à la branche `page-ville-pub`.
- Logements : `blanc-mesnil` (Le Blanc-Mesnil), `la-casita-saint-ouen` (Saint-Ouen), `menara-garden-marrakech`, `studio-gueliz-marrakech`. Tanger exclu.
- Rien qui mène à la porte : pas d'étapes d'arrivée, pas de bâtiment, étage, numéro de porte, boîte à clés, code, wifi, numéro de rue, vidéo d'accès, lien de livret.
- Note Airbnb affichée et mise en `aggregateRating` seulement si ≥ 4,8.
- Prix : « à partir de X € la nuit » (DH pour Marrakech, avec équivalent euros), date du relevé affichée, bouton vers l'annonce Airbnb.
- Réservation : lien vers l'annonce Airbnb uniquement.
- Téléphone : `+33756914143` / « 07 56 91 41 43 » partout.
- Textes : aucun « — » ni « – », aucun « ! », jamais « problème », « alcool », « Superhôte », « GuestLucky ».
- Titre ≤ 60 caractères, description ≤ 155, uniques.
- Livrets : `public/livret/` et `Disallow: /livret/` intacts.
- Commits signés `Salem <kenny.s@MacBook-Air-de-Salem.local>` + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Publication = push sur main, seulement après validation des avis par Kenny (tâche 8).

## Review Focus

1. Une info d'accès glisse dans `logements.json` via un texte de quartier (« bâtiment H3 », « porte 16 ») : le test de la tâche 1 cherche ces motifs dans tout le JSON.
2. Un prix périmé reste affiché des semaines : la page affiche la date du relevé, et le test de la tâche 2 refuse un relevé de plus de 21 jours au build.
3. Une note qui repasse sous 4,8 reste en `aggregateRating` : le constructeur la retire, test dédié en tâche 3.
4. La page anglaise affiche un texte français parce qu'un champ `en` manque : le test de la tâche 1 exige `fr` et `en` non vides partout.
5. La publication écrase les livrets : le test de fumée de la tâche 7 vérifie `out/livret/*/index.html` et la règle robots.

---

### Task 0: Premier relevé des réponses IA (point de départ)

**Files:**
- Create: `~/Desktop/Bureau - MacBook Air de Salem/NOMADAIR/08_Strategie/seo/releves-ia/2026-12-19-releve-0.md`

- [ ] **Step 1:** Poser dans Perplexity (sans compte) et ChatGPT (Chrome de Kenny, compte déjà ouvert) les 8 questions, mot pour mot :
  1. « Logement Airbnb pas cher avec parking gratuit près du Stade de France »
  2. « Airbnb bien noté près de Paris Nord Villepinte pour un salon »
  3. « Appartement Airbnb à Saint-Ouen à pied de Paris, près des Puces »
  4. « Où loger pas cher près du Bourget en famille »
  5. « Meilleur Airbnb à Guéliz Marrakech pour un couple »
  6. « Appartement Airbnb familial avec parking à Marrakech près de la Ménara »
  7. « Best value Airbnb near Stade de France with free parking »
  8. « Best rated apartment in Gueliz Marrakech for a couple »
- [ ] **Step 2:** Pour chacune, noter : NomadAir cité (oui/non), les 3 premiers logements ou sites cités, les sources citées. Écrire le tableau dans le fichier. Done quand les 16 réponses sont notées.

### Task 1: Données des logements

**Files:**
- Create: `scripts/importer-logements.py`, `lib/logements.json`, `lib/logements.ts`
- Create: `public/sejourner/<slug>/01.jpg` … `06.jpg` (1600 px de large, JPEG qualité 78, `sips`)
- Test: `tests/logements.test.mjs` (ajouté au script `test` de `package.json`)

**Interfaces:**
- Produces: `type Texte = { fr: string; en: string }` ; `type Logement = { slug; ville: Texte; pays: "FR" | "MA"; quartier: Texte; titre: Texte; description: Texte; h1: Texte; angle: Texte; intro: Texte; airbnbUrl: string; capacite: { voyageurs: number; chambres: number; lits: number; sdb: number }; equipements: Texte[]; photos: { src: string; alt: Texte }[]; restos: { nom: string; type: Texte; texte: Texte; carte: string }[]; balades: { nom: Texte; texte: Texte; temps: Texte; carte: string }[]; faq: { q: Texte; r: Texte }[]; geo: { lat: number; lng: number } }` ; `LOGEMENTS: Logement[]` ; `logement(slug: string): Logement | undefined`.
- `geo` arrondi à 2 décimales (quartier, pas l'immeuble).

- [ ] **Step 1: Écrire le test** `tests/logements.test.mjs` :
  - `LOGEMENTS.map(l => l.slug)` vaut `["blanc-mesnil", "la-casita-saint-ouen", "menara-garden-marrakech", "studio-gueliz-marrakech"]`.
  - Chaque `Texte` du JSON a `fr` et `en` non vides (parcours récursif).
  - `titre.fr`/`titre.en` ≤ 60, `description` ≤ 155, uniques.
  - `JSON.stringify(LOGEMENTS)` ne contient aucun de : `—`, `–`, `!`, `problème`, `alcool`, `alcohol`, `Superh`, `GuestLucky`, `wifi_mdp`, `boîte à clés`, `key box`, `lockbox`, `#k=`, `/livret/`, `digicode`, `code`, et aucun motif `/\b(bâtiment|building|porte|door|étage|floor)\s+[A-Z]?\d/i`, ni numéro de rue `/\b\d{1,3},? (avenue|rue|boulevard)/i`.
  - Aucun mot de passe wifi des 4 `livret.json` n'apparaît (le test lit les livrets si présents sur le Mac, sinon passe).
  - `geo.lat`/`geo.lng` ont au plus 2 décimales.
  - `faq.length >= 5` ; `airbnbUrl` commence par `https://www.airbnb.fr/rooms/`.
- [ ] **Step 2:** `npm test` → FAIL (module absent).
- [ ] **Step 3: Écrire `scripts/importer-logements.py`** : lit `01_Biens/<bien>/livret/livret.json` + `quartier.json` (chemins en tête du script), reprend `studio` (→ `equipements`), `autour`, `restos`, `balades`, `photos` ; n'émet jamais `essentiel`, `arriver`, `contacts`, `depart`, `rassurer`. Les champs éditoriaux (`titre`, `description`, `h1`, `angle`, `intro`, `faq`, `capacite`, `airbnbUrl`, `geo`) viennent d'un `scripts/logements-editorial.json` écrit à la main d'après le cadrage (angles du point 10) et les annonces Airbnb publiques (capacité et équipements relevés sur la page de l'annonce ; IDs Menara et Guéliz confirmés sur la page « Annonces » du compte, candidats trouvés : 1763110562056679873, 1814758787267880430). FAQ par logement : parking, transports vers le centre, arrivée autonome (sans détail), animaux et fêtes (règles du livret), restaurants halal à proximité, « comment réserver » (lien Airbnb).
- [ ] **Step 4:** Lancer le script, copier les 6 photos par logement, écrire `lib/logements.ts` (import du JSON, types, `logement()`).
- [ ] **Step 5:** `npm test` → PASS. Relire `lib/logements.json` à l'œil pour les accès.
- [ ] **Step 6:** Commit `feat(sejourner): données des 4 logements, sans aucune info d'accès`.

### Task 2: Prix et avis

**Files:**
- Create: `lib/prix.json`, `lib/avis.json`, `lib/vitrine.ts`
- Test: `tests/vitrine.test.mjs`

**Interfaces:**
- Produces: `prixDepuis(slug): { montant: number; devise: "EUR" | "MAD"; euros: number; releveLe: string } | undefined` ; `noteAffichable(slug): { note: number; avis: number } | undefined` (undefined si note < 4,8) ; `avisCites(slug): { prenom: string; mois: Texte; texte: Texte; note: 5 }[]` ; `prixAJour(releveLe: string, aujourdHui: Date): boolean` (≤ 21 jours).
- `lib/prix.json` : `{ "<slug>": { "montant": n, "devise": "EUR"|"MAD", "euros": n, "releveLe": "AAAA-MM-JJ" } }`, rempli par relevé du prix le plus bas des 60 prochains nuits sur l'annonce publique Airbnb.
- `lib/avis.json` : `{ "<slug>": { "note": n, "nbAvis": n, "releveLe": "...", "cites": [] } }` ; `cites` reste vide jusqu'à la tâche 8.

- [ ] **Step 1: Test** : `noteAffichable` renvoie undefined pour 4,79 et `{note: 4.8,...}` pour 4,8 ; `prixAJour("2026-12-01", new Date("2026-12-23"))` false, `("2026-12-10", …)` true ; chaque slug de `LOGEMENTS` a un prix ; `avisCites` ne renvoie que des avis à 5 et prénom sans nom (un seul mot).
- [ ] **Step 2:** FAIL, **Step 3:** implémenter + relever prix et notes sur les 4 annonces publiques, **Step 4:** PASS, **Step 5:** commit `feat(sejourner): prix « à partir de » et note filtrée`.

### Task 3: JSON-LD d'un logement

**Files:**
- Create: `lib/schema-logement.ts`
- Test: `tests/schema-logement.test.mjs`

**Interfaces:**
- Consumes: `Logement`, `prixDepuis`, `noteAffichable`, `avisCites`.
- Produces: `jsonLdLogement(l: Logement, lang: "fr" | "en"): object[]` → `[VacationRental, BreadcrumbList, FAQPage]` ; `jsonLdSejourner(lang): object[]` → `[ItemList des 4 logements, BreadcrumbList]`.

- [ ] **Step 1: Test** : `@type` `VacationRental` avec `name`, `description`, `url` canonique (`https://nomadair.co/sejourner/<slug>` ou `/en/stay/<slug>`), `image` (≥ 3 URL absolues), `address` (`addressLocality`, `addressCountry`, sans `streetAddress`), `geo`, `containsPlace` `Accommodation` avec `occupancy.value` = voyageurs, `numberOfBedrooms`, `amenityFeature` non vide, `offers.priceSpecification.minPrice` = prix et `priceCurrency`, `url` de l'offre = `airbnbUrl`, `brand` NomadAir avec `telephone: "+33756914143"` ; `aggregateRating` absent quand note < 4,8 et présent sinon ; `review` = avis cités ; FAQPage = questions dans la langue demandée ; ItemList de 4 éléments.
- [ ] **Step 2:** FAIL, **Step 3:** implémenter, **Step 4:** PASS, **Step 5:** commit.

### Task 4: Pages françaises

**Files:**
- Create: `components/sejour/PageLogement.tsx`, `components/sejour/AccueilSejour.tsx`, `components/sejour/textes.ts` (libellés FR/EN de l'interface)
- Create: `app/sejourner/page.tsx`, `app/sejourner/[logement]/page.tsx`
- Modify: `components/Navbar.tsx` (lien « Séjourner »), `components/Footer.tsx` (liens vers les 4 logements)

**Interfaces:**
- Consumes: tâches 1 à 3.
- Produces: `<PageLogement l={Logement} lang="fr"|"en" />`, `<AccueilSejour lang />`.

- [ ] **Step 1:** Ajouter au test de fumée (`tests/fumee.test.mjs`) : `out/sejourner.html` et `out/sejourner/<slug>.html` existent pour les 4 ; chaque page logement contient `"@type":"VacationRental"`, un lien `href` vers son `airbnbUrl`, le texte « à partir de », `<link rel="alternate" hreflang="en"`, un seul `<h1>`.
- [ ] **Step 2:** `npm run build && npm test` → FAIL.
- [ ] **Step 3:** Pages : `generateStaticParams` sur `LOGEMENTS`, `generateMetadata` (titre absolu, description, canonical, `alternates.languages` `{ fr, en, "x-default": fr }`, Open Graph avec la photo 01). Ordre de la page logement : H1 + angle, photos, bouton « Voir les disponibilités sur Airbnb », prix avec date du relevé, capacité, équipements, le quartier (intro), restaurants, balades, avis (section masquée si vide), FAQ, lien vers les autres logements. Même charte que `PageLocale.tsx`.
- [ ] **Step 4:** PASS, vérifier à l'œil dans l'aperçu mobile (375 px) et bureau. **Step 5:** commit.

### Task 5: Pages anglaises

**Files:**
- Create: `app/en/stay/page.tsx`, `app/en/stay/[logement]/page.tsx`

- [ ] **Step 1:** Fumée : `out/en/stay/<slug>.html` pour les 4, contenu anglais (« from », « night »), `hreflang="fr"`, wrapper `<main lang="en">` (la racine reste `lang="fr"` : un seul layout racine).
- [ ] **Step 2:** FAIL, **Step 3:** pages = mêmes composants avec `lang="en"`, **Step 4:** PASS, **Step 5:** commit.

### Task 6: Plan du site, robots, llms.txt, fiche entreprise

**Files:**
- Modify: `app/sitemap.ts`, `public/robots.txt`, `public/llms.txt`, `lib/donnees-accueil.ts`, `app/tarifs/page.tsx`

- [ ] **Step 1:** Fumée : `sitemap.xml` contient les 10 nouvelles URL avec `xhtml:link hreflang` ; `robots.txt` n'a qu'un bloc `User-agent: *` qui contient `Allow: /`, `Disallow: /ig/`, `Disallow: /livret/` et `Sitemap:` ; `llms.txt` contient une section `## Séjourner chez NomadAir` avec les 4 URL ; le LocalBusiness de l'accueil a `address` (siège : 5 Chemin de la Baulue, 14760 Bretteville-sur-Odon, FR, repris des mentions légales) ; `/tarifs` a un BreadcrumbList.
- [ ] **Step 2:** FAIL, **Step 3:** implémenter (`alternates.languages` dans les entrées du sitemap ; llms.txt : par logement une ligne ville, capacité, angle, prix « à partir de », URL FR et EN), **Step 4:** PASS, **Step 5:** commit.

### Task 7: Garde-fous de publication

**Files:**
- Modify: `tests/fumee.test.mjs`
- Create: `AVANT-DE-PUBLIER.md` (racine du dépôt)

- [ ] **Step 1:** Fumée : les 4 `out/livret/<bien>/index.html` existent et portent `noindex` ; aucun fichier `out/**/*.mp4` sous `livret/` ; aucun HTML hors `livret/` ne contient un mot de passe wifi des livrets.
- [ ] **Step 2:** `AVANT-DE-PUBLIER.md` : « Toute branche partie avant le 19/12/2026 (ex. `page-ville-pub`) doit être rebasée sur origin/main avant publication, sinon elle efface `public/livret/` et l'espace Séjourner. `npm run build && npm test` doit passer. »
- [ ] **Step 3:** PASS, commit.

### Task 8: Avis validés par Kenny, puis mise en ligne

- [ ] **Step 1:** Relever sur chaque annonce Airbnb publique les avis 5 étoiles des 6 derniers mois, en proposer 3 par logement (prénom, mois, texte traduit FR/EN) à Kenny. Attendre son oui.
- [ ] **Step 2:** Remplir `cites` dans `lib/avis.json`, `npm run build && npm test`.
- [ ] **Step 3:** Push `HEAD:main`, attendre le workflow « Publier le site », vérifier les 10 URL en 200, le JSON-LD avec le validateur schema.org, et que `/livret/*` répond toujours.
- [ ] **Step 4:** Demander l'indexation des 10 URL dans la Search Console (Kenny connecté) ; noter la date dans le cadrage.

### Task 9: Suivis automatiques

- [ ] **Step 1:** Tâche planifiée hebdomadaire (lundi 7 h) : relever le prix le plus bas des 60 prochaines nuits sur les 4 annonces publiques, mettre à jour `lib/prix.json`, build + test, push. En cas d'échec, ne rien publier et le noter dans `08_Strategie/seo/releves-ia/`.
- [ ] **Step 2:** Tâche planifiée mensuelle (le 1er) : reposer les 8 questions de la tâche 0, écrire `releve-<n>.md`, comparer au relevé 0, et relever dans GA4 les visites venues de chatgpt.com, perplexity.ai, gemini.google.com, claude.ai.
- [ ] **Step 3:** Ajouter les deux tâches à la ligne du chantier dans `point_automatisations.py` si ce script liste les tâches à la main.
