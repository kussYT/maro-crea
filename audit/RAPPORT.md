# Maro Créa — audit final avant livraison

Date : 3 novembre 2026. Aucun code, aucune donnée Payload réelle, aucune configuration du VPS et aucun e-mail n’ont été modifiés ou envoyés.

La préproduction observée est `https://maro-preview.versatech-dev.fr`, application `maro-crea-preview` (Next.js 16.3.3, Payload 3.92.0). Les pages et Lighthouse ont été mesurés sur le port applicatif, via un tunnel, parce que l’URL publique répond 401 sans le mot de passe Caddy. Ce n’est donc pas une mesure du chemin HTTPS public. Le `noindex` n’a pas été retiré.

Preuves : `audit/captures/` (pages entières en 1440 et 390 px) et `audit/measures/` (relevé de mise en page, Lighthouse mobile et desktop).

## Résumé exécutif

Le socle est en place et la préproduction est stable : les six pages répondent, il n’y a pas de débordement horizontal, le site reste non indexable, l’URL publique reste derrière le mot de passe, et les comptes, médias et projets réels n’ont pas bougé (1 compte, 0 média, 0 projet, destination du formulaire renseignée).

Ce que Romane verrait aujourd’hui n’est pas encore son site : les photographies, les textes de démonstration et l’avis affiché sont des contenus provisoires. Aucune réalisation publiée n’existe, donc la page détail, le tri et les vignettes cliquables ne peuvent pas être montrés. L’envoi réel du formulaire n’a pas été rejoué.

Rien de critique n’a été trouvé. Les corrections à prioriser avant une mise en ligne publique sont les contenus de Romane, puis le contraste des petits textes sauge, le favicon, et le poids des images sur mobile.

## Ce qui a été confirmé

- Pages 200 : `/`, `/particuliers`, `/professionnels`, `/realisations`, `/a-propos`, `/contact`, `/mentions-legales`, `/confidentialite`.
- `/realisations/seance-inexistante` répond 404, avec le titre visible « Page introuvable ».
- Aucune page capturée ne dépasse la largeur de la fenêtre (1440 et 390).
- Chaque page a un seul `h1`. Les autres pages que l’accueil ont un titre du type « Particuliers · Maro Créa ».
- Le logo servi est le fichier orange. Le lien du logo a pour nom accessible « Maro Créa, accueil ».
- Menu mobile : le bouton passe à « Fermer », `aria-expanded="true"`, et les six liens plus le CTA sont présents. Capture `accueil-390-menu.png`.
- Filtres Réalisations : « Tout voir » affiche 8 images, « Particuliers » en affiche 5. Captures `realisations-*.png` et `realisations-particuliers-*.png`.
- Contact : `/contact?profil=particulier&seance=mariage` sélectionne Particulier et Mariage. Un envoi vide affiche les quatre messages de champs requis et ne part pas. Le pot de miel est hors du parcours clavier.
- `robots.txt` contient `Disallow: /`. Le HTML contient `noindex, nofollow`.
- Sans identifiant, l’URL publique et `/admin` répondent 401. Sur l’application seule, `/api/users` et `/api/globals/internal-settings` répondent 403, `/api/graphql` 404, `/api/media` 200 avec `totalDocs: 0`.
- Service `maro-crea-preview` actif. Caddy et VersaTech OS actifs. Sauvegarde du 3 novembre toujours présente, lisible seulement par root : `/var/backups/maro-crea/20261103-110726`.
- Test Payload sur une base temporaire, pas sur la préproduction : l’éditeur ne liste pas les comptes, ne peut pas se promouvoir, ne lit pas les réglages internes ; il téléverse une image qui reste privée ; un brouillon est invisible au public ; une publication avec couverture et confirmation des droits devient lisible. L’administrateur lit les réglages internes.

## Ce qui n’a pas été testé

- Le parcours clavier réel, touche par touche, sur toutes les pages. Seul l’ordre des éléments focusables du formulaire Contact a été relevé.
- L’interface d’administration dans le navigateur. Les droits ont été exercés par l’API locale, sur une base jetable.
- Une page détail avec un vrai projet. Il n’y en a aucun en préproduction, et les vignettes de démonstration ne sont pas des liens.
- L’état vide « Les réalisations publiées apparaîtront ici… ». Il n’apparaît que si le mode démonstration est éteint et qu’aucun projet n’est publié. La préproduction a le mode démonstration actif.
- Le tri « Les plus récents / Les plus anciens ». Le contrôle n’est pas affiché tant qu’aucun projet n’est publié. Les captures avec et sans `?tri=anciens` sont identiques (même empreinte).
- INP réel. Aucune donnée de terrain. Le laboratoire donne un temps de blocage de 20 ms sur mobile et 0 ms sur desktop, ce qui n’est pas un INP.
- Lighthouse à travers `https://maro-preview.versatech-dev.fr` : l’URL publique exige le mot de passe.
- L’acceptation Resend et l’arrivée dans une boîte. Aucun message n’a été envoyé. Un envoi vide a seulement vérifié les erreurs de validation.
- Les journaux n’ont pas été relus dans cet audit au-delà de l’état du service. Le contrôle du 3 novembre, au déploiement, n’avait pas montré d’erreur après le démarrage.

## Ce qui dépend de Romane

- Toutes les photographies actuellement visibles sont des visuels de démonstration, réutilisés d’une page à l’autre (`public/demo/`, héros générés). Ce ne sont pas ses réalisations.
- Les textes d’À propos, les accroches et l’avis « Les retours autorisés s’afficheront ici. » sont provisoires. Le premier avis est étiqueté « Exemple » et précise qu’il n’est pas un avis client. Le second, « Le visiteur choisit l’avis à lire. », est aussi attribué à « Exemple », avec une phrase moins explicite.
- Aucune réalisation n’est publiée : pas de page détail, pas de tri, pas de vignette cliquable.
- Contact n’affiche ni e-mail, ni téléphone, ni réseau : ces coordonnées ne sont publiées que si elles existent dans l’administration.
- La destination technique du formulaire est renseignée. L’envoi réel reste à valider avec une adresse de test, pas avec la boîte de Romane, tant que ce n’est pas demandé.

## Points conformes

- Identité visuelle tenue : ivoire, vert profond, serif pour les titres, logo orange, pages intérieures alignées sur la même barre et le même pied.
- Transitions de sections lisibles, sans chevauchement ni débordement sur les captures.
- Un `h1` par page. Lien d’évitement « Aller au contenu ».
- Filtres Particuliers / Professionnels / Tout voir opérants sur la démonstration.
- Formulaire : profils, présélection Mariage, erreurs de champs, bouton d’envoi, lien vers la confidentialité. Échec de validation sans message de succès.
- Brouillon invisible, publication conditionnée à une couverture et à la confirmation des droits, média privé invisible sans session, séparation compte technique / éditeur.
- `noindex` conservé. Porte Caddy conservée. Base réelle inchangée pendant cet audit.
- CLS mesuré à 0. Réponse du document : 60 ms en mobile, 50 ms en desktop, dans les conditions du tunnel.

## Anomalies

### 1. Les réalisations montrées ne sont pas navigables

- Gravité : majeure pour une démonstration du portfolio, attendue tant que Romane n’a pas publié de projet.
- Page : `/realisations`.
- Constat : les huit images sont des blocs, pas des liens. Le tri n’est pas affiché. `?tri=anciens` produit la même capture, empreinte identique. Une adresse inventée aboutit au 404.
- Reproduction : ouvrir `/realisations`, puis `/realisations?tri=anciens`, puis `/realisations/seance-inexistante`.
- Preuve : `audit/captures/realisations-1440.png`, `realisations-anciens-1440.png` (même SHA-256), `realisation-absente-1440.png`.
- Correction recommandée : publier au moins un projet dans l’admin, avec couverture et droits confirmés. Ne pas transformer les images de démonstration en fausses pages.
- Impact : un visiteur ne peut pas ouvrir une histoire. Le bouton « Discuter de votre projet » reste le seul débouché.

### 2. Titre d’un projet absent encore nommé « Réalisation »

- Gravité : mineure.
- Page : `/realisations/seance-inexistante`.
- Constat : le `h1` dit « Page introuvable », mais le `<title>` est « Réalisation · Maro Créa ».
- Reproduction : ouvrir cette URL et lire l’onglet.
- Preuve : `audit/measures/layout.json`, entrée `realisation-absente`.
- Correction recommandée : utiliser le titre de la page 404 quand le projet n’existe pas.
- Impact : l’onglet et un partage éventuel annoncent une réalisation qui n’existe pas.

### 3. Contraste des petits textes sauge

- Gravité : mineure.
- Pages : Accueil, filtres et kickers.
- Constat : Lighthouse mesure 4,37:1 pour `#6a736b` sur `#f4f2e9`, en 13 à 16 px. Le seuil AA pour ce corps est 4,5:1.
- Reproduction : Lighthouse mobile sur l’accueil, audit `color-contrast`.
- Preuve : `audit/measures/lh-home-mobile.json`.
- Correction recommandée : assombrir légèrement cette teinte.
- Impact : les libellés secondaires sont un peu faibles, surtout en plein soleil. Le score d’accessibilité reste 96.

### 4. Favicon absent

- Gravité : mineure.
- Page : tout le site.
- Constat : `/favicon.ico` répond 404. Lighthouse le compte comme erreur de console, ce qui baisse les bonnes pratiques à 96.
- Reproduction : ouvrir `/favicon.ico`.
- Preuve : réponse HTTP 404 ; audit `errors-in-console` dans `lh-home-mobile.json`.
- Correction recommandée : ajouter une icône.
- Impact : onglet générique, et une erreur visible dans les outils du navigateur.

### 5. Le titre de l’accueil n’inclut pas la marque

- Gravité : mineure.
- Page : `/`.
- Constat : le `<title>` est « Accueil ». Les autres pages utilisent « Nom de la page · Maro Créa ».
- Reproduction : voir la source de `/`.
- Preuve : balise relevée le 3 novembre ; `layout.json`.
- Correction recommandée : laisser le modèle de titre s’appliquer, ou saisir le titre SEO voulu dans l’admin.
- Impact : l’onglet et le référencement futur n’annoncent pas Maro Créa dès l’accueil. Sans effet aujourd’hui, le site étant en `noindex`.

### 6. Le menu mobile ne couvre pas les boutons du héros

- Gravité : amélioration.
- Page : Accueil, largeur 390.
- Constat : le panneau s’ouvre sous la barre et laisse voir, juste en dessous, les deux boutons du héros, dont un second « Parler de votre projet ».
- Reproduction : en 390 px, activer Menu.
- Preuve : `audit/captures/accueil-390-menu.png`.
- Correction recommandée : faire descendre le panneau assez pour couvrir ces boutons, ou assombrir le reste de la page.
- Impact : deux appels à l’action se superposent visuellement. Les liens du menu, eux, fonctionnent.

### 7. Images lourdes pour le mobile

- Gravité : amélioration.
- Page : Accueil, surtout.
- Constat : en laboratoire mobile, performance 81, LCP 4,7 s, CLS 0, blocage 20 ms. En desktop, performance 99, LCP 1,0 s. Lighthouse estime 285 Kio récupérables sur les images. Les fichiers les plus lourds du dépôt sont `public/a-propos/hero.jpg` (357 Ko), `public/realisations/appareil.png` (297 Ko), `public/contact/hero.jpg` (240 Ko), `public/brand/logo.png` (102 Ko, aussi préchargé).
- Reproduction : rapports `audit/measures/lh-home-mobile.json` et `lh-home-desktop.json`.
- Correction recommandée : servir le logo plus petit, et des variantes plus légères des héros.
- Impact : sur un téléphone lent, le premier écran met plusieurs secondes à se stabiliser. Sur un ordinateur, c’est déjà fluide. Cette mesure passe par le tunnel, pas par le réseau d’un visiteur.

### 8. En-tête technique `X-Powered-By`

- Gravité : amélioration.
- Constat : la réponse annonce `Next.js, Payload`.
- Reproduction : lire les en-têtes de `/`.
- Correction recommandée : retirer cet en-tête au moment d’une mise en ligne.
- Impact : aucun pour le visiteur. Cela nomme la pile technique.

## Performance et SEO

| Mesure | Mobile | Desktop |
| --- | --- | --- |
| Performance | 81 | 99 |
| Accessibilité | 96 | 96 |
| Bonnes pratiques | 96 | 96 |
| SEO | 66 | 66 |
| LCP | 4,7 s | 1,0 s |
| CLS | 0 | 0 |
| TBT | 20 ms | 0 ms |
| Réponse document | 60 ms | 50 ms |

Le score SEO à 66 vient de l’audit `is-crawlable`, parce que le site envoie `noindex`. C’est le comportement voulu. Il ne faut pas l’enlever pour faire monter la note.

Les polices sont Instrument Serif et Manrope, chargées par Next avec `display: swap`. Le viewport est déclaré.

INP : non mesuré. Pas de données de terrain.

## Sécurité et infrastructure

Confirmé sans afficher de secret :

- URL publique : 401, y compris `/admin`.
- Comptes et réglages internes : 403 sans session.
- GraphQL : absent (404).
- Liste médias publique : vide, conforme à une base sans média.
- Média privé du test isolé : invisible sans session.
- Éditeur et compte technique séparés, sur base temporaire.
- `noindex` et `Disallow: /` en place.
- Variables Resend présentes dans le processus au déploiement précédent. Non réaffichées, et non revalidées par un envoi.
- Sauvegarde du 3 novembre toujours sur le serveur, hors de portée de l’utilisateur courant.
- Base réelle après cet audit : 1 utilisateur, 0 média, 0 projet, 8 migrations, destination du formulaire renseignée.

Le formulaire vide n’a pas produit de succès. Un formulaire complet n’a pas été soumis, pour ne pas écrire à la destination configurée.

## Administration

Testé uniquement sur `maro-audit-iso.sqlite`, fichier temporaire local, supprimé du périmètre de la préproduction :

| Contrôle | Résultat |
| --- | --- |
| Premier compte technique | rôle admin |
| Compte éditeur | rôle editor |
| L’éditeur liste les comptes | refusé |
| L’éditeur se promeut admin | refusé |
| L’éditeur lit la destination du formulaire | refusé |
| Le compte technique la lit | autorisé |
| Téléversement par l’éditeur | fichier créé, distribution privée même si le public était demandé |
| Anonyme voit ce média | 0 |
| Éditeur voit son média | 1 |
| Brouillon visible au public | 0 |
| Publication avec couverture et droits | statut publié, visible au public |

La création depuis l’écran `/admin` n’a pas été rejouée, pour ne pas toucher la base réelle.

## Captures

Dossier `audit/captures/`. Largeurs réelles des images : 1440 et 390 px.

- Accueil, Particuliers, Professionnels, Réalisations, À propos, Contact.
- Réalisations filtrées Particuliers, et le même portfolio avec `?tri=anciens`.
- Contact présélectionné Mariage, et Contact présélectionné Vidéo.
- Menu mobile ouvert.
- Page détail absente.

Quelques images en bas de page, en 390 px, étaient encore en chargement différé au moment de la capture (`loaded` inférieur au nombre d’images dans `layout.json`). Aucune image cassée (`broken` vide). Les versions 1440 px de l’accueil, des réalisations et du contact ont chargé toutes leurs images.
