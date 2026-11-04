# Décisions — Maro Créa

Version du 25 octobre 2026. Une décision « exécutable » peut être suivie au lot indiqué sans nouvel accord client. Une décision « conditionnelle » attend une capacité d'hébergement encore inconnue. Une décision « en attente » attend Romane ou une pièce manquante et ne bloque pas le lot 3. Aucune version de paquet, aucun hébergeur et aucun service payant n'est marqué comme validé.

Sources lues le 25 octobre 2026 :

- Installation Payload : Node `^22.23.4` ou `>=24.22.1` ; plages Next.js `15.2.9`–`15.2.x`, `15.3.9`–`15.3.x`, `15.4.11`–`15.4.x`, `16.2.6`+ ; adaptateurs MongoDB, Postgres et SQLite ; pnpm préféré, yarn 1 non pris en charge ; `cacheComponents` non garanti. <https://payloadcms.com/docs/getting-started/installation>
- Postgres : `@payloadcms/db-postgres`, Drizzle. <https://payloadcms.com/docs/database/postgres>
- SQLite : `@payloadcms/db-sqlite`, `client.url` requis, migrations, `push` seulement en développement. D1 documenté comme bêta. <https://payloadcms.com/docs/database/sqlite>
- Déploiement et fichiers : disque éphémère à éviter pour les uploads ; adaptateurs officiels dont S3. <https://payloadcms.com/docs/production/deployment>
- Uploads : la fonction `read` s'applique aux fichiers. <https://payloadcms.com/docs/upload/overview>
- Brouillons et versions. <https://payloadcms.com/docs/versions/drafts>
- Contrôle d'accès par opération, défaut fermé derrière l'authentification. <https://payloadcms.com/docs/access-control/overview>
- E-mail : `@payloadcms/email-nodemailer` et `@payloadcms/email-resend`, envoi par `payload.sendEmail`. <https://payloadcms.com/docs/email/overview>
- Adaptateur S3 : configuration du client AWS, donc endpoint réglable ; à essayer sur le service réel. Page paquet `@payloadcms/storage-s3`.

Le Node global du poste reste `v24.19.0`. pnpm et Docker étaient absents du `PATH`. Le lot 1 utilise un Node isolé, sans remplacer cette installation.

## Versions figées au lot 1

Relevées le 25 octobre 2026. Payload stable `3.92.0` déclare Node `^22.23.4 || >=24.22.1`. `@payloadcms/next@3.92.0` déclare Next.js `>=15.2.9 <15.3.0 || >=15.3.9 <15.4.0 || >=15.4.11 <15.5.0 || >=16.3.3 <17.0.0`. Le modèle vierge officiel de cette version épingle Next.js `16.3.3`.

| Outil | Version retenue |
| --- | --- |
| Node.js | `22.23.4`, dossier `%LOCALAPPDATA%\node-versions\node-v22.23.4-win-x64` |
| pnpm | `10.28.2`, via Corepack de ce Node |
| payload | `3.92.0` |
| @payloadcms/next | `3.92.0` |
| @payloadcms/db-sqlite | `3.92.0` |
| next | `16.3.3` |
| react / react-dom | `19.2.6` |
| typescript | `5.7.3` |
| sharp | `0.35.4` |
| graphql | `16.11.0`, dépendance de pair exigée ; l’API GraphQL est désactivée |

Le fichier `.node-version` et `packageManager` dans `package.json` reprennent Node `22.23.4` et pnpm `10.28.2`. Le lockfile fige les paquets. Aucun `--force` ni `legacy-peer-deps`.

## D-01 — Version de Node avant le premier code

Statut : résolue pour le lot 1.

Le Node global `24.19.0` reste en place. Node `22.23.4` est installé à côté. Les commandes du projet passent par `scripts/with-node.ps1`, qui prépare ce Node sans modifier le `PATH` permanent. `.npmrc` contient `engine-strict=true` : un Node hors plage fait échouer l’installation.

## D-02 — Une application Next.js + Payload 3

Statut : exécutable au lot 1.

Next.js et TypeScript portent les pages. Payload 3, intégré à Next.js, porte les schémas, l'administration, les brouillons et les droits. Le dépôt actuel est vide : il n'y a pas de socle à conserver. Le prototype HTML, absent de ce dépôt, n'est pas repris.

Justification : le besoin joint un site sur mesure et une administration guidée, sans constructeur de pages. Éclater le site et le CMS en deux services ajouterait un hébergement que personne n'a encore confirmé.

Les versions du lot 1 sont celles du tableau ci-dessus et du lockfile.

## D-03 — SQLite en local, PostgreSQL si l'hôte le fournit

Statut : exécutable pour le local ; conditionnelle pour la production.

Le poste n'a pas Docker. L'adaptateur SQLite officiel est en place. `push` est désactivé. Le schéma est versionné dans `src/migrations` et appliqué par `payload migrate`, lancé automatiquement avant `pnpm dev` et `pnpm start`. Le fichier `data/` est ignoré par Git.

PostgreSQL reste la cible de production lorsque l'hébergeur fournit une base Postgres. La bascule n'est pas un changement de chaîne de connexion : il faut remplacer `@payloadcms/db-sqlite` par `@payloadcms/db-postgres`, régénérer une migration pour Postgres, et ne pas réutiliser le SQL SQLite. Elle a lieu avant toute saisie de contenus réels. Le fichier SQLite local ne sert qu'au socle et aux essais.

Si l'hôte ne propose pas PostgreSQL, le choix de production est rouvert explicitement. L'adaptateur D1, marqué bêta dans la documentation, n'est pas retenu.

`DATABASE_URL` est passée à `client.url`. En local, une URL fichier. `DATABASE_AUTH_TOKEN` n'est pas utilisé.

## D-04 — Médias locaux, stockage S3 seulement si le disque ne tient pas

Statut : exécutable pour le local ; conditionnelle pour la production.

En local, les fichiers sont dans un dossier hors de `public/`. Le handler Payload applique `read`. Les brouillons et les originaux ne sont pas des fichiers statiques devinables.

En production : disque persistant si la forme d'hébergement A est retenue ; adaptateur officiel `@payloadcms/storage-s3` si le disque est éphémère ou si l'hôte impose un stockage objet (forme B). Un endpoint « compatible S3 » sera testé (dépôt, lecture, URL non publique, droits) avant usage. Aucun fournisseur n'est choisi. `sharp` fournit les variantes et le point focal.

La limite de 25 Mo est une limite de développement. La limite réelle sera celle de l'hôte, documentée au moment de ce choix. Sur un hébergement de type Vercel, la documentation Payload signale 4,5 Mo pour l'upload serveur.

## D-05 — E-mail transactionnel, demandes non stockées

Statut : exécutable pour le contrat du formulaire ; conditionnelle pour le transport de production.

Le formulaire est une action serveur. Elle n'utilise pas le constructeur de formulaires Payload, qui persiste des soumissions. Aucune collection de messages.

L'envoi passe par `payload.sendEmail`, le même canal que la récupération de mot de passe. Adaptateurs officiels disponibles : Nodemailer (SMTP et autres transports) et Resend (HTTP, plus adapté au serverless). Le service concret sera choisi avec l'hébergement. Rien n'est souscrit dans ce passage.

Le transport local accepte l'envoi pour permettre la recette du succès et de l'échec, sans écrire le corps du message. Le succès écran suit uniquement la réponse du transport. L'adresse de destination est `internal-settings.formRecipient`, vide tant qu'elle n'est pas confirmée, invisible pour le rôle `editor`.

## D-06 — Chemin d'administration `/admin`

Statut : exécutable.

C'est le chemin par défaut documenté par Payload. Il reste modifiable par configuration si un autre chemin technique est souhaité plus tard. Ce n'est pas une URL marketing.

## D-07 — Deux rôles, pas d'inscription publique

Statut : exécutable au lot 2, préparé au lot 1.

`admin` pour VersaTech, `editor` pour Romane. Création de comptes réservée à `admin`. Les droits détaillés sont la matrice de `docs/content-model.md`. Les fonctions d'accès Payload sont le contrôle réel, y compris sur l'API. Le défaut Payload ferme la lecture aux anonymes : chaque lecture publique sera donc ouverte explicitement, et seulement pour les documents publiés et les médias `public`.

## D-08 — Brouillons Payload et confirmation des droits

Statut : exécutable au lot 2.

`versions.drafts` est activé sur les collections éditoriales et les globals publics. `_status` gère brouillon et publié. `publicationAuthorized` est un second verrou, non affiché, exigé par un hook avant de passer à publié. La dépublication ramène le document en brouillon et produit un état absent sur l'URL publique.

L'aperçu utilise `/apercu`, le mode brouillon de Next.js et une session `editor` ou `admin`. Un visiteur anonyme reçoit 401.

## D-09 — Fichiers hors du dossier public

Statut : exécutable au lot 1 pour le dossier, au lot 2 pour les statuts de diffusion.

`staticDir` ne pointe pas vers `public/`. Le dossier est `uploads/` ou `UPLOAD_DIR`. `distribution` vaut `private` à la création. Elle passe à `public` seulement si un document publié et autorisé référence le média, que `rightsConfirmed` est vrai, et qu’un texte alternatif est présent lorsque l’image n’est pas décorative. Une prestation publiée mais masquée ne suffit pas. La valeur est recalculée à chaque enregistrement de contenu : un fichier partagé reste public tant qu’un autre document publié l’utilise ; sinon il redevient privé. L’éditeur ne peut pas forcer `public`. Une correction manuelle d’un compte VersaTech est réalignée au prochain calcul. Originaux et variantes sont servis par `/api/media/file/` avec la même lecture. `next/image` n’est pas utilisé, pour qu’une dépublication retire aussi les variantes. La suppression d’un média référencé, y compris par un brouillon, est refusée avec la liste des contenus.

## D-10 — Redirections de slug en collection dédiée

Statut : exécutable au lot 2.

Un hook écrit dans `redirects` et `/realisations/[slug]` répond 308 vers le slug publié courant. L'`editor` déclenche le hook en renommant ; il ne crée pas une redirection à la main. Une boucle est refusée. La dépublication retire les redirections vers ce projet : l’ancienne et la nouvelle URL répondent en état absent.

## D-11 — Quatre identifiants de prestations stables

Statut : exécutable au lot 2.

`photo-moment`, `gestion-mensuelle`, `one-shot`, `branding-strategy`. Ancres et paramètres `offre` utilisent ces identifiants. Le seed idempotent crée les quatre fiches en brouillon, textes vides, tarif `masque`, visibilité fausse, sans écraser une fiche déjà présente. Personne ne les supprime : elles se masquent. Une fiche supplémentaire n'ajoute pas de route. Le lien de contact traduit l’audience `particuliers` / `professionnels` vers le paramètre `profil=particulier` / `professionnel`, qui est le contrat du formulaire.

`sur-devis`, `fixe` et `a-partir-de` existent dans le schéma. Leur usage public attend une formulation relue. Ce n'est pas une décision de Romane.

## D-12 — Couleurs de marque en base, typographie provisoire

Statut : première piste appliquée à l’accueil et au chrome partagé. Pas une validation de Romane.

L’ivoire `#F4F2E9` et le vert `#16251E` remplacent, sur le site public, le crème `#FFFDE9`, le vert `#2C5100` et la bande orange `#FF6B00`. Le terracotta `#B85F3C` reste écarté. Les titres d’accueil essaient Instrument Serif, romain et italique. L’interface et les textes utilisent Manrope. Les deux familles sont chargées dans `src/app/(site)/fonts.ts` pour pouvoir être remplacées. Sora, DM Sans et Bricolage Grotesque ne sont pas écartés : le duo n’est pas choisi.

## D-13 — Aucune donnée fictive

Statut : exécutable, tous les lots.

Le seed et les pages ne reprennent pas les photos, adresses, projets, avis, tarifs ou chiffres du prototype, ni des exemples présentés comme ceux de Maro. Les états vides sont des absences, pas des placeholders clients. Les catégories du PDF ne sont pas préchargées.

## D-14 — Vidéo et avant/après hors du socle visuel

Statut : en attente, non bloquant.

`videoUrl` peut être stocké au lot 2 et n'est pas rendu. Le rendu attend une liste de fournisseurs. Aucun upload vidéo et aucune plateforme de streaming. Les paires avant/après n'ont pas de champs dans cette V1. Elles pourront être ajoutées si des paires réelles le justifient, sans changer les routes.

## D-15 — Indexation coupée hors production

Statut : exécutable au lot 1.

`SITE_INDEXABLE` vaut faux par défaut. `robots` désindexe le site. La variable ne passe à vrai qu'au lot 8, sur le domaine public, après accord écrit. Elle n'est pas une case de l'administration.

## D-16 — `cacheComponents` laissé désactivé

Statut : exécutable.

La documentation d'installation Payload dit que l'activer peut ne pas casser l'admin, sans garantir la compatibilité. Le projet ne l'active pas. La fraîcheur des pages publiques après publication sera traitée au lot 3 par la revalidation des chemins concernés.

## D-17 — Interface d'administration en français

Statut : exécutable au lot 1 si le paquet de langue français livré avec la version installée couvre l'admin ; sinon l'admin reste dans la langue par défaut et la traduction manquante est notée, sans bloquer le socle.

À confirmer sur la version réellement installée. Ce n'est pas un choix de Romane sur les polices du site.

## D-18 — GraphQL hors surface du site

Statut : exécutable au lot 1.

Le site et l'admin utilisent l'API locale et l'admin Payload. Le lot 1 désactive GraphQL si la configuration officielle de la version installée le permet. Sinon l'API reste soumise au contrôle d'accès par défaut, déjà fermé aux anonymes.

## D-19 — Forme d'hébergement non choisie

Statut : conditionnelle, non bloquante pour les lots 1 à 4.

Deux formes sont ouvertes dans `docs/architecture.md` (processus Node et disque persistant, ou serverless avec Postgres managé, objets S3 et e-mail HTTP). Le choix attend les sept capacités listées. Aucun devis d'infrastructure n'est produit ici. La maintenance à 49 € par mois inscrite au devis n'est pas une commande d'hébergeur.

## D-20 — Pas de services tiers par défaut

Statut : exécutable.

Pas d'outil d'audience, de carte, de widget, de CRM, de réservation ni de paiement. Le consentement sera étudié seulement si un service de ce type est ajouté plus tard par une décision séparée.

## D-21 — Première piste visuelle de l’accueil

Statut : appliquée à l’accueil, à l’en-tête et au pied de page. En attente de Romane.

Piste retenue avec Marius le 25 octobre 2026, pas une validation finale. Le 28 octobre, la navigation de l’accueil et le hero suivent la maquette cinématographique : triptyque noir et blanc, barre flottante en verre fumé, titre éditorial. Le 2 novembre, Romane confirme le vert et le beige et demande son logo orange d’origine : il s’affiche tel quel, sans filtre, sur la barre sombre et sur l’ivoire. Les deux cartes Particuliers et Professionnels suivent la maquette éditoriale du 28 octobre : fond ivoire, photographie à gauche, lien souligné. La galerie d’accueil est une composition asymétrique : les filtres viennent des catégories publiées, ou des deux audiences quand aucune catégorie n’existe encore. Le bandeau sombre qui suit réunit les témoignages mis en avant et les références publiées. La section Contact ivoire et le pied de page ferment l’accueil. Les coordonnées et la photographie de contact n’apparaissent que si elles sont publiées. Sans ces deux contenus, le contact devient une invitation horizontale, titre à gauche et bouton à droite. Sans avis publié, la citation reste masquée hors démonstration locale. Sans logo autorisé, la rangée de références reste masquée. Le champ facultatif `heroSecondary` reste le visuel professionnels. Les autres pages publiques gardent leur en-tête ivoire. Aucune grande surface orange. Les typographies restent une proposition.

## D-22 — Logo local, photos encore absentes

Statut : logo intégré. Photos de Romane en attente.

Le logo affiché est le PNG orange `IMG_3494.PNG`, confirmé par Romane. L’original est conservé dans `brand/IMG_3494.png`. `public/brand/logo.png` en est une copie réduite, transparente, sans autre retouche que les marges. Le PNG vert `brand/IMG_3493.png` reste archivé et n’est plus affiché. Les fichiers de `public/demo/` sont illustratifs, dont deux visuels d’ouverture. Ils ne sont pas des réalisations de Romane et n’apparaissent qu’avec `HOME_DEMO=true` hors production, ou avec `MARO_PREVIEW=true` limité à `https://maro-preview.versatech-dev.fr` lorsque le site n’est pas indexable. Ce second mode ne crée aucun contenu dans Payload.

## D-23 — Texte légal en champ simple

Statut : exécutable au lot 2.

`mentions` et `privacy` sont des zones de texte de 20 000 caractères, sans HTML. `@payloadcms/richtext-lexical` n'est pas ajouté : le stockage et l'affichage du texte ne le demandent pas. Un éditeur limité aux paragraphes, listes et liens pourra remplacer ces champs si la relecture juridique le demande.

## Ce qui bloque le prochain lot

Le lot 3 peut démarrer. Aucune version ni aucun hébergeur n'a à changer pour cela.

Restent ouverts : les photos de Romane, le choix définitif de typographie, et la validation par Romane de la piste D-21. L'hébergeur et l'e-mail restent conditionnels pour la mise en ligne.
