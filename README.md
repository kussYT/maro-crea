# Maro Créa

Socle local du site. Les pages publiques sont neutres : les textes affichés ne sont pas des contenus validés par la cliente. L’administration est sur `/admin`.

## Versions

Node `22.23.4`, pnpm `10.28.2`, Next.js `16.3.3`, Payload `3.92.0`, SQLite via `@payloadcms/db-sqlite@3.92.0`. Le détail et les écarts assumés sont dans `docs/decisions.md`.

Le Node global de la machine n’est pas modifié. Ce projet utilise une installation isolée, préparée par `scripts/ensure-node.ps1`.

## Démarrage

Depuis la racine du dépôt, dans PowerShell :

```powershell
Copy-Item .env.example .env
```

Renseigner `PAYLOAD_SECRET` dans `.env` avec une valeur locale longue, par exemple :

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Puis :

```powershell
.\scripts\with-node.ps1 pnpm install
.\scripts\with-node.ps1 pnpm dev
```

Le site est sur `http://localhost:3000`. L’administration est sur `http://localhost:3000/admin`.

`pnpm dev` et `pnpm start` appliquent d’abord les migrations SQLite. La base est le fichier `data/maro.sqlite`, ignoré par Git.

Autres commandes, toujours précédées de `.\scripts\with-node.ps1` :

```powershell
.\scripts\with-node.ps1 pnpm typecheck
.\scripts\with-node.ps1 pnpm build
.\scripts\with-node.ps1 pnpm start
```

## Variables

| Variable | Rôle |
| --- | --- |
| `PAYLOAD_SECRET` | Secret de session. Obligatoire, local, jamais commité. |
| `DATABASE_URL` | `file:./data/maro.sqlite` en local. Une URL relative est résolue depuis la racine du dépôt. |
| `NEXT_PUBLIC_SERVER_URL` | Origine du site, `http://localhost:3000` en local. |
| `SITE_INDEXABLE` | `false` par défaut. Le site demande aux robots de ne pas l’indexer. |
| `UPLOAD_DIR` | Optionnel. Dossier des fichiers téléversés, relatif à la racine. Défaut : `uploads`. Il ne peut pas être `public/`. |

Aucun identifiant d’e-mail ni de stockage objet n’est requis.

## Premier compte

Aucun mot de passe n’est versionné.

1. Démarrer `pnpm dev` avec une base vide.
2. Ouvrir `http://localhost:3000/admin`.
3. Le formulaire de premier compte apparaît tant qu’aucun utilisateur n’existe.
4. Ce compte reçoit le rôle VersaTech, même si un autre rôle est soumis.
5. Depuis Comptes, créer le compte de Romane avec le rôle Romane.

Romane ne peut pas s’attribuer le rôle VersaTech, ni créer un compte. La collection Comptes lui est masquée. Les contrôles sont appliqués par l’API, pas seulement par le menu.

L’interface d’administration suit la langue du navigateur entre le français et l’anglais. Le français est la langue de repli.

## Contenus

Au premier démarrage, quatre prestations sont créées si leur identifiant n’existe pas : Photo Moment, Gestion mensuelle, One Shot photo/vidéo, Branding & Strategy. Elles restent en brouillon, masquées, sans texte et sans tarif. Le démarrage suivant ne les réécrit pas. Aucune catégorie, aucun témoignage, aucune référence, aucune coordonnée et aucune biographie ne sont insérés.

Romane peut créer et publier les contenus prévus. Elle ne lit pas la destination du formulaire, ne modifie pas les comptes ni les rôles, et ne supprime pas ces quatre prestations. Une section sans contenu publié n’est pas affichée. Les deux liens d’accueil et le lien Contact restent.

Un fichier téléversé est privé. Il devient lisible par un visiteur seulement lorsqu’un contenu publié et autorisé l’utilise, avec les droits confirmés. Les variantes 480, 960 et 1600 suivent la même règle. Une modification en brouillon ne publie pas ses nouvelles images. Un fichier utilisé par un autre contenu publié le reste après une dépublication. La suppression d’un média ou d’une catégorie encore utilisés est refusée.

L’accueil publié vient de Payload : promesse, introduction, images d’ouverture, projets publiés et témoignages en avant. Un champ vide n’affiche pas de contenu inventé. Sans promesse publiée, le titre de travail est « Des images qui vivent avec vous ».

Les photos de Romane ne sont pas encore dans le projet. `HOME_DEMO=true` dans l’environnement local montre des images illustratives, identifiées comme telles et non attribuées à Romane. La production ignore cette variable. L’ouverture en a deux : `public/demo/ouverture.jpg` pour les particuliers et `public/demo/ouverture-pro.jpg` pour les professionnels. Les histoires utilisent `public/demo/particulier.jpg` et `public/demo/professionnel.jpg`. Dans l’administration, « Image d’ouverture » sert le premier univers et « Second visuel d’ouverture » le second. Si le second est vide, le premier est conservé pour les deux. Publier ces images, ou remplacer les fichiers de démonstration en gardant les noms, ne change pas la mise en page. L’original du logo est `brand/IMG_3493.png`. L’en-tête sert `public/brand/logo.png`, une copie réduite dont seules les marges transparentes excessives ont été retirées.

## Limites actuelles

- L’accueil, l’en-tête et le pied de page suivent une première piste : ivoire `#F4F2E9`, vert `#16251E`, Instrument Serif et Manrope. Ce n’est pas une validation de Romane. Les autres pages gardent leur structure et héritent de ces couleurs. La bande orange n’est plus affichée.
- Les photos de Romane restent à déposer. Le dossier Drive n’est pas monté ici. Le logo servi vient du fichier local `IMG_3493.PNG`.
- Le formulaire de contact n’envoie rien et n’affiche pas de succès.
- L’adaptateur e-mail refuse tout envoi. La récupération de mot de passe d’un compte existant échoue. Pour une adresse inconnue, Payload répond encore « Succès » sans rien envoyer.
- Les mentions et la confidentialité sont des textes simples, pas un éditeur riche.
- Les essais du lot 2 sont dans `data/lot2-test.sqlite` et `data/lot2-uploads`. Ce ne sont pas des contenus de Romane. La base de travail est `data/maro.sqlite`.

## Avant PostgreSQL

PostgreSQL n’est pas branché. Le passage, avant la saisie des contenus réels, consiste à :

1. Remplacer `@payloadcms/db-sqlite` par `@payloadcms/db-postgres`.
2. Pointer `DATABASE_URL` vers cette base.
3. Régénérer une migration : le SQL de `src/migrations` est du SQLite et ne se rejoue pas tel quel.
4. Vérifier une sauvegarde et une restauration sur un jeu d’essai.

L’hébergeur, le stockage de fichiers de production et le service d’e-mail ne sont pas choisis.

## Importer des galeries en brouillon

Préparer des images WebP déjà recadrées et un manifeste JSON privé. Chaque série indique un `slug`, un `title`, une `offering` (`famille`, `grossesse` ou `evenements`) et un tableau ordonné `photos`. Chaque photo indique `file`, le chemin relatif au manifeste, et `alt`, sa description. La première photo sert de couverture. Donner à chaque fichier un nom unique dans la médiathèque, par exemple `maro-automne-en-famille-01.webp`.

Après migration de la base de travail, exécuter `pnpm payload run scripts/import-gallery-drafts.mts chemin/galeries.json` avec la configuration Payload de cette base. Une relance ignore les projets déjà présents et réutilise les médias de même nom. Vérifier les brouillons dans Payload. La publication et la confirmation des droits se font depuis l’admin une fois la sélection approuvée.
