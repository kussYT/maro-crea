# Architecture — Maro Créa

Version du 25 octobre 2026. Premier passage : architecture et plan, sans réalisation graphique et sans déploiement.

Ce document décrit le dépôt tel qu'il a été inspecté, puis l'architecture proposée pour le site public et l'administration. Les champs détaillés sont dans `docs/content-model.md`. Les lots sont dans `docs/implementation-plan.md`. Les statuts de décision sont dans `docs/decisions.md`.

La spécification fonctionnelle de référence est `sources/01_Dossier_conception_V1.md`, copiée ici sans modification. Ses liens relatifs vers le kit PDF, la planche de marque et l'ancien cadrage pointent hors de ce dépôt : ces pièces n'y sont pas présentes.

## 1. Inventaire vérifié

Inspection du dossier `Maro Crea` le 25 octobre 2026.

| Sujet | Constat vérifié |
| --- | --- |
| Git | Dépôt initialisé, branche `master`, aucun commit, aucun remote, aucun fichier suivi avant ce passage. |
| Code applicatif | Aucun `package.json`, aucun framework, aucun lockfile, aucune configuration d'hébergement, aucun script. |
| Données | Aucune base, aucun schéma, aucun média, aucun compte. |
| Authentification et e-mail | Aucune implémentation. |
| `AGENTS.md` | Absent. |
| `sources/` | Absent avant ce passage. Le dossier de conception y a été déposé tel quel, en lecture seule pour la suite. |
| Secrets | Aucun fichier d'environnement. Rien à révéler. |

Outils présents sur le poste utilisé pour l'inspection :

| Outil | Constat |
| --- | --- |
| Node.js | `v24.19.0` |
| npm | `11.17.0` |
| pnpm | Absent du `PATH` |
| Docker | Absent du `PATH` |

La documentation d'installation Payload, lue le même jour, demande Node.js `^22.23.4` ou `>=24.22.1`, et Next.js dans des plages précises (`15.2.9`–`15.2.x`, `15.3.9`–`15.3.x`, `15.4.11`–`15.4.x`, ou `16.2.6` et suivantes). Le Node installé, `24.19.0`, est en dehors de ces deux plages. Cette contrainte bloque le premier lot de code. Elle ne bloque pas les documents de ce passage. Aucune version de Next.js, de Payload ou de base n'est figée comme version du projet.

## 2. Éléments absents, hypothèses, prototype

Le prototype `maro-en-mouvement` n'est pas dans ce dépôt. Une recherche des dossiers `StudioProjects`, `Projects`, `Documents`, `Desktop`, `Downloads`, `OneDrive\Documents` et `.cursor` n'a trouvé ni ce prototype, ni `cadrage-projet.md`, ni le kit PDF `Maro_Crea_Lancement_Projet`.

Le dossier de conception le décrit comme un prototype HTML statique de direction artistique, avec `dist/index.html`, des images et un dépôt Git, sans manifeste d'application ni back-office. Cette description n'a pas été revérifiée sur disque ici. Elle ne sert pas de base de production. Photos, textes, adresses, avis, tarifs et chiffres de ce prototype restent exclus des données du site.

L'hébergement VersaTech, le domaine, la base de production, le stockage de fichiers et le service d'e-mail ne sont documentés dans aucune pièce de ce dépôt. Tout ce qui en dépend est conditionnel (section 10).

Hypothèse de travail, explicitement non vérifiée : un hébergeur capable d'exécuter une application Node et de joindre une base persistante pourra être choisi plus tard. Le socle local ne dépend pas de cette hypothèse.

## 3. Architecture proposée

Une seule application Next.js (App Router) et TypeScript, avec Payload 3 intégré dans le même processus.

Payload 3 s'installe dans une application Next.js. Ses adaptateurs officiels couvrent PostgreSQL (`@payloadcms/db-postgres`), SQLite (`@payloadcms/db-sqlite`) et un stockage à API S3 (`@payloadcms/storage-s3`). L'administration, les brouillons, le contrôle d'accès par opération et l'envoi d'e-mail font partie du même framework. Cette combinaison reprend la piste historique (Next.js, TypeScript, Payload, PostgreSQL, stockage compatible S3) là où les documentations officielles la confirment, et la conditionne à l'hébergement réel.

Le site public et l'administration partagent les schémas et les règles d'accès. Les pages, la navigation, l'ordre des blocs et les styles restent dans le code. L'administration édite des champs prévus. Elle ne propose pas de constructeur de pages.

```text
Navigateur public
  → pages serveur Next.js
  → lecture Payload, accès anonyme, documents publiés seulement
  → base et fichiers autorisés à la diffusion

Romane ou VersaTech
  → /admin
  → session Payload
  → écriture contrôlée, brouillons, aperçu authentifié

Visiteur du formulaire
  → action serveur
  → validation, anti-spam, limite de débit
  → service d'e-mail
  → aucun enregistrement du message
```

GraphQL n'est pas une surface du produit. Le lot 1 désactive l'API GraphQL si l'option officielle de configuration le permet. Le contrôle d'accès reste de toute façon appliqué à chaque opération.

`cacheComponents` de Next.js reste désactivé : la documentation Payload indique que la compatibilité complète n'est pas garantie.

## 4. Carte des routes

### Site public

| Route | Rôle | Lecture de données |
| --- | --- | --- |
| `/` | Accueil. Deux parcours visibles, y compris sur une largeur de téléphone, sans carrousel. | Global `home`, projets publiés mis en avant, prestations visibles, témoignages et références publiés. |
| `/particuliers` | Photo Moment et séances. | Global `particuliers-page`, prestation `photo-moment`, projets d'audience particuliers. |
| `/professionnels` | Trois offres. Ancres `#gestion-mensuelle`, `#one-shot`, `#branding-strategy`. | Global `professionnels-page`, trois prestations, projets d'audience professionnels, références. |
| `/realisations` | Grille filtrable. | Projets publiés. Paramètres de filtre en requête, voir ci-dessous. |
| `/realisations/[slug]` | Page d'un projet publié. | Un projet publié. Ancien slug : redirection. Absent ou dépublié : état absent. |
| `/a-propos` | Portrait, histoire, approche. | Global `about`. |
| `/contact` | Demande. | Prestations visibles pour la liste d'offres. Coordonnées publiques. |
| `/mentions-legales` | Éditeur et hébergement. | Global `legal`. |
| `/confidentialite` | Information sur les données traitées. | Global `legal`. |

Les pages de mentions et de confidentialité sont liées depuis le pied de page. Tant que leur texte n'est pas fourni, la page existe et n'affiche pas de mentions inventées.

Paramètres de `/realisations` :

- `audience` : absent (tous), `particuliers` ou `professionnels`.
- `categorie` : slug d'une catégorie visible qui possède au moins un projet publié dans l'audience courante.
- `page` : entier à partir de 1. Taille de page 12. Bouton « Voir davantage » qui avance d'une page. Pas de défilement infini.

Une valeur inconnue est ignorée. Un filtre de catégorie sans projet publié n'est pas affiché. L'état sans résultat propose de réinitialiser les filtres.

Paramètres de `/contact`, seuls transmis par les liens internes :

- `profil` : `particulier` ou `professionnel`.
- `offre` : `photo-moment`, `gestion-mensuelle`, `one-shot` ou `branding-strategy`.
- `projet` : slug d'un projet publié.

Le formulaire peut modifier cette présélection. Une valeur inconnue est ignorée. Une offre qui ne correspond pas au profil est ignorée, le profil valide est conservé. Le lien n'emporte jamais de nom, d'e-mail ou de téléphone.

### Administration et technique

| Route | Rôle |
| --- | --- |
| `/admin` | Administration Payload. Chemin par défaut de l'outil, retenu pour le socle, modifiable plus tard par configuration. |
| `/api/...` | API Payload utilisée par l'administration et par le serveur du site. Accès selon les règles des collections. |
| Action serveur du formulaire | Reçoit la demande, valide, envoie l'e-mail. Pas une collection de messages. |

Aucun compte ne s'inscrit depuis le site public. La première ouverture locale de `/admin` crée le premier utilisateur technique, selon le comportement Payload, puis la création de comptes est réservée au rôle `admin`.

### Réponses utiles

- Projet dépublié, supprimé, ou slug inconnu : réponse absente (404), page simple sans autre projet inventé.
- Ancien slug d'un projet encore publié sous un nouveau slug : redirection permanente (308) vers le slug courant.
- Brouillon : invisible pour un visiteur anonyme, y compris par URL directe et par l'API.
- Préproduction : `SITE_INDEXABLE=false` produit un `robots` qui désindexe l'ensemble du site. Le domaine public seul pourra passer cette variable à `true`, après accord de mise en ligne.

## 5. Organisation des composants

Arborescence visée. Le groupe `(payload)` reprend les fichiers du modèle vierge officiel ; ils importent `@payloadcms/next` et ne portent pas la logique métier.

```text
app/
├── (payload)/                 fichiers Payload non métier
├── (site)/
│   ├── layout.tsx             en-tête, six entrées, pied de page
│   ├── page.tsx               accueil
│   ├── particuliers/page.tsx
│   ├── professionnels/page.tsx
│   ├── realisations/page.tsx
│   ├── realisations/[slug]/page.tsx
│   ├── a-propos/page.tsx
│   ├── contact/page.tsx
│   ├── mentions-legales/page.tsx
│   ├── confidentialite/page.tsx
│   ├── robots.ts
│   └── sitemap.ts
src/
├── access/                    rôles et règles partagées
├── collections/               projects, categories, services, testimonials,
│                              references, media, users, redirects
├── globals/                   home, pages de parcours, about, coordinates,
│                              legal, site-settings, internal-settings
├── components/                blocs de page, filtres, formulaire, visionneuse
│                              seulement si elle est retenue plus tard
├── lib/content/               lectures serveur des contenus publiés
├── lib/contact/               validation et envoi
└── payload.config.ts
```

`payload.config.ts` peut vivre à la racine si le modèle officiel l'exige. Le lot 1 suit l'emplacement documenté ce jour-là, sans réorganiser pour le style.

Les composants publics de lecture sont des composants serveur. Le formulaire de contact, le menu lorsque son ouverture est interactive, et les filtres si leur mise à jour est locale, sont des composants client. Un composant client ne reçoit que les données déjà autorisées pour le public.

La navigation, les ancres des trois offres professionnelles et les deux entrées de l'accueil sont écrites dans le code. Leurs textes courts viennent des globals lorsqu'ils sont remplis. Un texte vide laisse le libellé structurel du code (`Particuliers`, `Professionnels`, noms stables des quatre prestations) et masque le paragraphe éditorial.

Sections sans contenu publié : le bloc n'est pas rendu. L'accueil garde les deux parcours même si aucun projet n'est publié.

## 6. Circulation des données

### Public

Les pages serveur appellent Payload dans le même processus (`getPayload`), avec l'utilisateur anonyme et sans `overrideAccess`. Chaque collection publiable active les brouillons Payload. La lecture publique exige `_status = published`. Les hooks de publication exigent en plus le champ interne `publicationAuthorized`. Le sitemap, les filtres, les suggestions, le projet suivant et l'accueil utilisent la même lecture.

Le projet suivant est le prochain projet publié de la même audience selon `sortOrder`, sinon le prochain projet publié toutes audiences, sinon le bloc est omis.

L'accueil affiche jusqu'à six projets publiés marqués `featured`, ordonnés par `sortOrder`. S'il y en a moins de quatre, les projets disponibles sont affichés. Le manque est un signal dans l'administration à l'attention de VersaTech, pas un texte public de remplissage.

### Privé

L'administration Payload est la seule interface d'édition. Un aperçu de brouillon passe par le mode brouillon Payload et le draft mode Next.js, après session valide. Les pages d'aperçu relisent avec le droit de lire les versions. Un visiteur sans session ne reçoit pas ce mode.

Les réglages techniques (`internal-settings`, dont l'adresse de destination du formulaire) sont lisibles et modifiables par le rôle `admin` seulement. L'adresse e-mail affichée sur le site (`coordinates`) est un champ distinct.

### Ce qui n'est pas stocké

Le corps d'une demande de contact, les pièces jointes (absentes du formulaire) et les journaux applicatifs ne conservent pas le message. Le journal peut noter l'horodatage, le succès ou l'échec d'envoi, et une clé de limitation de débit non réversible. Il n'enregistre pas le nom, l'e-mail, le téléphone, l'entreprise ni le message.

Aucune collection « messages », « leads » ou formulaire Payload du type constructeur de formulaires. Ce plugin stocke des soumissions : il est hors périmètre.

## 7. Frontière serveur et client

| Traitement | Où il s'exécute |
| --- | --- |
| Lecture des contenus, sitemap, métadonnées, redirections de slug | Serveur |
| Contrôle d'accès, publication, suppression de média, historique de slug | Serveur, hooks et access Payload |
| Validation du formulaire, anti-spam, envoi | Serveur |
| Affichage des champs, erreurs renvoyées par le serveur, conservation de la saisie | Client, à partir de la réponse serveur |
| Présélection `profil`, `offre`, `projet` | Serveur pour la valeur initiale ; le client permet de la changer dans la liste autorisée |
| Fichiers média | Servis par le handler Payload, qui applique `read` |

Les secrets (`PAYLOAD_SECRET`, URL de base, identifiants d'e-mail, clés de stockage) restent dans l'environnement serveur. Seule `NEXT_PUBLIC_SERVER_URL` est publique, et seulement comme origine du site.

La validation du formulaire est refaite sur le serveur même si le navigateur a déjà vérifié les champs. Le succès n'est affiché qu'après acceptation par le transport d'e-mail. Un échec conserve les valeurs saisies et propose de réessayer.

Anti-spam du formulaire : champ pot de miel ignoré du rendu utile, limite de débit par adresse IP (proposition de travail : 5 envois par 10 minutes), rejet des valeurs hors listes. Sur un hébergement à plusieurs instances, le compteur en mémoire ne suffit pas : la topologie devra fournir un compteur partagé, ou le lancement restera sur une instance unique. Cette capacité fait partie de la vérification d'hébergement.

## 8. Médias

Collection `media`, upload Payload, redimensionnement par `sharp` (variantes et point focal). Le point focal sert les recadrages sur téléphone.

Règles de diffusion :

- Le dossier de fichiers (`staticDir`) est hors de `public/`. Next.js ne doit pas pouvoir servir un original ou un brouillon comme fichier statique, ce qui contournerait le contrôle d'accès.
- La documentation Payload applique la fonction `read` de la collection aux fichiers eux-mêmes.
- Un média est lisible sans session seulement lorsque son statut de diffusion est `public`.
- Le statut naît `private`. La publication d'un projet, d'une page ou d'une référence qui l'utilise le passe à `public`. La dépublication le repasse à `private` s'il ne reste aucune référence publiée.
- Les originaux et les médias de brouillon restent derrière `read`. Une URL devinée ne suffit pas tant que le fichier n'est pas déposé dans `public/`.

Variantes prévues au lot médias : largeur 480, 960 et 1600, hauteur libre pour garder le ratio, point focal actif. Limite locale proposée : 25 Mo par image, types `image/jpeg`, `image/png`, `image/webp`. La limite de production sera abaissée à ce que l'hôte accepte vraiment. La documentation Payload signale par exemple une limite d'upload serveur de 4,5 Mo sur Vercel, avec envoi client direct si ce type d'hôte était retenu. Aucun hôte n'est retenu.

La vidéo n'est pas un fichier uploadé dans cette V1. Un champ optionnel pourra mémoriser une URL externe et une affiche. Le rendu public de cette URL attend une liste de fournisseurs autorisée. Aucune plateforme de streaming n'est déployée.

Les paires avant/après ne sont pas dans le schéma du socle. Elles restent une extension possible, après des paires réelles.

Un média référencé par un contenu ne se supprime pas sans avertissement. Le hook `beforeDelete` refuse la suppression et liste les références. La suppression devient possible après retrait de ces références.

## 9. Formulaire

Champs, listes et obligation : `docs/content-model.md`, section Contact.

Chaîne :

1. Le serveur relit `profil`, `offre` et `projet` et ignore toute valeur inconnue ou incohérente.
2. Il vérifie les champs obligatoires et le format d'e-mail.
3. Il applique le pot de miel et la limite de débit.
4. Il lit l'adresse de destination dans `internal-settings` (rôle technique). Si elle est vide, l'envoi échoue proprement : pas de succès affiché.
5. Il envoie via l'adaptateur e-mail Payload (`payload.sendEmail`), déjà nécessaire pour la récupération de mot de passe.
6. L'adaptateur local de développement accepte l'envoi sans écrire le corps dans les journaux ni dans la base. L'adaptateur de production sera un transport SMTP (`@payloadcms/email-nodemailer`) ou l'adaptateur HTTP officiel Resend (`@payloadcms/email-resend`) lorsque le service existera. Aucun des deux n'est souscrit.

Pas de case marketing. Un texte indique l'usage des données et lie vers `/confidentialite`. Pas de pièce jointe. La date souhaitée est une information libre, sans contrôle de disponibilité.

## 10. Environnements

| Nom | Base | Médias | E-mail | Indexation |
| --- | --- | --- | --- | --- |
| Local | SQLite, fichier `data/` ignoré par Git. URL passée à `client.url` de l'adaptateur officiel, forme `file:` documentée par libSQL. | Dossier local hors `public/`. | Transport de développement qui ne conserve pas le corps. | Désindexé. |
| Préproduction | Même moteur que la production, une fois l'hôte connu. | Selon la section 11. | Transport réel vers une adresse de recette, ou transport de développement tant que le service n'existe pas. | Désindexé. |
| Production | PostgreSQL si l'hôte le fournit. Sinon décision explicite avant saisie des contenus réels. | Volume persistant ou objets à API S3. | Transport réel vers l'adresse confirmée. | Indexation seulement après accord de mise en ligne. |

Variables prévues dans `.env.example`, sans valeurs secrètes :

- `PAYLOAD_SECRET`
- `DATABASE_URL`
- `NEXT_PUBLIC_SERVER_URL`
- `SITE_INDEXABLE`
- `MEDIA_STORAGE` (`local` par défaut)
- Variables d'e-mail et de stockage objet : commentées, vides, ajoutées au lot qui les utilise

`DATABASE_AUTH_TOKEN` n'est utile que pour un libSQL distant. Il reste inutilisé en local.

Les contenus réels de Romane (photos, textes relus, témoignages, coordonnées) ne sont saisis qu'une fois l'adaptateur de base du lancement choisi. Le fichier SQLite local ne sert qu'au socle, aux schémas et à des essais explicitement jetables.

Développement : Payload pousse le schéma automatiquement (`push`), mode réservé au développement par la documentation. Les autres environnements passent par les migrations de l'adaptateur. On ne mélange pas `push` et migrations sur le même fichier.

## 11. Hébergement conditionnel

Capacités à vérifier avant le lot de mise en ligne. Aucune n'est requise pour le lot 1.

1. Exécution d'une application Next.js Node sur la durée, ou hébergement serverless dont les limites (durée, mémoire, taille d'upload, système de fichiers éphémère) sont écrites.
2. Base persistante joignable depuis l'application, avec sauvegarde et une restauration déjà essayée.
3. Fichiers persistants : disque conservé entre les redémarrages, ou compartiment à API S3. La documentation Payload rappelle que les fichiers locaux disparaissent sur un disque éphémère.
4. Sortie réseau vers un service d'e-mail (SMTP ou API HTTPS).
5. Nom de domaine, TLS, variables d'environnement secrètes.
6. Moyen de garder la préproduction non indexée.
7. Nombre d'instances, pour choisir un compteur de débit partagé ou une instance unique.

Deux formes possibles, aucune n'est choisie :

| Forme | Quand elle convient | Points à vérifier |
| --- | --- | --- |
| A. Processus Node + PostgreSQL + disque persistant | L'hôte garde le disque et accepte un processus long. L'adaptateur S3 reste inutile. | Sauvegardes base et fichiers, mises à jour Node dans la plage Payload, taille d'upload. |
| B. Next.js serverless + PostgreSQL managé + objets S3 + e-mail par API HTTP | Le disque est éphémère ou l'hôte est serverless. | Plafond d'upload (souvent 4,5 Mo sans envoi direct), CORS si envoi direct, connexions à la base, adaptateur e-mail léger. |

L'adaptateur `@payloadcms/storage-s3` parle l'API S3. Un stockage « compatible » (endpoint custom, URL signées, droits du compartiment) sera essayé sur le service réellement retenu avant d'être considéré comme bon. Aucun fournisseur payant n'est sélectionné. L'adaptateur Cloudflare D1 est documenté comme bêta : il n'est pas retenu.

Coûts de fonctionnement : inconnus tant que l'hôte, la base, le stockage et l'e-mail ne sont pas choisis. Le devis mentionne une maintenance à 49 € par mois ; ce document ne la transforme pas en commande d'infrastructure.

## 12. Hors périmètre de cette architecture

Réservation, paiement, espace client, galerie privée de livraison, CRM, boutique, application mobile, site multilingue, publication sociale automatique, synchronisation des avis Google, constructeur de pages, blog, compteur d'audience, carte embarquée, widget tiers. Aucun de ces services n'est ajouté « en attendant ». Le consentement cookies sera réévalué seulement si un service tiers est un jour retenu.

La galerie privée dont parle l'offre Photo Moment est le service de Romane envers ses clients. Elle ne devient pas une fonction du site.
