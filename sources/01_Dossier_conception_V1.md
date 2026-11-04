# Maro Créa — Dossier de conception V1

Version de travail du 25 octobre 2026 · VersaTech · Référence pour la conception et le démarrage dans Cursor

## 1. Objet et niveau de validation

Construire un site sur mesure qui présente la photographie, la vidéo, la création de contenu et l'accompagnement en communication de Maro Créa. Les particuliers et les professionnels doivent trouver leur parcours immédiatement, découvrir des projets réels et transmettre une demande. Romane doit pouvoir mettre à jour les contenus dans une structure graphique protégée.

Ce dossier transforme le kit de lancement en spécifications fonctionnelles. Les routes, champs, règles d'affichage et critères de recette ci-dessous sont des propositions d'implémentation VersaTech ; ils ne constituent pas une nouvelle validation cliente ni une modification du devis.

Ordre de référence : devis signé pour le périmètre commercial ; retour explicite de Romane pour ses préférences récentes ; kit PDF pour les propositions de conception ; présent dossier pour leur traduction opérationnelle. Une proposition détaillée ne doit jamais être présentée comme une demande explicite de Romane.

### État des décisions

| Sujet | État vérifié | Conséquence pour le travail |
| --- | --- | --- |
| Site personnalisé et back-office | Inclus dans le devis signé | Concevoir le site public et l'administration ensemble. |
| Deux publics | Demandés explicitement et prévus au devis | Donner la même visibilité aux deux parcours. |
| Ensemble des propositions | Accord général dans son dernier mail | Avancer sur cette base ; consigner les choix détaillés à la validation de phase. |
| Six entrées principales | Proposition du PDF 04, sans objection explicite dans le dernier mail | Base de travail retenue, sans prétendre à une approbation distincte de chaque page. |
| Couleur orange | Demande explicite de revenir à sa palette | Remplacer le terracotta par l'orange de marque. |
| Polices | Aucun duo sélectionné | Fournir un comparatif avant de figer la direction artistique. |
| Photographies | Envoi annoncé « d'ici la semaine prochaine » | Réception non vérifiée ; ne pas transformer cette formule en date ferme de livraison du site. |
| Avant/après | Apprécié dans une référence, conditionnel dans le PDF 05 | Garder comme option de conception, sans bloquer la V1. |
| Technologie et hébergement | Non confirmés dans les pièces examinées | Décision technique à documenter après inventaire de l'infrastructure. |

### Limites de la V1

Inclus : conception, identité visuelle, responsive, parcours Particuliers et Professionnels, prestations, portfolio et galeries publics, À propos, Contact, formulaire, liens sociaux, animations mesurées, optimisation des médias et performances, SEO technique de base, back-office des contenus prévus, configuration et mise en ligne.

Exclus par le cadrage : réservation et paiement en ligne ; espace client ou galerie privée de livraison ; CRM ; e-commerce ; application mobile ; multilingue ; publication sociale automatique ; synchronisation automatique des avis Google ; constructeur de pages libre ; intégrations métier absentes du devis. Aucun blog ajouté à la V1 proposée.

La galerie privée évoquée dans la formule Photo Moment décrit le service de Romane envers ses clients. Elle n'ajoute pas un outil de livraison au site vendu par VersaTech.

## 2. Arborescence et parcours

```text
Site public
├── /                         Accueil
├── /particuliers             Photo Moment et séances
├── /professionnels           Trois offres professionnelles
├── /realisations             Portfolio filtrable
│   └── /realisations/[slug]  Une page par projet
├── /a-propos                 Portrait, histoire et approche
├── /contact                  Demande adaptée au profil
├── /mentions-legales         Informations de l'éditeur et de l'hébergement
└── /confidentialite          Information sur les données traitées

Administration privée
└── /admin                   Accès réservé, chemin technique à confirmer
```

Les pages de mentions et de confidentialité sont accessibles en pied de page. Leurs informations réelles devront être fournies ou vérifiées avant publication. Aucun outil de mesure d'audience, carte embarquée ou widget tiers n'est ajouté par défaut ; évaluer les besoins de consentement selon les services effectivement retenus.

### Parcours prioritaires

| Visiteur | Chemin principal | Résultat attendu |
| --- | --- | --- |
| Particulier | Accueil → Particuliers → projet pertinent → Contact | Une demande avec profil particulier et, si choisi, type de séance. |
| Professionnel | Accueil → Professionnels → offre → Contact | Une demande avec profil professionnel et offre d'intérêt. |
| Visiteur arrivé sur un projet | Projet → autres réalisations ou Contact | Comprendre qui a réalisé le projet et comment contacter Maro. |
| Visiteur qui connaît déjà Maro | Navigation → Contact | Trouver immédiatement formulaire et coordonnées vérifiées. |
| Romane | Connexion → projet en brouillon → galerie → aperçu → publication | Ajouter un projet sans toucher au code ni à la structure des pages. |

Les liens vers Contact transmettent uniquement le profil, l'identifiant d'offre ou le projet concerné, jamais des coordonnées personnelles. Exemple proposé : `/contact?profil=professionnel&offre=one-shot`. Le formulaire permet de modifier cette présélection et ignore les valeurs inconnues.

## 3. Structure détaillée des pages

### Accueil

| Ordre | Section | Contenu et fonction | Action |
| --- | --- | --- | --- |
| 1 | En-tête | Logo, six entrées, accès visible au contact ; menu mobile explicite | Naviguer ou contacter |
| 2 | Premier écran | Une promesse courte à rédiger, une image réelle, deux entrées équilibrées | Découvrir Particuliers / Professionnels |
| 3 | Introduction | Quelques lignes sur l'approche de Maro et ses activités | Comprendre sa proposition |
| 4 | Projets sélectionnés | Cible de 4 à 6 projets réels, couvrant les deux publics | Ouvrir un projet |
| 5 | Deux univers | Deux blocs courts pour les besoins des particuliers et professionnels | Rejoindre la page adaptée |
| 6 | Offres | Photo Moment et trois offres pro, résumées sans catalogue dense | Lire la prestation dans son parcours |
| 7 | Références et témoignages | Logos et retours authentiques, autorisés | Consulter la source lorsque disponible |
| 8 | À propos | Portrait, présentation courte et approche | Découvrir Romane |
| 9 | Contact | Invitation claire avec sélection du profil | Faire une demande |
| 10 | Pied de page | Coordonnées, réseaux et liens d'information | Contact direct et informations |

Le PDF 04 présente un schéma simplifié qui omet certains blocs de son propre descriptif. La liste détaillée ci-dessus conserve les références et À propos prévus dans ce descriptif. Ce point doit être harmonisé dans la future maquette.

Les sections sans contenu réel sont masquées proprement. Avec moins de quatre projets publiables, afficher les projets disponibles et signaler ce manque à VersaTech ; ne pas fabriquer de réalisations pour remplir une grille. Le premier écran conserve les deux parcours sur téléphone sans carrousel obligatoire.

### Particuliers

Ordre : présentation de Photo Moment → types de séances → projets particuliers → déroulement → options pertinentes → témoignages disponibles → demande de devis.

- Expliquer le bénéfice et les situations couvertes : couples, familles, portraits, mariages et moments de vie.
- Présenter les types de séances comme des entrées de contenu ou filtres, sans créer une page distincte par catégorie en V1.
- Résumer préparation, séance/reportage, sélection-retouche et livraison selon les conditions finalement confirmées.
- Afficher prix, quantités et délais seulement après validation de leurs formulations ; le document MARO contient encore des hypothèses.
- Préselectionner « Particulier » dans Contact. Aucun calendrier de réservation ni achat en ligne.

### Professionnels

Ordre : présentation des besoins professionnels → trois offres → projets professionnels → références → méthode de collaboration → contact.

| Offre | Angle de présentation | Contenu à préparer |
| --- | --- | --- |
| Gestion mensuelle | Déléguer sa communication régulière | Promesse, livrables confirmés, fonctionnement et options |
| One Shot photo/vidéo | Créer un ensemble de contenus ponctuels | Usages, séance, livrables et délais confirmés |
| Branding & Strategy | Structurer son image et sa communication | Audit, stratégie, kit graphique et restitution confirmés |

Une section avec ancre par offre suffit : `/professionnels#gestion-mensuelle`, `#one-shot`, `#branding-strategy`. Les boutons de contact reprennent l'offre choisie. La vidéo, le drone et les options sont décrits là où ils sont pertinents ; ce ne sont pas de nouvelles rubriques principales.

### Réalisations

Ordre : introduction courte → filtres visibles → grille des projets → contact.

- Filtres de premier niveau : Tous, Particuliers, Professionnels.
- Catégories secondaires proposées par le PDF 04 : couple, famille, mariage, événement, entreprise, marque, musique. Ajuster les libellés aux premières séries réelles avant de les figer ; ne pas cumuler automatiquement cette liste avec la taxonomie plus longue de l'ancien cadrage.
- Carte : couverture, titre, catégorie et éventuellement lieu/année lorsqu'ils sont renseignés.
- Une carte représente un projet, pas une photographie isolée.
- Combiner audience et catégorie ; proposer « Réinitialiser les filtres » si aucun résultat. Ne pas afficher de filtre qui n'a aucun projet publié.
- Charger un nombre raisonnable de cartes puis proposer « Voir davantage » si nécessaire. Aucun chargement infini imposé.

### Page projet

Ordre : titre et contexte court → couverture → série photographique → services et informations disponibles → projet suivant → contact.

Afficher uniquement les champs renseignés. Préserver l'ordre choisi par Romane. Ne pas inventer un client, un lieu ou une année. La V1 ne propose ni téléchargement HD collectif, ni accès client privé. Une visionneuse plein écran est facultative ; si retenue, elle doit être utilisable au clavier et refermable facilement.

Les vidéos éventuelles utilisent une affiche et une lecture déclenchée par le visiteur. Le mode d'hébergement vidéo reste à décider ; un champ « vidéo » n'autorise pas à déployer une plateforme de streaming. Le projet suivant doit être publié et, si possible, appartenir au même parcours.

### À propos

Ordre : portrait et présentation → histoire → approche et valeurs → activités et publics → contact.

Les textes viennent des éléments de Romane, reformulés puis relus par elle. Le matériel ne doit pas devenir le contenu principal ; l'afficher seulement si utile au positionnement. Aucun parcours biographique, certification, expérience ou zone d'intervention ne doit être inventé.

### Contact

Ordre : choix du profil → formulaire → autres moyens de contact → zone géographique confirmée.

| Champ | Règle proposée |
| --- | --- |
| Profil | Obligatoire : particulier ou professionnel, modifiable |
| Nom | Obligatoire |
| Adresse e-mail | Obligatoire, format vérifié |
| Téléphone | Facultatif |
| Entreprise | Facultatif, visible pour un professionnel |
| Offre ou type de projet | Facultatif ; options issues des offres actives, avec « À préciser » |
| Date souhaitée | Facultative ; information, sans vérification de disponibilité ni réservation |
| Lieu | Facultatif |
| Message | Obligatoire |

Pas de pièce jointe ni d'inscription marketing en V1. Prévoir une information sur l'usage des données et un lien vers la page de confidentialité ; ne pas ajouter automatiquement une case de consentement marketing ou la rendre obligatoire pour contacter Maro.

L'envoi va vers une adresse confirmée. La réussite n'est affichée qu'après acceptation par le service d'envoi ; en cas d'échec, conserver les champs et proposer de réessayer. Prévoir validation côté serveur, protection anti-spam et limitation de débit. Ne pas enregistrer le corps des demandes dans les journaux de l'application. Une boîte de réception CRM dans l'administration est hors périmètre ; une conservation technique éventuelle doit être explicitement définie.

## 4. Modèle de contenu et administration

### Principes communs

- Contenus en brouillon jusqu'à leur publication explicite.
- Le public n'accède qu'aux contenus publiés et à leurs médias autorisés pour diffusion. Les prévisualisations restent réservées aux utilisateurs authentifiés.
- Le stockage des originaux et des médias de brouillons ne doit pas les rendre accessibles publiquement par simple URL devinable ; définir les règles de diffusion lors du choix technique.
- Les textes utilisent des champs simples ou un éditeur limité. Pas de modification libre des colonnes, couleurs, styles ou composants depuis le back-office.
- Les références vers des contenus masqués ou supprimés sont traitées sans lien cassé. Un média utilisé ne peut pas être supprimé sans avertissement et traitement de ses références.
- Les limites de taille, dimensions, formats et longueur des textes sont définies dans les schémas et indiquées dans l'administration.

Les noms techniques suivants sont indicatifs et indépendants du CMS choisi.

### Projets — `projects`

| Champ | Type ou relation | Règle |
| --- | --- | --- |
| `title`, `slug` | Texte, identifiant d'URL unique | Requis pour publier ; slug généré puis contrôlé |
| `status` | Brouillon / publié | Brouillon par défaut |
| `audience` | Particuliers / professionnels | Un parcours principal requis |
| `category` | Relation vers une catégorie | Une catégorie principale requise |
| `formats` | Photo, vidéo, drone, création de contenu | Sélection multiple |
| `summary` | Texte court | Requis pour publier |
| `clientLabel`, `location`, `year` | Textes / année | Facultatifs ; ne publier que les informations autorisées |
| `cover` | Relation vers un média | Image exploitable requise pour publier |
| `gallery` | Liste de médias avec ordre et légende facultative | Au moins une image ; cible éditoriale 5 à 12 |
| `services` | Relations vers les prestations | Facultatif |
| `video` | Référence média ou fournisseur autorisé + affiche | Facultatif, selon solution vidéo retenue |
| `featured`, `sortOrder` | Booléen / entier | Mise en avant et ordre éditorial |
| `publicationAuthorized` | Confirmation interne | Requise avant publication ; n'est pas affichée sur le site |
| `seoTitle`, `seoDescription` | Textes | Facultatifs avec valeurs de repli issues du contenu réel |

Après publication, un changement de slug doit conserver une redirection depuis l'ancienne URL. Un projet dépublié disparaît des filtres, du sitemap, des suggestions et de l'accueil. Sa page publique renvoie un état absent approprié.

### Catégories — `categories`

Nom, slug unique, audiences applicables, ordre, visibilité. Romane peut gérer les libellés dans les limites des filtres existants, sans générer de nouveaux types de pages. Une catégorie utilisée ne se supprime qu'après réaffectation de ses projets.

### Prestations — `services`

Quatre fiches initiales : Photo Moment, gestion mensuelle, One Shot, Branding & Strategy. Champs : nom, identifiant stable, audience, promesse, description courte, bénéfices, éléments inclus, options, image, mode tarifaire, valeur tarifaire éventuelle, modalités, ordre, visibilité et métadonnées.

Modes tarifaires : masqué, sur devis, montant fixe ou à partir de. Le mode « sur devis » est une proposition à confirmer pour les offres sans prix final ; ne pas le présenter comme une décision déjà prise par Romane. Le bouton de contact conserve un libellé clair et une destination contrôlée.

Les quatre offres et leur emplacement constituent le lancement V1. La possibilité d'ajouter d'autres fiches du même type ne crée pas automatiquement de nouvelles pages ni de nouveaux modèles graphiques.

### Témoignages — `testimonials`

Nom affiché, entreprise facultative, audience, texte exact approuvé, source, URL source facultative, autorisation de publication, projet associé facultatif, ordre, mise en avant, état masqué/publié. Une note n'est affichée que si elle existe dans la source. Aucun nombre d'avis ni moyenne calculée sur un échantillon présenté comme note globale Google.

### Références — `references`

Nom, logo, texte alternatif, lien facultatif, autorisation, ordre et visibilité. Pas de marque fictive, chiffre de clients ou collaboration supposée. Afficher les références seulement lorsque les éléments sont disponibles.

### Médias — `media`

Fichier, type, dimensions, taille, texte alternatif, légende et crédit facultatifs, point focal, statut de diffusion et confirmation des droits. Les images de contenu demandent un texte alternatif pertinent ; les images purement décoratives ont une alternative vide et sont traitées comme telles.

Conserver un original maîtrisé et produire des variantes adaptées aux écrans. Le détail de stockage dépendra de l'hébergement. Les points focaux doivent préserver les sujets sur téléphone. Les paires avant/après restent une extension optionnelle : deux images de même cadrage, labels explicites et interaction accessible.

### Pages fixes et réglages

| Groupe | Champs administrables |
| --- | --- |
| Accueil | Promesse, introduction, image principale, textes des deux parcours, introduction À propos, invitation au contact |
| Parcours | Introductions Particuliers/Professionnels, déroulement et textes courts prévus |
| À propos | Portrait, présentation, histoire, approche et valeurs |
| Coordonnées | E-mail public, téléphone public, réseaux, zone géographique, lien Google si disponible |
| SEO | Titre et description de chaque page, image de partage |
| Informations | Mentions et confidentialité dans un format limité |

La navigation, les routes, l'ordre structurel des blocs et les styles restent gérés dans le code. Le destinataire technique du formulaire est un réglage protégé VersaTech, distinct de l'adresse affichée.

### Comptes et accès

Compte nominatif pour Romane, accès technique VersaTech séparé, aucune inscription publique. Romane gère les contenus autorisés ; VersaTech gère configuration technique, comptes et secrets. Récupération de mot de passe et aperçu authentifié à prévoir. Les contrôles sont appliqués côté serveur et dans les API, pas uniquement dans les menus du back-office.

## 5. Identité visuelle et maquette

La planche de marque fournie indique explicitement : orange `#FF6B00`, vert `#2C5100`, crème `#FFFDE9`. Un quatrième vert apparaît sans code affiché : ne pas lui attribuer une valeur officielle obtenue par simple échantillonnage. Les exports peuvent présenter des écarts ; les codes écrits de la planche sont la base de travail.

Le terracotta `#B85F3C` est écarté à la demande de Romane. Les accents orange brûlé et cuivre des autres pistes ne sont pas des choix validés ; le prochain comparatif utilise l'orange de marque pour les trois variantes.

| Piste proposée dans le PDF 03 | Titres | Texte et interface | Statut |
| --- | --- | --- | --- |
| Nature éditoriale | Instrument Serif | Manrope | Recommandation initiale, choix cliente en attente |
| Studio minimal | Sora | DM Sans | Alternative à montrer |
| Contraste feutré | Bricolage Grotesque | Manrope | Alternative à montrer |

La police du logo est distincte de ces duos. Conserver le logo comme image disponible ; ne pas supposer disposer de sa police ou de sa licence web.

### Brief du comparatif à réaliser

Montrer les trois duos dans une composition identique : mêmes titre, paragraphe, navigation, boutons, couleurs et image réelle si disponible. Si aucune photo exploitable n'est reçue, présenter une planche typographique avec un emplacement neutre plutôt qu'une réalisation attribuée à Maro. Prévoir une vue ordinateur et une vue téléphone. Charger et vérifier les vraies polices ; un nom écrit sous une police de remplacement ne suffit pas.

Demander une préférence entre les duos, puis valider leur application dans la maquette de l'accueil. L'envoi de ce comparatif et la maquette sont des livrables suivants, pas des éléments déjà produits par ce dossier.

### Règles de composition

Photos grandes et en couleur, textes courts et humains, menu explicite, repères clairs, animations brèves. L'orange sert les accents sans remplacer le contrôle de contraste. Prévoir focus visible, navigation clavier, erreurs de formulaire compréhensibles et réduction des mouvements. Aucun défilement forcé ni information accessible seulement au survol.

## 6. Contenus à préparer et points ouverts

Le kit 00 annonçait que seules les photos restaient à fournir. L'ancien cadrage listait davantage de besoins potentiels. Ne pas réadresser cette liste complète à Romane comme si rien n'avait été transmis : vérifier d'abord les dossiers et échanges disponibles.

| Élément | État dans les éléments examinés | Action et moment |
| --- | --- | --- |
| Devis | Signé le 5 octobre 2026 | Référence conservée ; aucun acompte à ajouter |
| Photos et portraits | Promis dans le mail, réception non vérifiée ici | Contrôler le dossier partagé avant maquette finale |
| Sélection initiale | 15 à 30 images + portraits demandés dans le PDF 05 | Organiser en projets ; cible de 5 à 12 images par série |
| Typographies | Comparatif demandé | Préparer les trois variantes puis recueillir le choix |
| Couleurs | Codes écrits sur la planche et retour orange | Appliquer les codes vérifiés |
| Offres | Matière reçue dans MARO ; détails encore conditionnels | Faire relire les formulations publiques avant publication |
| Coordonnées, zone, témoignages, références | Présence complète non vérifiée dans ce travail | Inventorier les éléments existants, demander uniquement les manquants |
| Avant/après | Intérêt exprimé ; paires non vérifiées | Décider si utile à l'accueil, facultatif au lancement |
| Infrastructure | Non documentée dans les pièces examinées | Vérifier hébergement, base, médias, e-mail et domaine avant déploiement |
| Maintenance | 49 €/mois au devis | Confirmer démarrage, services et limites avant lancement |

À contrôler dans les offres : volumes précis, délais, tarifs, conditions de déplacement, options et formulations encore « à voir ». Ne pas publier les notes internes du document métier.

## 7. Existant local et architecture technique à préparer

Le dossier `maro-en-mouvement` contient un prototype HTML statique dans `dist/index.html`, des images et un dépôt Git. Son titre et sa description le présentent comme un prototype de direction artistique. Aucun manifeste d'application ni back-office n'a été trouvé dans ce dossier lors de l'inventaire. Il ne prouve ni la validation du design ni l'existence des fonctions du futur site. Ses photos, textes, adresses et chiffres ne doivent pas être repris comme données clientes vérifiées.

L'ancien cadrage évoque Next.js, TypeScript, Payload, PostgreSQL et un stockage compatible S3. C'est une piste historique, pas une technologie approuvée ou installée dans le prototype. Le présent dossier ne fixe pas de version ni ne certifie leur compatibilité actuelle.

### Décision technique attendue

Comparer les capacités de l'hébergement réellement disponible aux besoins : application sur mesure, administration authentifiée, contenus persistants, médias, envoi d'e-mails, sauvegardes et restauration. Vérifier les prérequis et compatibilités dans les documentations officielles au moment de l'implémentation. Documenter le choix, les coûts de fonctionnement et la procédure de mise à jour.

### Séparation fonctionnelle cible

```text
Pages publiques → lecture des contenus publiés → stockage des contenus
Administration authentifiée → validation et édition → stockage des contenus
Médias → transformations et règles de diffusion → stockage des fichiers
Contact → validation et anti-spam côté serveur → service d'e-mail
```

Le projet de production doit conserver une séparation claire entre interface publique, schémas et règles d'administration, accès aux données, médias et traitement du formulaire. Un adaptateur local peut servir au démarrage, avec données de démonstration explicitement marquées et isolées de la production.

## 8. Lots de réalisation et critères de passage

| Lot | Travail | Preuve attendue avant la suite |
| --- | --- | --- |
| 0 — Conception | Dossier présent, inventaire du dépôt, architecture technique proposée | Routes, modèle de données, contraintes d'hébergement et décisions documentés |
| 1 — Socle | Initialisation dans le dépôt choisi, pages neutres, schémas, accès, médias, configuration locale | Démarrage reproductible, build et contrôles disponibles réussis, accès privés vérifiés |
| 2 — Direction et accueil | Comparatif typographique, photos reçues, maquette ordinateur et mobile | Accord écrit sur la direction et l'accueil avant généralisation |
| 3 — Site complet | Pages publiques, portfolio filtrable, administration opérationnelle, formulaire | Parcours visiteurs et publication d'un projet testés de bout en bout |
| 4 — Préproduction | Contenus réels, SEO, performances, vérification mobile et corrections | Recette consolidée de Romane, absence de données fictives, fonctionnement confirmé |
| 5 — Mise en ligne | Domaine, configuration, sauvegardes, accès et présentation du back-office | Accord final écrit, vérification publique et démarrage maintenance à la date convenue |

Le comparatif et la préparation des textes peuvent avancer pendant l'attente des photos. La structure technique ne fige pas les polices. L'estimation du PDF reste de 4 à 6 semaines de production hors attente de contenus et validations, sans nouvelle date ferme déduite de ce dossier.

### Recette fonctionnelle minimale

1. Depuis l'accueil sur téléphone, chaque public atteint sa page puis un formulaire correctement présélectionné.
2. Tous les filtres combinent correctement audience et catégorie ; l'état vide et sa réinitialisation fonctionnent.
3. Romane crée un brouillon, ajoute et réordonne ses images, contrôle l'aperçu, publie puis dépublie le projet. Un visiteur anonyme ne voit jamais les brouillons.
4. La suppression d'un média utilisé est encadrée et un changement d'URL publié conserve sa redirection.
5. Une demande valide arrive à la destination prévue ; un échec d'envoi n'affiche pas de succès et conserve la saisie. Les entrées invalides et le spam sont traités côté serveur.
6. Le site se parcourt au clavier, le menu mobile fonctionne et les animations respectent la préférence de mouvement réduit.
7. Les coordonnées, offres, photos, témoignages et références publiés ont été relus ; les sections vides ne produisent ni contenu fictif ni liens cassés.
8. Métadonnées, sitemap et pages d'information reflètent les seuls contenus publiés. La préproduction ne se substitue pas au domaine public et ne doit pas être indexée ; les accès sensibles restent authentifiés.
9. Les images conservent leurs proportions, les sujets restent lisibles sur téléphone, les contrastes sont contrôlés et les médias ne bloquent pas inutilement le premier affichage.
10. Le lancement est précédé d'une sauvegarde, d'une vérification de restauration adaptée à l'hébergement et de l'accord écrit de Romane.

## 9. Sources et traçabilité

Documents du kit consultés lors de l'analyse précédente, toujours disponibles localement :

- [00 — Bienvenue et prochaines étapes](../../pdf/Maro_Crea_Lancement_Projet/00_Bienvenue_et_prochaines_etapes.pdf) : mission, phases et attente initiale des photos.
- [01 — Cadre de collaboration](../../pdf/Maro_Crea_Lancement_Projet/01_Cadre_de_collaboration.pdf) : périmètre p. 3–4, validations p. 6, paiement et maintenance p. 7.
- [02 — Déroulement du projet](../../pdf/Maro_Crea_Lancement_Projet/02_Deroulement_du_projet.pdf) : phases et estimation indicative.
- [03 — Direction artistique](../../pdf/Maro_Crea_Lancement_Projet/03_Proposition_direction_artistique.pdf) : duos et palettes p. 4–6, principes p. 8.
- [04 — Agencement](../../pdf/Maro_Crea_Lancement_Projet/04_Proposition_agencement_du_site.pdf) : navigation, accueil, portfolio et back-office.
- [05 — Photographies](../../pdf/Maro_Crea_Lancement_Projet/05_Photographies_a_deposer.pdf) : sélection, dossiers et avant/après conditionnel.
- [06 — Retours](../../pdf/Maro_Crea_Lancement_Projet/06_Guide_pour_transmettre_ses_retours.pdf) : consolidation et validation écrite par phase.
- [Planche de marque inspectée](../../../tmp/maro-analysis/logos/Logos%20.png/Romane%20logo%20template%20.png.png) : codes écrits et identité fournie.
- [Ancien cadrage local](../cadrage-projet.md) : historique utile, propositions non toutes confirmées ; le présent dossier actualise les statuts et les polices proposées.
- Devis n°2 et document métier MARO : pièces jointes de la conversation « Projet site Maro Créa », analysées précédemment. Le devis fait référence pour les conditions commerciales.
- Dernier mail de Romane reproduit dans cette conversation : accord général, demande d'inspirations typographiques, préférence orange et annonce des photos. Ni réception effective des photos ni choix d'un duo n'y sont confirmés.

Ce dossier n'altère aucun PDF ni fichier source synchronisé.
