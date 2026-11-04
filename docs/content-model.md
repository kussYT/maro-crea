# Modèle de contenu — Maro Créa

Version du 25 octobre 2026. Les noms techniques sont ceux proposés pour Payload. Les champs, les obligations de publication et les droits ci-dessous sont des propositions VersaTech issues du dossier de conception. L'accord général de Romane ne valide pas chaque champ.

Les routes qui lisent ces contenus sont dans `docs/architecture.md`. L'ordre de construction est dans `docs/implementation-plan.md`.

## 1. Règles communes

- Un document éditorial naît en brouillon (`_status` Payload). Le public ne lit que les documents publiés.
- Publier exige aussi `publicationAuthorized`, confirmation interne des droits. Ce booléen n'est jamais affiché sur le site.
- L'aperçu d'un brouillon exige une session `editor` ou `admin`.
- Les textes sont des champs simples ou, pour les pages longues, un éditeur limité aux paragraphes, listes et liens. Pas de colonnes, de couleurs, de styles ou de blocs libres.
- Une section dont la donnée publiée est vide n'est pas rendue. Aucune valeur de démonstration ne comble un trou.
- Une référence vers un document dépublié ou supprimé est omise à l'affichage. Elle ne produit pas de lien cassé.
- Un changement de slug publié enregistre une redirection permanente depuis l'ancien chemin.
- Les limites ci-dessous sont indiquées dans l'administration. Sauf mention, les textes sont des chaînes Unicode sans HTML.

Rôles :

| Rôle | Personne | Droits |
| --- | --- | --- |
| `admin` | Compte technique VersaTech | Contenus, comptes, réglages internes, secrets fonctionnels (destination du formulaire). |
| `editor` | Compte nominatif de Romane | Contenus prévus, publication, réordonnancement. Pas les comptes, pas la destination technique du formulaire, pas les redirections éditées à la main. |
| anonyme | Visiteur | Lecture des documents publiés et des médias dont la diffusion est `public`. |

Il n'existe pas d'inscription publique. `access.create` sur `users` est réservé à `admin`. La récupération de mot de passe utilise l'adaptateur e-mail ; elle devient réelle lorsque le transport de production existe.

Contrôles appliqués dans les fonctions d'accès et les hooks, donc sur l'API comme dans l'interface.

## 2. Projets — `projects`

Brouillons activés. Un parcours principal obligatoire. Une catégorie principale obligatoire, dont les audiences incluent celle du projet.

| Champ | Type | Requis pour publier | Validation | Relations |
| --- | --- | --- | --- | --- |
| `title` | texte | oui | 1 à 120 caractères | — |
| `slug` | texte, unique | oui | généré depuis le titre, puis éditable ; `a-z`, `0-9`, tirets ; 1 à 80 | — |
| `_status` | brouillon / publié | publié | brouillon par défaut ; fourni par Payload | — |
| `publicationAuthorized` | booléen | oui | défaut faux ; refus de publication sinon | — |
| `audience` | select | oui | `particuliers` ou `professionnels` | — |
| `category` | relation | oui | la catégorie est visible et accepte cette audience | `categories` |
| `formats` | select multiple | non | valeurs : `photo`, `video`, `drone`, `contenu` | — |
| `summary` | texte | oui | 1 à 280 caractères | — |
| `clientLabel` | texte | non | 0 à 120 ; affiché seulement s'il est rempli et autorisé | — |
| `location` | texte | non | 0 à 120 | — |
| `year` | nombre | non | entier de 1990 à l'année courante + 1 | — |
| `cover` | upload | oui | image dont les droits sont confirmés | `media` |
| `gallery` | tableau ordonné | au moins 1 image | max technique 40 ; avertissement au-delà de 12 ; cible éditoriale 5 à 12 | `media`, légende 0 à 180 |
| `services` | relation multiple | non | prestations existantes | `services` |
| `videoUrl` | texte | non | URL https vide ou valide ; non rendue tant qu'un fournisseur n'est pas allowlisté | — |
| `videoPoster` | upload | non | requis seulement si `videoUrl` est rendue un jour | `media` |
| `featured` | booléen | non | défaut faux | — |
| `sortOrder` | nombre entier | non | défaut 0 ; tri croissant ; égalité départagée par date de publication | — |
| `seoTitle` | texte | non | 0 à 70 ; repli sur `title` | — |
| `seoDescription` | texte | non | 0 à 160 ; repli sur `summary` | — |

Affichage public : uniquement les champs remplis, dans l'ordre du tableau de galerie choisi par Romane. Pas de client, de lieu ou d'année inventés.

Après publication, un changement de `slug` écrit dans `redirects` le chemin `/realisations/{ancien}` vers `/realisations/{nouveau}`, code 308. L'historique reste si le slug change plusieurs fois : chaque ancien chemin pointe vers le slug courant.

Dépublication : le document redevient brouillon. Il quitte l'accueil, les filtres, le sitemap, le projet suivant et les suggestions. Son URL publique répond en état absent. Le slug reste réservé par le document.

Suppression : les liens internes vers ce projet sont omis. Les chemins publiés qu'il a portés répondent en état absent (les redirections vers ce document sont retirées). Les médias ne sont pas supprimés avec le projet ; leur diffusion repasse à `private` s'ils ne sont plus référencés par un document publié.

Réordonnancement : `sortOrder` dans la liste, et l'ordre du tableau `gallery`. L'éditeur peut les modifier.

## 3. Catégories — `categories`

Pas de page par catégorie. Les libellés servent de filtres secondaires. La liste du PDF (couple, famille, mariage, événement, entreprise, marque, musique) n'est pas préchargée : elle sera ajustée aux premières séries réelles.

| Champ | Type | Requis pour publier | Validation | Relations |
| --- | --- | --- | --- | --- |
| `name` | texte | oui | 1 à 40 | — |
| `slug` | texte, unique | oui | même règle que les projets | — |
| `audiences` | select multiple | oui | au moins une valeur parmi `particuliers`, `professionnels` | — |
| `sortOrder` | entier | non | tri croissant des filtres | — |
| `visible` | booléen | oui pour apparaître comme filtre | défaut faux | — |
| `_status` | brouillon / publié | publié | — | — |
| `publicationAuthorized` | booléen | oui | — | — |

Un filtre n'apparaît que si la catégorie est publiée, visible, et liée à au moins un projet publié dans l'audience sélectionnée.

Suppression refusée tant qu'un projet pointe vers la catégorie. Il faut réaffecter ces projets avant.

Changer le slug d'une catégorie ne crée pas de redirection : les catégories n'ont pas d'URL propre. Les filtres utilisent le slug courant.

## 4. Prestations — `services`

Quatre fiches de lancement, identifiants stables, non supprimables par `editor` :

| Identifiant | Nom de travail | Audience | Emplacement dans le code |
| --- | --- | --- | --- |
| `photo-moment` | Photo Moment | `particuliers` | `/particuliers` |
| `gestion-mensuelle` | Gestion mensuelle | `professionnels` | `/professionnels#gestion-mensuelle` |
| `one-shot` | One Shot photo/vidéo | `professionnels` | `/professionnels#one-shot` |
| `branding-strategy` | Branding & Strategy | `professionnels` | `/professionnels#branding-strategy` |

Ces noms sont ceux du dossier de conception. Les textes publics restent vides jusqu'à relecture. Le mode tarifaire par défaut est `masque`. Le mode `sur-devis` est une proposition, pas une décision de Romane.

| Champ | Type | Requis pour publier | Validation | Relations |
| --- | --- | --- | --- | --- |
| `name` | texte | oui | 1 à 80 | — |
| `key` | texte, unique, immuable | oui | l'un des quatre identifiants pour les fiches de lancement ; un nouvel identifiant `a-z` et tirets pour une fiche ajoutée | — |
| `audience` | select | oui | `particuliers` ou `professionnels` | — |
| `promise` | texte | oui | 1 à 180 | — |
| `shortDescription` | texte | oui | 1 à 400 | — |
| `benefits` | tableau de textes | non | chaque item 1 à 160, max 8 | — |
| `included` | tableau de textes | non | chaque item 1 à 160, max 12 | — |
| `options` | tableau de textes | non | chaque item 1 à 160, max 8 | — |
| `image` | upload | non | droits confirmés si présente | `media` |
| `pricingMode` | select | oui | `masque`, `sur-devis`, `fixe`, `a-partir-de` | — |
| `pricingValue` | texte | si mode `fixe` ou `a-partir-de` | 1 à 40 ; vide et non affiché sinon | — |
| `terms` | texte | non | 0 à 600 ; conditions confirmées seulement | — |
| `sortOrder` | entier | non | — | — |
| `visible` | booléen | oui pour les listes publiques | défaut faux | — |
| `_status` | brouillon / publié | publié | — | — |
| `publicationAuthorized` | booléen | oui | — | — |
| `seoTitle`, `seoDescription` | textes | non | 70 et 160 | — |

Une prestation masquée ou dépubliée disparaît des pages, du sélecteur de contact et des liens d'offre. Les quatre ancres du code restent ; le bloc correspondant est omis si la fiche n'est pas publiée et visible.

Ajouter une cinquième fiche du même type est permis. Elle entre dans le sélecteur de contact et dans une liste simple sur la page de son audience. Elle ne crée ni route ni modèle graphique.

`editor` peut modifier les textes et la visibilité. `editor` ne peut pas supprimer une fiche dont `key` est l'un des quatre identifiants. `admin` peut masquer, pas réutiliser un `key` déjà publié dans une URL de contact.

Le bouton de contact de chaque fiche pointe vers `/contact?profil={audience}&offre={key}`.

Prix, volumes, délais et options internes encore « à voir » ne sont pas saisis dans les champs publics.

## 5. Témoignages — `testimonials`

| Champ | Type | Requis pour publier | Validation | Relations |
| --- | --- | --- | --- | --- |
| `displayName` | texte | oui | 1 à 80 ; nom autorisé à l'affichage | — |
| `company` | texte | non | 0 à 80 | — |
| `audience` | select | oui | `particuliers`, `professionnels` ou `toutes` | — |
| `quote` | texte long | oui | 1 à 600 ; texte exact approuvé | — |
| `sourceLabel` | texte | non | 0 à 80 | — |
| `sourceUrl` | texte | non | URL https vide ou valide | — |
| `rating` | nombre | non | entier 1 à 5, seulement si la source contient cette note | — |
| `publicationAuthorized` | booléen | oui | autorisation de publication | — |
| `project` | relation | non | projet publié, sinon le lien est omis | `projects` |
| `featured` | booléen | non | — | — |
| `sortOrder` | entier | non | — | — |
| `_status` | brouillon / publié | publié | — | — |

Aucune moyenne et aucun nombre d'avis présentés comme note globale Google. La note d'un témoignage n'apparaît que si `rating` est rempli.

## 6. Références — `references`

| Champ | Type | Requis pour publier | Validation | Relations |
| --- | --- | --- | --- | --- |
| `name` | texte | oui | 1 à 80 | — |
| `logo` | upload | oui | droits confirmés | `media` |
| `alt` | texte | oui | 1 à 120 ; décrit le logo | — |
| `link` | texte | non | URL https vide ou valide | — |
| `publicationAuthorized` | booléen | oui | — | — |
| `sortOrder` | entier | non | — | — |
| `_status` | brouillon / publié | publié | — | — |

Pas de marque fictive ni de chiffre de clients. La section n'est rendue que s'il existe au moins une référence publiée.

## 7. Médias — `media`

Upload. Pas de brouillon Payload séparé : le statut de diffusion et la confirmation des droits portent la règle. Création et modification : `editor` et `admin`. Lecture publique : `distribution = public` uniquement.

| Champ | Type | Requis pour qu'un contenu publié puisse l'utiliser | Validation |
| --- | --- | --- | --- |
| fichier | upload | oui | jpeg, png ou webp ; 25 Mo en local, plafond réel à confirmer avec l'hôte |
| `alt` | texte | oui si `decorative` est faux | 1 à 180, ou chaîne vide si décoratif |
| `decorative` | booléen | non | défaut faux ; un décoratif a un `alt` vide et n'est pas une image informative |
| `caption` | texte | non | 0 à 180 |
| `credit` | texte | non | 0 à 120 |
| `focalPoint` | point Payload | non | actif dès que les variantes existent |
| `distribution` | select | doit valoir `public` | `private` par défaut ; modifié par les hooks de publication, éditable par `admin` |
| `rightsConfirmed` | booléen | oui | défaut faux |
| largeur, hauteur, taille, type | automatiques | — | renseignés par Payload |

Variantes : 480, 960 et 1600 px de large, ratio conservé. L'original est conservé hors de `public/` et n'est pas proposé au téléchargement public.

Hook de publication d'un projet, d'une prestation, d'une référence ou d'un global : chaque média référencé doit avoir `rightsConfirmed`. Sinon la publication est refusée avec le nom du fichier. Après succès, `distribution` passe à `public`.

Hook inverse à la dépublication ou à la suppression du document parent : `distribution` revient à `private` si plus aucun document publié ne référence le média.

`beforeDelete` : refus si une relation existe, avec la liste des documents. Pas de suppression silencieuse.

Les images de contenu publiées exigent un `alt` pertinent. Les images décoratives sont marquées comme telles.

## 8. Pages fixes et réglages

La structure des pages reste dans le code. Les globals ne contiennent que des textes et des médias.

Brouillons activés sur chaque global éditorial. Publication avec `publicationAuthorized`, sauf `internal-settings` qui n'est pas publié sur le site.

### `home`

| Champ | Type | Requis pour afficher le texte | Validation |
| --- | --- | --- | --- |
| `promise` | texte | oui pour la promesse | 0 à 140 |
| `intro` | texte | oui pour le bloc | 0 à 500 |
| `heroImage` | upload | oui pour l'image | droits confirmés ; sinon emplacement vide, pas de photo de remplacement |
| `particuliersTitle`, `particuliersText` | textes | le lien existe même si le texte est vide | 0 à 60 et 0 à 240 |
| `professionnelsTitle`, `professionnelsText` | textes | idem | 0 à 60 et 0 à 240 |
| `aboutTeaser` | texte | oui pour le bloc | 0 à 300 |
| `contactInvitation` | texte | oui pour le paragraphe | 0 à 200 |
| `seoTitle`, `seoDescription` | textes | non | 70 et 160 |

Les deux liens vers `/particuliers` et `/professionnels` sont dans le code.

### `particuliers-page`

Introduction (0 à 500), types de séances (tableau, max 8, chaque item : titre 1 à 60, texte 0 à 240, lien optionnel vers un slug de catégorie), déroulement (tableau, max 6, titre 1 à 60, texte 0 à 400), options (0 à 500). Métadonnées SEO comme l'accueil.

Les types de séances ne créent pas de routes.

### `professionnels-page`

Introduction (0 à 500), méthode (tableau, max 6, même forme que le déroulement), métadonnées SEO. Les trois offres viennent de `services`, pas d'un doublon saisi ici.

### `about`

`portrait` (média, droits confirmés), `presentation` (0 à 800), `story` (0 à 1200), `approach` (0 à 800), `activities` (0 à 500). Un champ vide masque son bloc. Aucune biographie, certification ou zone inventée.

### `coordinates`

| Champ | Type | Validation |
| --- | --- | --- |
| `publicEmail` | texte | e-mail valide ou vide ; vide : le lien e-mail public est omis |
| `publicPhone` | texte | 0 à 30 |
| `area` | texte | 0 à 160 ; zone confirmée seulement |
| `googleUrl` | texte | URL https ou vide |
| `socials` | tableau | max 6 ; `platform` parmi `instagram`, `facebook`, `linkedin`, `youtube`, `tiktok`, `autre` ; `url` https obligatoire pour afficher la ligne |

Cette adresse publique peut différer de la destination technique du formulaire.

### `legal`

`mentions` et `privacy` : éditeur limité, 0 à 20 000 caractères. Page rendue sans texte juridique fictif tant que le champ est vide. La mise en ligne publique attend les informations réelles d'éditeur et d'hébergement.

### `site-settings`

Titre de site (1 à 40), description de repli (0 à 160), image de partage par défaut (média optionnel). Le drapeau d'indexation n'est pas ici : il reste la variable `SITE_INDEXABLE`, pour qu'une préproduction ne soit pas indexée par une case cochée dans l'administration.

### `internal-settings`

`formRecipient` : e-mail. Lecture et écriture : `admin` seulement. Vide tant que l'adresse n'est pas confirmée. Le formulaire échoue proprement si le champ est vide.

## 9. Comptes — `users`

Collection authentifiée Payload.

| Champ | Type | Validation |
| --- | --- | --- |
| `email` | e-mail, identifiant | unique, format e-mail |
| mot de passe | auth Payload | politique par défaut de l'outil au moment du lot 1, documentée dans l'admin |
| `name` | texte | 1 à 80 |
| `role` | select | `admin` ou `editor` ; seul `admin` peut écrire ce champ |

Pas de rôle public. Pas de vérification d'inscription ouverte. Deux comptes prévus : un `admin` VersaTech, un `editor` pour Romane. Création du second par le premier.

## 10. Redirections — `redirects`

Écrites par le hook de changement de slug. `editor` peut les lire. `admin` peut les corriger. Le public ne les liste pas ; le serveur les consulte pour répondre.

| Champ | Type | Validation |
| --- | --- | --- |
| `fromPath` | texte, unique | commence par `/realisations/`, pas de domaine, pas de query |
| `toPath` | texte | chemin interne du même site |
| `statusCode` | nombre | 308 par défaut |
| `reason` | select | `slug-change` |

Une boucle (from égal à to, ou chaîne qui revient au départ) est refusée par le hook.

## 11. Contact (transport, pas un contenu)

Le message n'est pas un document. Contrat des champs :

| Champ | Obligation | Validation |
| --- | --- | --- |
| `profil` | oui | `particulier` ou `professionnel` |
| `name` | oui | 1 à 120 |
| `email` | oui | format e-mail, 5 à 180 |
| `phone` | non | 0 à 30 |
| `company` | non ; affiché si le profil est professionnel | 0 à 120 |
| `offre` | non | identifiant d'une prestation publiée et visible, ou vide (« À préciser ») |
| `projet` | non | slug publié, sinon ignoré |
| `desiredDate` | non | 0 à 40 ; information, pas une réservation |
| `place` | non | 0 à 160 |
| `message` | oui | 1 à 4000 |
| champ pot de miel | doit rester vide | nom technique `companyWebsite` ; rempli : rejet silencieux côté succès générique anti-robot, sans envoi |

Le serveur reconstruit l'offre et le projet depuis les identifiants autorisés. Il n'accepte pas un libellé libre à la place de l'offre.

## 12. Matrice des permissions

| Opération | anonyme | editor | admin |
| --- | --- | --- | --- |
| Lire un document publié et un média `public` | oui | oui | oui |
| Lire un brouillon, une version, un média `private` | non | oui | oui |
| Créer et modifier projets, catégories, prestations, témoignages, références, médias, globals éditoriaux | non | oui | oui |
| Publier et dépublier, si `publicationAuthorized` | non | oui | oui |
| Réordonner `sortOrder` et galeries | non | oui | oui |
| Supprimer un contenu non protégé | non | oui | oui |
| Supprimer un média référencé | non | non, tant que les références existent | non, même règle |
| Supprimer une prestation à identifiant stable | non | non | non ; masquage seulement |
| Écrire `redirects` à la main | non | non | oui |
| Lire ou modifier `users` et `internal-settings` | non | non | oui |
| Envoyer le formulaire | oui, avec les contrôles serveur | oui | oui |
| Lire les demandes envoyées | non | non | non ; elles ne sont pas stockées |

## 13. Parcours d'administration attendu

1. Romane se connecte à `/admin`.
2. Elle crée un projet. Il reste brouillon.
3. Elle ajoute une couverture et une galerie, confirme les droits de chaque média, réordonne la galerie, renseigne le résumé, l'audience et la catégorie.
4. Elle ouvre l'aperçu authentifié. Un visiteur sans session ne voit pas cette URL comme contenu publié.
5. Elle coche `publicationAuthorized` et publie. Le projet entre dans les filtres, le sitemap et, s'il est mis en avant, l'accueil.
6. Elle dépublie. La page publique redevient un état absent. Les médias qui ne servent plus ailleurs redeviennent privés.
7. Si elle renomme le slug pendant que le projet est publié, l'ancienne URL redirige vers la nouvelle.

Les pages fixes suivent le même cycle brouillon, aperçu, publication. La navigation du site ne change pas depuis l'administration.
