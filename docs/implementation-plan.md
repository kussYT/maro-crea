# Plan d'implémentation — Maro Créa

Version du 25 octobre 2026. Les lots suivent le dossier de conception. Le lot 0 est ce passage documentaire. Le prochain travail de code est le lot 3.

Les lots 1 et 2 sont en place dans ce dépôt. Les commandes et les versions sont dans le README.

Décisions citées par identifiant : `docs/decisions.md`.

## Lot 0 — Conception

Déjà couvert par `sources/01_Dossier_conception_V1.md` et les quatre documents `docs/`.

Critère de sortie : routes, modèle, contraintes d'hébergement et décisions écrits de façon cohérente. Atteint par ce passage, sous réserve de la relecture humaine.

## Lot 1 — Socle local et pages neutres

Dépend de l'alignement Node (D-01). Ne dépend pas de l'hébergeur, des photos, des polices ni de l'adresse e-mail.

But : un dépôt qui démarre de façon reproductible, avec les routes publiques réelles, une administration qui exige une session, et une présentation neutre qui ne fige pas la direction artistique.

Fichiers prévus :

- `package.json`, lockfile pnpm, `tsconfig.json`, `next.config.mjs` enveloppé par `withPayload`
- `payload.config.ts` selon l'emplacement du modèle officiel
- `app/(payload)/` repris du modèle vierge, sans logique métier
- `app/(site)/layout.tsx` et les neuf routes publiques de l'architecture
- `app/(site)/robots.ts` branché sur `SITE_INDEXABLE`
- `src/access/roles.ts`
- `src/collections/Users.ts` avec les rôles `admin` et `editor`
- `src/collections/Media.ts` minimal : upload hors de `public/`, lecture anonyme refusée
- `.env.example`, `.gitignore` (`data/`, médias locaux, `.env`)
- `README` court limité aux commandes de démarrage, seulement si le lot en a besoin pour être reproductible

Hors de ce lot : schémas éditoriaux complets, formulaire branché, filtres, sitemap des projets, polices de marque, couleurs appliquées comme identité, photos clientes.

Pages neutres :

- Police système centralisée dans `--font-provisional`. Fond crème, texte vert, accent orange. Le terracotta n’est pas utilisé.
- L'accueil montre deux liens de même présence vers `/particuliers` et `/professionnels`, empilés sur une largeur étroite, joignables au clavier. Pas de carrousel.
- L'en-tête expose les six entrées : Accueil, Particuliers, Professionnels, Réalisations, À propos et Contact. Sur une largeur étroite, un bouton explicite ouvre la liste, utilisable au clavier.
- Le pied de page lie mentions et confidentialité.
- Chaque page affiche son titre de route et un état vide honnête (« contenu non publié »), sans projet, avis, tarif, adresse ou chiffre.
- `/contact` n'a pas encore de bouton d'envoi.
- `/realisations/[slug]` affiche un projet publié. Un slug inconnu ou un brouillon répond en état absent.

Critères d'acceptation :

1. Avec un Node dans la plage Payload du jour, `pnpm install` puis `pnpm dev` ouvrent le site et `/admin` en local, base SQLite dans `data/`, sans Docker.
2. `pnpm build` se termine avec succès.
3. Les neuf routes publiques répondent.
4. Une session est exigée pour `/admin`. Un appel anonyme à l'API des utilisateurs et des médias ne renvoie pas de document.
5. Aucune photo, aucun texte ni aucun chiffre du prototype n'est dans le dépôt.
6. `.env.example` ne contient pas de secret réel.

Réalisé en plus du schéma minimal prévu : une collection `projects` avec brouillons, confirmation des droits et aperçu authentifié, pour vérifier la frontière brouillon/public dans ce lot. Le modèle complet reste le lot 2. Le schéma SQLite passe par une migration, pas par `push`.

## Lot 2 — Schémas, droits, brouillons, médias

Dépend du lot 1.

Fichiers prévus : collections et globals de `docs/content-model.md`, hooks de publication, de diffusion des médias et de redirection de slug, seed idempotent des quatre prestations en brouillon (identifiants stables, textes marketing vides, tarif `masque`).

Critères d'acceptation :

1. Un compte `editor` crée un projet brouillon, ajoute des images, réordonne la galerie, ouvre un aperçu authentifié et publie seulement si les droits sont cochés.
2. Un visiteur sans session ne reçoit ni le brouillon, ni ses fichiers.
3. Dépublier retire le projet des lectures publiques et répond en état absent sur son URL.
4. Changer le slug d'un projet publié crée une redirection 308. Une boucle est refusée.
5. Supprimer un média encore référencé est refusé avec la liste des références.
6. Supprimer une catégorie encore utilisée est refusé.
7. L'`editor` ne lit pas `formRecipient` et ne supprime pas une prestation à identifiant stable.
8. Le seed ne contient aucun témoignage, aucune référence, aucun prix et aucune coordonnée inventés.

Réalisé. Les collections et globals du modèle sont en place, avec brouillons, `publicationAuthorized`, ordre et visibilité. Les quatre prestations sont créées au démarrage si leur identifiant manque : textes vides, tarif `masque`, non visibles. Une section publique sans donnée publiée n’est pas rendue. Les deux parcours et le lien Contact restent.

La diffusion des médias est recalculée depuis les contenus publiés. Un brouillon, y compris une modification d’un projet déjà publié, ne rend pas ses nouveaux fichiers publics. Originaux et variantes 480, 960 et 1600 passent par la même lecture. `next/image` n’est pas utilisé. La suppression d’un média ou d’une catégorie encore référencés est refusée avec la liste. L’éditeur ne lit pas `formRecipient` et ne supprime pas les quatre identifiants stables.

Le parcours a été exécuté sur une base et un dossier de fichiers séparés (`data/lot2-test.sqlite`, `data/lot2-uploads`). La base locale `data/maro.sqlite` n’a pas reçu ces essais. `pnpm typecheck` et `pnpm build` passent. L’interface graphique complète n’est pas faite.

## Lot 3 — Pages publiques branchées aux contenus publiés

Dépend du lot 2. Peut avancer sans photos finales : les blocs vides restent masqués, les deux parcours de l'accueil restent visibles.

Fichiers prévus : `src/lib/content/*`, pages du groupe `(site)` branchées à ces lectures, filtres de `/realisations`, `sitemap.ts`, métadonnées par page.

Critères d'acceptation :

1. Filtres Tous / Particuliers / Professionnels combinés à une catégorie. Catégorie sans projet publié : filtre absent. Résultat vide : réinitialisation.
2. « Voir davantage » charge la page suivante, sans défilement infini.
3. La page projet n'affiche que les champs remplis et propose un projet suivant publié, de préférence la même audience.
4. Moins de quatre projets mis en avant : les projets réels sont montrés, un signal admin indique le manque, rien n'est fabriqué.
5. Le sitemap et les métadonnées ne citent que des contenus publiés.
6. Les liens vers le contact emportent `profil`, `offre` ou `projet`, jamais de coordonnées personnelles.
7. Ancres `#gestion-mensuelle`, `#one-shot`, `#branding-strategy` présentes lorsque la prestation correspondante est publiée.

## Lot 4 — Formulaire et e-mail

Dépend du lot 2 pour la liste d'offres. Le transport réel dépend d'un service d'e-mail (D-05), pas le développement du contrat.

Fichiers prévus : `src/lib/contact/*`, formulaire dans `app/(site)/contact/page.tsx`, adaptateur e-mail de développement, tests de validation.

Critères d'acceptation :

1. Champs et règles de la section Contact du modèle.
2. Présélection modifiable ; valeurs inconnues ignorées ; offre incohérente avec le profil ignorée.
3. Succès affiché seulement après acceptation du transport. Échec : saisie conservée, pas de message de succès.
4. Rejet serveur des champs invalides, du pot de miel et du dépassement de débit.
5. Aucune demande écrite en base. Les journaux de test ne contiennent pas le corps du message.
6. Destination lue dans `internal-settings`. Champ vide : échec propre.
7. Lien vers `/confidentialite`, sans case marketing.

La recette avec la vraie boîte de réception attend le transport de production et l'adresse confirmée. Elle n'est pas un critère du développement local.

## Lot 5 — Comparatif typographique

Peut démarrer après le lot 1, en parallèle des lots 2 à 4. Ne modifie pas les pages du site.

Trois duos, même composition : Instrument Serif + Manrope, Sora + DM Sans, Bricolage Grotesque + Manrope. Titre, paragraphe, navigation, boutons, couleurs de marque (`#FF6B00`, `#2C5100`, `#FFFDE9`) et un emplacement d'image neutre tant qu'aucune photo exploitable n'est fournie. Vues ordinateur et téléphone. Les fichiers de polices réellement chargés, pas un nom écrit dans une police de repli.

Critère de sortie : une préférence écrite, puis application seulement dans la maquette d'accueil (lot 6). Le terracotta `#B85F3C` n'apparaît pas.

## Lot 6 — Direction et accueil

Dépend des lots 3 et 5, et de photos reçues dont les droits sont connus. Sans ces photos, la maquette garde l'emplacement neutre et ne prétend pas montrer un projet de Maro.

Critère de sortie : accord écrit sur la direction et l'accueil avant de généraliser les pages.

## Lot 7 — Préproduction

Dépend des lots 3, 4 et 6, de l'adaptateur de base retenu pour le lancement (D-03), et des contenus relus.

Critères : recette fonctionnelle du dossier de conception (parcours mobile, filtres, cycle de publication, formulaire, clavier, mouvement réduit, contenus relus, sitemap, images, contrastes). Aucune donnée fictive. Préproduction non indexée.

La bascule SQLite vers PostgreSQL, si PostgreSQL est la base de lancement, a lieu avant la saisie des contenus réels. Critère propre : schéma migré, compte `editor` recréé, essai de sauvegarde et de restauration sur un jeu jetable.

## Lot 8 — Mise en ligne

Dépend du lot 7 et de la checklist d'hébergement (architecture, section 11).

Critères : domaine, TLS, variables, sauvegarde et restauration adaptées à l'hôte, accès admin présentés à Romane, accord écrit, indexation activée seulement alors. Démarrage de la maintenance à la date convenue dans le devis, sans la devancer dans ce plan.

## Dépendances

```text
Lot 0 (ce passage)
  → Lot 1 socle          [bloqué par le Node du poste, D-01]
      → Lot 2 schémas
          → Lot 3 pages publiques
          → Lot 4 formulaire
      → Lot 5 comparatif typo   [parallèle possible]
          → Lot 6 accueil       [aussi : lot 3 + photos]
              → Lot 7 préproduction   [aussi : lots 3, 4 et base de lancement]
                  → Lot 8 mise en ligne   [aussi : hébergement vérifié]
```

## Contrôle de cohérence de ce passage

Vérifié entre les quatre documents :

- Routes publiques identiques, ancres professionnelles identiques, paramètres `profil` / `offre` / `projet` identiques.
- Rôles `admin` et `editor` identiques. Pas d'inscription publique. Destination du formulaire réservée à `admin`.
- Collections `projects`, `categories`, `services`, `testimonials`, `references`, `media`, `users`, `redirects`.
- Globals `home`, `particuliers-page`, `professionnels-page`, `about`, `coordinates`, `legal`, `site-settings`, `internal-settings`.
- Identifiants `photo-moment`, `gestion-mensuelle`, `one-shot`, `branding-strategy`.
- Brouillon par défaut, `publicationAuthorized` avant publication, médias hors `public/`, diffusion `private` puis `public`.
- Slug publié : redirection 308. Dépublication : état absent, pas une redirection vers l'accueil.
- Demandes de contact non stockées. Quatre prestations non supprimables par Romane.
- Hors périmètre identique : réservation, paiement, galerie privée, CRM, boutique, publication sociale, avis Google automatiques, constructeur de pages.
- Le lot 1 ne fige ni police ni composition de marque.

Décision qui bloque réellement le lot 1 : le Node du poste est en `v24.19.0`, hors de la plage lue dans la documentation Payload le 25 octobre 2026 (D-01).

Ces éléments ne bloquent pas le lot 1 : hébergeur, PostgreSQL de production, stockage S3, service d'e-mail, photos, choix du duo typographique, adresse de destination, textes juridiques, Docker (absent, et non requis grâce à SQLite local).
