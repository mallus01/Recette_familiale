# Cahier des charges – Webapp recettes familiales

6 novembre 2026 · Mattis

## Contexte et objectifs

Webapp privée qui rassemble les recettes de la famille et numérise les cahiers manuscrits. Ce document ne consigne que les décisions validées.

- Préserver les recettes des cahiers manuscrits, avec le scan d'origine conservé à côté du texte.
- Retrouver une recette rapidement grâce aux tags et aux listes personnelles.
- Cuisiner confortablement grâce à un mode cuisine dédié.
- Réserver l'accès aux membres de la famille, sur invitation.

## Plateformes cibles

La webapp est conçue en priorité pour le téléphone (mobile first).

- Le téléphone est la cible principale de toutes les interfaces.
- Une interface adaptée aux grands écrans (tablette, ordinateur) est également prévue.

## Comptes et accès

La webapp n'est accessible qu'avec un compte, et un compte ne se crée que sur invitation de l'administrateur.

- Aucune inscription publique : la page d'accueil mène uniquement à la connexion.
- Seul l'administrateur invite de nouveaux membres et décide de leur rôle.
- Une invitation est valable 15 minutes.
- Connexion sans mot de passe : par lien magique ou par code à usage unique, envoyés par e-mail. Une fois connecté, on le reste 30 jours sur un appareil.
- Une interface d'administration permet d'inviter des membres et d'attribuer ou modifier les rôles.

| Rôle | Droits |
| --- | --- |
| Administrateur | Tous les droits du contributeur, plus inviter des membres et gérer les rôles via l'interface d'administration |
| Contributeur | Consulter, ajouter, numériser et modifier des recettes |
| Lecteur | Consulter les recettes et gérer ses listes personnelles |

## Classement par tags

Chaque recette est classée par trois tags. Type de repas et occasion sont choisis dans des listes fermées.

| Tag | Format | Exemples |
| --- | --- | --- |
| Type de repas | Liste fermée, une seule valeur par recette | Entrée, plat, dessert |
| Occasion | Liste fermée, plusieurs valeurs possibles par recette | Noël, Nouvel An, anniversaire |
| Classique | Booléen (oui / non) | Recette très populaire, par exemple un classique de la cuisine française comme le bœuf bourguignon |

Les valeurs d'exemple sont indicatives. Seul l'administrateur gère le contenu des listes fermées (ajouter, renommer, supprimer une valeur) depuis l'interface d'administration. Il choisit une image pour chaque valeur lors de sa création ; sans image, une icône par défaut s'affiche dans les filtres.

## Listes Favoris et À cuisiner

Deux listes indépendantes et privées permettent à chacun de mettre des recettes de côté.

- **Favoris** : les recettes qu'on aime et qu'on veut retrouver vite.
- **À cuisiner** : les recettes qu'on prévoit de faire.
- Les listes sont privées : chaque membre ne voit que les siennes.
- En plus de ces deux listes, chaque membre peut créer, renommer et supprimer ses propres listes (V4, US-53 à US-55), privées elles aussi.
- Une recette peut figurer dans l'une, l'autre, les deux ou aucune.
- Une recette est retirée automatiquement de À cuisiner après un passage complet en mode cuisine, c'est-à-dire quand on passe la dernière étape.

## Mode cuisine

Un affichage dédié pour suivre la recette pendant qu'on cuisine.

1. Affichage
   - L'écran reste allumé en permanence tant que le mode cuisine est ouvert.
   - La police est agrandie par rapport à la fiche recette.
   - L'étape en cours est en gras.
   - Les étapes précédentes et suivantes sont grisées.
   - Les ingrédients sont dans un panneau toujours visible.
   - Un indicateur de progression affiche l'étape en cours sur le total (par exemple « Étape 3 sur 7 »).
2. Navigation
   - Un bouton pour passer à l'étape suivante.
   - Un bouton pour revenir à l'étape précédente.
   - Une croix pour quitter le mode cuisine et revenir à la fiche.
   - Navigation au swipe : selon la mise en page retenue en phase UX/UI (voir section UX/UI).
3. Notes complémentaires
   - Les notes laissées en plus du texte de la recette (annotations dans la marge du cahier, commentaires) sont identifiées comme telles.
   - Elles s'affichent en italique pour les distinguer des étapes.

## UX/UI

Les interfaces sont conçues d'abord pour le téléphone, puis adaptées aux grands écrans. Un grand écran commence à 768 px de large : tablette (portrait ou paysage) et ordinateur ; un téléphone en paysage garde la mise en page mobile.

### Mode cuisine sur téléphone

- Bandeau d'ingrédients compact en haut de l'écran, qui défile.
- Étapes au centre, boutons Précédent et Suivant en bas, dans la zone du pouce ; Suivant est plus large que Précédent.
- Swipe horizontal actif uniquement sur la zone des étapes ; les boutons restent la méthode principale.

### Mode cuisine sur grand écran

- Ingrédients dans une colonne fixe à gauche, étapes à droite.
- Swipe sur la zone des étapes (tablettes) et flèches du clavier (ordinateur).

### Ingrédients en mode cuisine (tous écrans)

- Les ingrédients utilisés dans l'étape en cours sont surlignés.
- Les ingrédients déjà utilisés dans les étapes passées sont barrés.

### Palette de couleurs

| Couleur | Hexadécimal | RGB | Rôle |
| --- | --- | --- | --- |
| Gris ardoise | #5C707D | 92, 112, 125 | Texte principal, bouton principal (texte blanc dessus) |
| Brun taupe | #7D735C | 125, 115, 92 | Texte secondaire : auteur, notes en italique |
| Orange pêche | #FCA86E | 252, 168, 110 | Surlignage des ingrédients de l'étape, barre de progression |
| Jaune pâle | #FCDC8D | 252, 220, 141 | Fond du scan d'origine, tags d'occasion |
| Bleu ciel | #8DD2FC | 141, 210, 252 | Tags de type de repas, éléments d'information et liens |

Source : palette fournie (color.adobe.com, voir `assets/palette.jpeg`). Les trois couleurs claires ne servent jamais de couleur de texte sur fond blanc ; les deux foncées respectent le contraste de 4,5:1.

### Écran d'accueil

- En haut : barre de recherche (recette, ingrédient).
- Dessous : les filtres par tags.
  - Deux boutons compacts, Type de repas et Occasion, plus un bouton étoile pour Classiques (activé ou désactivé d'un toucher).
  - Toucher Type de repas ou Occasion déplie vers le bas un panneau de vignettes avec image, une par valeur de la liste fermée.
  - Le panneau pousse le reste de l'accueil vers le bas, sans le recouvrir ; le bouton actif est encadré, avec une flèche vers le haut.
  - Un seul panneau ouvert à la fois : ouvrir l'un referme l'autre.
  - Le panneau se referme en touchant à nouveau son bouton ou en faisant défiler la page.
- Puis trois rangées défilant horizontalement :
  1. **À cuisiner** : la liste privée du membre.
  2. **Les cahiers** : accès aux cahiers d'origine, chacun affiché avec sa photo de couverture.
  3. **Suggestions** : recettes tirées au hasard, avec un nouveau tirage à chaque ouverture de l'accueil et un bouton pour relancer le tirage.
- Une recette sans photo du plat affiche un extrait de son scan d'origine comme vignette.
- V5 (sprints 14 et 15, `docs/backlog-v5.md`), de haut en bas :
  1. **Salutation** « Bonjour » ou « Bonsoir » (dès 18 h) avec le prénom, et la date du jour, à l'heure de Paris ; puis la recherche et les filtres.
  2. **Idée du jour** : grande carte (image, titre, durée et type, « Transmis par », deux lignes du souvenir, boutons Cuisiner et Voir la recette). Tirage déduit de la date de Paris : même recette toute la journée pour tous, jamais celle tirée la veille.
  3. **Bientôt Noël** : recettes de l'occasion datée la plus proche, dans les 21 jours (« Dans 3 jours », « Demain », « C'est Noël aujourd'hui »).
  4. **À cuisiner**, seulement si elle contient des recettes ; sinon une phrase d'aide sous l'idée du jour.
  5. **Parce que tu as aimé…** et **À redécouvrir**, tirées du journal de cuisine et des Favoris.
  6. **Les classiques de la famille** (recettes ★), puis **Les cahiers**.
  7. **Suggestions** : au hasard, au plus la moitié d'un même type de repas ; dès 5 recettes différentes au journal, elles deviennent **Pas encore essayées**. Le bouton « Autres idées » reste.
- Une recette n'apparaît qu'une fois sur l'accueil, dans l'ordre des rangées ; À cuisiner est gardée entière. Une rangée vide est masquée.
- Les cartes affichent sous le titre la durée et le type de repas (« 45 min · Dessert »), ou la raison d'une proposition (« Comme « Crêpes » »).

### Navigation principale

- Téléphone : barre d'onglets en bas avec Accueil, Mes listes, Numériser et Profil.
- L'onglet Numériser n'apparaît que pour les contributeurs et l'administrateur.
- L'interface d'administration est accessible depuis Profil.
- Grand écran : la barre d'onglets est remplacée par une barre latérale à gauche.

### Numérisation

Le parcours se fait en trois écrans, réservés aux contributeurs et à l'administrateur.

1. **Capture**
   - On choisit d'abord le cahier. Pour un nouveau cahier, la première photo est obligatoirement sa couverture ; elle sert d'image de couverture dans les menus et n'est pas envoyée à l'IA. On photographie ensuite les pages à la suite, en série.
   - Le numéro de page avance automatiquement.
   - La page est détectée et recadrée automatiquement.
   - Une vignette montre la dernière photo prise.
2. **File à relire**
   - L'IA traite les pages en arrière-plan.
   - Chaque page affiche son état : en attente, lecture en cours, prête.
   - Chaque page prête affiche son nombre de mots douteux.
3. **Relecture**
   - Téléphone : scan zoomable en haut, champs modifiables en dessous (titre, ingrédients, étapes, notes).
   - Grand écran : scan à gauche, champs à droite.
   - Les mots douteux sont surlignés à la fois sur le scan et dans les champs.
   - Les notes repérées par l'IA sont identifiées et affichées en italique.
   - L'IA détecte une page contenant plusieurs recettes ou une recette sur plusieurs pages, et propose de séparer ou de fusionner.
   - Bouton Plus tard : la recette reste dans la file.
   - Bouton Valider : passage à l'enrichissement (auteur, souvenir, tags), puis à la publication.

### Administration

- Bouton principal Inviter un membre : formulaire avec e-mail et rôle.
- Invitations en attente : chacune affiche le temps restant avant expiration et un menu ⋮ pour l'annuler.
- Invitations expirées : un bouton pour la renvoyer et un menu ⋮ pour l'annuler sans la renvoyer.
- Membres actifs : le rôle de chacun se change avec un menu déroulant.
- Retirer un membre : depuis sa ligne, avec une confirmation ; ses listes privées sont supprimées, les recettes qu'il a numérisées restent dans la base.
- Grand écran : la liste passe en tableau (membre, rôle, statut).
- Gestion des listes fermées (type de repas, occasion) : ajout, renommage et suppression de valeurs, avec choix d'une image par valeur.

### Invitation reçue

- Le lien de l'e-mail ouvre une page d'accueil indiquant qui invite et avec quel rôle.
- L'e-mail est prérempli et verrouillé.
- Le membre saisit son prénom et son nom de famille.
- Dans l'interface, seule l'initiale du nom de famille est affichée (par exemple « Claire D. »).

### Connexion

- Un seul champ : l'e-mail.
- Un seul e-mail envoyé, qui contient à la fois le lien magique et un code à 6 chiffres.
- Lien pour se connecter sur le même appareil, code pour se connecter depuis un autre appareil.
- Lien Renvoyer l'e-mail sous le champ du code.

### Images des recettes

- Par défaut, l'image d'une recette est son scan d'origine.
- Les membres peuvent proposer des photos de la recette.
- Chaque photo proposée doit être validée par l'administrateur avant d'apparaître.
- Une photo validée passe devant le scan dans l'ordre de défilement des images de la recette.
- Une photo validée est utilisée comme vignette de la recette dans les menus.
- L'interface d'administration comprend une file des photos à valider.

### Test A/B des cartes À cuisiner (V3)

- Rangée À cuisiner en grandes cartes avec image de la recette, face aux cartes standard.
- Chaque membre reçoit une variante au hasard, gardée sur tous ses appareils ; l'administrateur suit les résultats depuis Profil et retient une variante, qui s'applique alors à tous.
- Mesures anonymes : l'administrateur ne voit que des totaux par variante, jamais le contenu des listes À cuisiner.

## Adaptation des quantités

On peut adapter les quantités d'une recette au nombre de personnes.

- Le nombre de personnes de départ est celui de la recette (champ portions).
- Le nombre de personnes se règle uniquement sur la fiche recette ; les quantités des ingrédients sont recalculées proportionnellement.
- La valeur choisie est conservée en passant en mode cuisine.
- La valeur revient à celle de la recette dès qu'on quitte la recette ; elle n'est pas enregistrée.
- Le calcul s'appuie sur la quantité structurée de chaque ingrédient ; les mesures d'époque utilisent leur équivalence moderne.
- Les quantités sont arrondies à la valeur pratique la plus proche (par exemple 1,33 œuf donne 1 œuf, 133 g donnent 135 g).
- Un ingrédient sans quantité chiffrée (par exemple « une pincée de sel ») n'est pas modifié.

### Copier pour la liste de courses

- Un bouton Copier place dans le presse-papiers le nom de la recette et ses ingrédients avec les quantités adaptées au nombre de personnes choisi.
- Le but est de coller cette liste dans une application de notes pour faire ses courses.
- Le texte copié commence par le nom de la recette suivi du nombre de personnes, puis liste les ingrédients avec des tirets.
- Les ingrédients sans quantité chiffrée (sel, poivre) sont inclus.

```markdown
Bœuf bourguignon (4 personnes)
- 1 kg de bœuf
- 50 cl de vin rouge
- 135 g de lardons
- 1 oignon
- 1 bouquet garni
```

## Modèle de données

Le modèle compte trois blocs : le cœur des recettes, les membres et l'accès, l'organisation.

### Cœur des recettes

| Entité | Attributs principaux | Relations |
| --- | --- | --- |
| Cahier | nom, description, image de couverture (première photo du cahier) | contient des pages scannées |
| Page scannée | numéro de page, image, statut, nombre de mots douteux | appartient à un cahier ; liée à une ou plusieurs recettes |
| Recette-page | ordre | liaison : une page peut contenir plusieurs recettes, une recette s'étaler sur plusieurs pages |
| Recette | titre, transmis par (texte libre), souvenir, portions, durée, classique (booléen), statut (brouillon, publiée) | un type de repas ; plusieurs occasions |
| Groupe d'ingrédients | nom (« pour la pâte »), ordre | appartient à une recette |
| Ingrédient | quantité, unité, nom, texte d'origine (mesure d'époque), ordre | appartient à un groupe ; utilisé par une ou plusieurs étapes |
| Étape | ordre, texte | appartient à une recette ; utilise des ingrédients |
| Note | texte, origine (cahier ou membre) | appartient à une recette ; rattachée ou non à une étape |

### Membres et accès

| Entité | Attributs principaux | Relations |
| --- | --- | --- |
| Membre | prénom, nom (stocké en entier, initiale affichée), e-mail unique, rôle, taille du texte (normale, grande, très grande), contraste renforcé (booléen) ; chaque membre ne lit que sa fiche, l'admin lit toutes les fiches | envoie des invitations, ouvre des sessions |
| Invitation | e-mail, rôle, expiration (15 min), statut ; gérée par le mécanisme d'invitation de Supabase | envoyée par l'admin |
| Jeton de connexion | empreinte du lien, empreinte du code, expiration (15 min), utilisé | lié à un membre ; usage unique |
| Session | appareil, expiration (30 jours) | liée à un membre |

### Organisation

| Entité | Attributs principaux | Relations |
| --- | --- | --- |
| Type de repas | nom unique, image | une valeur par recette |
| Occasion | nom unique, image, date fixe facultative (jour et mois, V5) | plusieurs par recette (table de liaison) |
| Liste perso | type (favori, à cuisiner), date d'ajout | un membre, une recette ; privée |
| Liste créée | nom (unique pour le membre, sans tenir compte des majuscules), date de création | un membre ; contient des recettes (avec leur date d'ajout) ; privée |
| Photo | image, statut (en attente, validée), ordre | une recette ; proposée par un membre, validée par l'admin |
| Test A/B | code, variantes, statut (en cours, terminé), variante retenue | attribue une variante à chaque membre |
| Mesure A/B | type (affichage, ouverture, cuisinée), variante, jour | un test, un membre ; lue seulement en totaux par l'admin |
| Cuisson (journal de cuisine, V5) | jour (une ligne par recette et par jour au plus) | un membre, une recette ; privée, même pour l'admin ; effaçable par le membre |

Règles associées :

- Le lien magique et le code ne sont stockés que sous forme d'empreinte, valables 15 minutes et à usage unique.
- Une photo refusée par l'admin est supprimée.
- Le retrait automatique de À cuisiner supprime la ligne de liste perso quand on passe la dernière étape.
- Passer la dernière étape note aussi la recette dans le journal de cuisine (V5) ; « Je l'ai cuisinée » sur la fiche fait de même. La mesure anonyme du test A/B reste séparée et ne garde toujours pas la recette.
- Quand un membre est retiré, ses recettes numérisées et ses photos validées restent attachées aux recettes, et son nom s'affiche « Ancien membre ».

Note pour l'implémentation : les jetons de connexion et les sessions sont gérés par Supabase Auth ; les tables correspondantes décrivent le comportement attendu, pas forcément des tables à créer à la main.

## Choix techniques

La webapp repose sur Next.js en PWA, Supabase, un modèle d'IA de vision, Brevo et Vercel, sur leurs offres gratuites.

| Brique | Choix | Rôle |
| --- | --- | --- |
| Interface | Next.js + Tailwind, en PWA (installable) | Interface et logique serveur, mobile first |
| Connexion, base, images | Supabase, offre gratuite uniquement | Lien magique et code, base Postgres, stockage des scans et photos |
| Lecture des cahiers | Claude (Anthropic), modèle d'IA multimodal retenu après un test comparatif avec Gemini (Google) sur de vraies pages | Extraction de la recette structurée et des mots douteux |
| E-mails | Brevo | Envoi des e-mails de connexion et d'invitation |
| Hébergement | Vercel | Déploiement de la webapp |
| Sauvegarde | GitHub Actions vers Google Drive, chaque semaine | Copie de la base et des images hors de Supabase (l'offre gratuite n'en fait aucune) |
| Assistants IA (V4, sprint 13) | Connecteur MCP dans l'appli (`/api/mcp`, SDK `@modelcontextprotocol/server`), autorisation par le serveur OAuth 2.1 de Supabase | Claude, ou un autre assistant compatible, lit les recettes pour ses réponses |

- Les invitations utilisent le mécanisme natif de Supabase ; elles partagent donc la durée de validité des liens de connexion, soit 15 minutes.
- Le lien magique et le code sont envoyés dans un même e-mail, via un modèle d'e-mail Supabase personnalisé.
- L'écran toujours allumé du mode cuisine s'appuie sur l'API Wake Lock du navigateur.
- Usage prévu : principalement un seul utilisateur ; l'offre gratuite de Supabase suffit.
- Aucune contrainte de région d'hébergement : l'hébergement européen n'est pas obligatoire.
- Une tâche planifiée quotidienne interroge la base pour éviter la mise en pause du projet Supabase après 7 jours d'inactivité.
- Les scans et photos sont compressés automatiquement à l'envoi (environ 300 Ko par image) pour tenir dans 1 Go de stockage.
- Sauvegarde (audit complet du 22/12/2026, `docs/guide-sauvegarde.md`) : chaque dimanche, une tâche GitHub Actions exporte la base (`pg_dump` du schéma public et des comptes) et tous les fichiers du stockage dans une archive envoyée sur le Google Drive de l'administrateur ; les 8 dernières sont gardées. L'accès Google se limite aux fichiers créés par la sauvegarde (`drive.file`).
- Vérifications automatiques (audit complet du 22/12/2026) : chaque pull request lance types, lint, construction de production, `npm audit` des dépendances de l'appli et toutes les séries de tests SQL (`supabase/tests/lancer.sh`). Une nouvelle série de tests SQL y est prise automatiquement.
- Les pages d'erreur sont en français : « Page introuvable » et « Un problème est survenu », avec un bouton pour réessayer ou revenir à l'accueil.
- Sécurité (audit du 23/11/2026, `docs/audit-securite.md`) : aucun compte n'est accepté sans invitation, même si l'inscription publique se rouvrait dans Supabase ; un lecteur ne voit que les images que l'appli lui montre ; une photo proposée est toujours rangée sous `photos/<id de la recette>/` ; en-têtes CSP, HSTS et Permissions-Policy sur toutes les pages.

- Assistants IA (V4, sprint 13, `docs/guide-assistant-ia.md`) : chaque membre autorise lui-même un assistant depuis l'écran `/oauth/consentement` ; seuls les assistants qui reviennent vers claude.ai, claude.com ou l'ordinateur local sont acceptés. Avec le jeton d'un assistant (revendication `client_id`), la base ramène le membre au rôle de lecteur et refuse toute écriture (migration `acces_ia`). Toute nouvelle table doit recevoir les mêmes règles restrictives « assistant ia sans … » (relancer la boucle de la migration).

## Priorisation en versions

La V1 doit permettre à un utilisateur seul de numériser ses cahiers et de cuisiner avec ; le partage familial arrive en V2.

| Version | Objectif | Contenu |
| --- | --- | --- |
| V1 | Le cahier numérique, utilisable seul | Connexion lien et code (compte admin unique créé dans Supabase) ; capture en série, file à relire, relecture ; fiche recette avec scan et notes ; tags et gestion des listes fermées ; mode cuisine (écran allumé, étapes, panneau d'ingrédients, progression, swipe, boutons) ; adaptation des quantités et copie ; accueil (recherche, filtres, cahiers, suggestions) ; Favoris et À cuisiner ; tâche anti-pause et compression des images |
| V2 | La famille | Retrait d'un membre ; photos proposées et validation ; images des valeurs de filtres ; ingrédients surlignés et barrés en mode cuisine ; séparation et fusion de pages ; mises en page dédiées aux grands écrans |
| V3 | Les bonus | Test A/B des grandes cartes À cuisiner |
| V4 (« version 2.0 ») | Plus simple pour tous | Renommer un cahier ; ajouter une recette à la main ; listes personnelles créées par chaque membre ; accessibilité pour les personnes âgées (taille du texte, contraste renforcé, grandes zones à toucher) ; un assistant IA comme Claude lit les recettes (sprint 13) |
| V5 | Un accueil qui inspire | Idée du jour, rangée de l'occasion qui approche, suggestions équilibrées, Classiques, cartes avec durée et type (sprint 14) ; journal de cuisine privé et rangées personnelles « Parce que tu as aimé », « À redécouvrir », « Pas encore essayées » (sprint 15) |

Aménagements de la V1 :

- Mode cuisine sans surlignage ni barrage des ingrédients ; le panneau d'ingrédients reste toujours visible.
- Une page contenant deux recettes donne deux recettes à la lecture (voir US-41) ; une recette sur deux pages se fusionne en relecture (US-42, US-43).
- Sur grand écran, la disposition mobile est élargie ; les icônes par défaut servent de vignettes de filtres.
- La V1 est découpée en sprints selon la méthode Scrum, en commençant par la numérisation pour tester tôt la lecture des cahiers.

## Organisation du projet (Scrum)

La V1 est développée selon Scrum, adapté à un projet solo, en sprints de 2 semaines.

| Élément Scrum | Version solo |
| --- | --- |
| Rôles | Le porteur de projet est à la fois Product Owner et développeur |
| Product backlog | Fonctionnalités de la V1 rédigées en user stories, avec critères d'acceptation |
| Sprint | 2 semaines, avec un objectif clair |
| Sprint planning | 30 minutes en début de sprint pour choisir les stories |
| Daily | Note de 2 minutes en début de session : où j'en suis, ce que je fais |
| Sprint review | Test du résultat sur téléphone, en conditions réelles |
| Rétrospective | 15 minutes : ce qui a marché, ce qui a coincé, une amélioration pour le sprint suivant |
| Definition of Done | Fonctionne sur téléphone, testé en conditions réelles, déployé sur Vercel, cahier des charges à jour |

| Sprint | Objectif | Contenu |
| --- | --- | --- |
| Sprint 0 | Fondations | Projet Next.js en PWA, projet Supabase et schéma de base, connexion lien et code via Brevo, compte admin, déploiement Vercel, tâche anti-pause |
| Sprint 1 | Capture et lecture IA | Création d'un cahier avec sa couverture, capture en série avec recadrage, compression, stockage, appel à l'IA, file à relire, test comparatif des modèles d'IA |
| Sprint 2 | Relecture et fiche recette | Relecture avec mots douteux, notes, tags et listes fermées, publication, fiche recette avec scan |
| Sprint 3 | Mode cuisine et quantités | Écran allumé, étapes, panneau d'ingrédients, progression, boutons et swipe, nombre de personnes, bouton Copier |
| Sprint 4 | Accueil et listes | Recherche, filtres à panneau dépliant, rangées Cahiers et Suggestions, Favoris et À cuisiner avec retrait automatique |

Le détail des user stories et leur suivi : `docs/backlog-v1.md`. La V2 (sprints 5 à 8) : `docs/backlog-v2.md`. La V3 (sprint 9, test A/B des grandes cartes À cuisiner) : `docs/backlog-v3.md`. La V4, appelée « version 2.0 » (sprints 10 à 13) : `docs/backlog-v4.md`. La V5, un accueil qui inspire (sprints 14 et 15) : `docs/backlog-v5.md`.

## Points ouverts à valider

Propositions faites lors de l'écriture du schéma (US-02), appliquées dans la migration en attendant validation :

- Un lecteur ne voit que les recettes publiées ; les brouillons et les pages scannées sont réservés aux contributeurs et à l'admin.
- Une page scannée a un quatrième statut, « en échec », pour pouvoir relancer sa lecture (US-09).
- La table des photos proposées n'est créée qu'avec la V2, quand la fonction arrive.
- L'admin ne voit pas les listes Favoris et À cuisiner des autres membres.

Proposition faite lors de la connexion (US-03) :

- Une adresse sans compte voit le même écran « e-mail envoyé » qu'une adresse connue, mais ne reçoit rien, pour ne pas révéler qui a un compte.
- La session de 30 jours repart à chaque utilisation de l'appli (on n'est déconnecté qu'après 30 jours sans l'ouvrir).

Propositions faites lors de la capture des pages (US-07) :

- Le recadrage automatique est rectangulaire, sans redresser une page photographiée de travers ; si la page ne se distingue pas du fond, la photo est gardée entière.
- On peut reprendre la dernière photo ; elle remplace la page du même numéro, qui repart en attente de lecture.
- Les pages s'envoient pendant qu'on photographie la suivante ; une page en échec d'envoi peut être renvoyée, et Terminer attend la fin des envois.
- Terminer mène à la file à relire.

Propositions faites lors de la lecture par l'IA (US-09) :

- La lecture démarre dès qu'une page est envoyée ; chaque recette lue devient une recette brouillon liée à sa page, et une page relue remplace ses brouillons.
- Le résultat brut de l'IA (dont les mots douteux et leur contexte) est gardé avec la page, pour la relecture et la comparaison des modèles.
- Une lecture restée « en cours » plus de 10 minutes peut être relancée, comme une page en échec, depuis la file à relire ou la fiche du cahier.

Propositions faites lors de la file à relire (US-10) :

- La file montre aussi les pages en échec, avec un bouton Relancer.
- Une page quitte la file quand toutes ses recettes sont publiées ; une page lue sans recette y reste avec la mention « Aucune recette trouvée ».
- Les cahiers sont classés par ordre alphabétique ; chaque page affiche les titres des recettes lues.
- La file est accessible depuis l'écran Numériser.

Propositions faites lors de la comparaison des modèles (US-11) :

- La comparaison se fait dans l'appli, sur un écran réservé à l'administrateur : les deux modèles lisent la même page, sans créer de recette, et l'administrateur saisit le nombre d'erreurs de chacun.
- Une erreur compte un mot mal lu, une quantité fausse, ou un ingrédient ou une étape manquant ou inventé.
- Une lecture est interrompue au bout de 4 minutes et notée en échec ; une lecture restée bloquée peut être relancée.

Propositions faites lors de la relecture (US-12) :

- La relecture s'ouvre depuis la file à relire, en touchant le titre d'une recette ; une recette sur plusieurs pages permet de passer d'un scan à l'autre.
- Le scan reste visible en haut pendant la saisie ; il se zoome au pincement, au double toucher ou avec les boutons + et −.
- L'IA situe chaque mot douteux sur la photo, pour l'encadrer sur le scan ; les pages lues avant cette version n'ont que le surlignage dans les champs, sauf à relancer leur lecture.
- Un encadré récapitule les mots douteux encore présents ; un mot corrigé n'est plus surligné.
- Chaque ingrédient se corrige tel qu'écrit, puis en quantité, unité et nom ; on peut ajouter ou retirer ingrédients, groupes, étapes et notes.
- Un bouton Enregistrer les corrections garde les changements ; les boutons Plus tard et Valider arrivent avec US-17.

Propositions faites pour les notes du cahier (US-13) :

- L'IA rattache chaque note à l'étape qu'elle complète, ou à toute la recette ; les pages lues avant cette version ont leurs notes rattachées à la recette.
- En relecture, chaque note se rattache avec un menu « Rattachée à » ; si l'étape est retirée, sa note passe à la recette.

Propositions faites pour les tags (US-14) :

- Les tags se choisissent sur l'écran d'enrichissement, après Valider (voir US-16 et US-17).
- Les valeurs sont des pastilles à toucher : bleu ciel pour le type de repas (un seul, retiré d'un second toucher), jaune pâle pour les occasions (plusieurs) ; la case Classique est une étoile.

Propositions faites pour la fin du sprint 2 (US-15 à US-18) :

- Les listes de tags se gèrent depuis Numériser, lien « Gérer les listes de tags » réservé à l'administrateur ; chaque valeur affiche une icône par défaut (assiette pour les types de repas, calendrier pour les occasions) et son nombre de recettes.
- Supprimer une valeur demande une confirmation qui indique combien de recettes perdront ce tag ; deux valeurs d'une même liste ne peuvent pas porter le même nom, sans tenir compte des majuscules.
- La relecture se termine par deux boutons : Plus tard (enregistre et revient à la file à relire) et Valider (enregistre et passe à l'enrichissement).
- L'enrichissement regroupe transmis par, souvenir, portions, durée en minutes et tags ; il se termine par Plus tard (la recette reste en brouillon) ou Publier la recette, qui ouvre sa fiche.
- La fiche montre les tags, transmis par, portions et durée, le souvenir, le scan d'origine zoomable, les ingrédients tels qu'écrits avec leur équivalence moderne (« 1/2 livre de farine · ≈ 250 g ») quand le cahier ne donne pas déjà ce nombre, les étapes avec leurs notes, puis les notes de la recette.
- Avant l'accueil (sprint 4), on retrouve les fiches publiées depuis l'écran du cahier, rubrique « Recettes publiées ». Un contributeur peut corriger ou enrichir une recette depuis sa fiche.
- Un lecteur voit le scan d'origine des recettes publiées, mais pas les autres pages des cahiers.

Propositions faites pour le sprint 3 (US-19 à US-25) :

- Sur la fiche, le nombre de personnes se règle avec deux boutons − et + (de 1 à 50), avec un lien « Revenir à » la valeur de la recette ; sans portions renseignées, pas de réglage et les quantités restent telles qu'écrites.
- Tant que le nombre de personnes est celui de la recette, la fiche montre les ingrédients tels qu'écrits ; dès qu'il change, elle montre les quantités modernes adaptées (« 330 g de farine »).
- Règles d'arrondi : sans unité, à l'unité près (au demi en dessous de 1) ; grammes et millilitres au gramme sous 20, à 5 sous 250, à 10 sous 1000, puis à 50 ; kilos et litres sur le même principe ; centilitres et décilitres au demi sous 10 puis à l'unité ; cuillères, verres et autres mesures au demi.
- Le bouton « Copier la liste des ingrédients » est sous la liste ; il affiche « Liste des ingrédients copiée » quelques secondes.
- Le bouton Lancer le mode cuisine reste en bas de l'écran de la fiche, dans la zone du pouce.
- En mode cuisine, le bandeau d'ingrédients défile horizontalement (pastilles jaune pâle) avec les quantités modernes adaptées ; la croix, le titre et le nombre de personnes sont en haut, avec « Étape x sur y » et la barre de progression.
- Toucher une étape la rend courante. À la dernière étape, Suivant devient Terminer et ramène à la fiche ; relancer ensuite le mode cuisine repart de l'étape 1. La croix, elle, garde l'étape en cours si on revient (le retrait de À cuisiner s'y branchera au sprint 4).
- Le nombre de personnes est gardé dans l'adresse de la fiche et du mode cuisine (`?personnes=8`) : il survit à l'aller-retour en mode cuisine et disparaît dès qu'on ouvre la recette depuis ailleurs.

Propositions faites pour le sprint 4 (US-26 à US-32) :

- La barre d'onglets n'apparaît que sur les écrans principaux (accueil, cahier, Mes listes, Numériser, Profil) ; elle est masquée sur la fiche, le mode cuisine, la relecture et la capture, qui ont leur propre barre d'actions en bas.
- La recherche ignore majuscules et accents, et porte sur le titre, le nom des ingrédients et leur texte d'origine. Dès qu'on tape ou qu'on filtre, les rangées laissent la place à la liste des résultats, avec un lien « Tout effacer ».
- Les filtres Type de repas et Occasion retiennent une seule valeur chacun ; toucher une vignette la choisit (ou la retire) et referme le panneau ; le bouton affiche alors la valeur choisie. Les filtres se cumulent avec la recherche et Classiques.
- Sans image choisie, les vignettes des filtres montrent l'icône par défaut (images des valeurs : US-37).
- Sur la fiche, deux boutons « Favori » et « À cuisiner » ajoutent ou retirent la recette ; Mes listes affiche une liste à la fois, avec un sélecteur Favoris / À cuisiner, les derniers ajouts en premier.
- Accueil : rangée À cuisiner (derniers ajouts en premier), Les cahiers (couvertures, vers l'écran du cahier), Suggestions (8 recettes au hasard, bouton « Autres idées ») ; la vignette d'une recette est le haut de la première page de son scan.
- Feuilleter un cahier montre sa couverture puis ses recettes publiées, rangées par numéro de page.
- Profil montre le prénom, l'e-mail, le rôle, l'aide à l'installation et la déconnexion ; l'administrateur y trouve le lien « Gérer les listes de tags ».
- Seules les recettes publiées apparaissent dans l'accueil, la recherche et les cahiers, y compris pour les contributeurs (les brouillons restent dans Numériser).

Propositions faites pour les invitations (US-33) :

- L'administration des membres s'ouvre depuis Profil, lien « Inviter et gérer les membres ». Le formulaire d'invitation s'ouvre avec le bouton principal Inviter un membre ; le rôle proposé par défaut est Lecteur.
- Une adresse déjà membre, ou qui a déjà une invitation en cours, est refusée avec un message ; l'invitation existante se renvoie depuis la liste.
- Renvoyer une invitation expirée recrée le compte en attente et envoie un nouvel e-mail, valable 15 minutes ; annuler supprime le compte en attente.
- L'administrateur ne peut pas changer son propre rôle (pour ne jamais se retrouver sans administrateur).
- L'invitation est acceptée dès que l'invité ouvre le lien ; il arrive sur la page Bienvenue, puis sur l'accueil une fois son prénom et son nom saisis.
- L'e-mail d'invitation a son propre modèle (supabase/templates/invitation.html), avec un seul bouton.

Propositions faites pour le sprint 5 de la V2 (US-34 à US-36) :

- Retirer un membre se fait depuis le menu ⋮ de sa ligne, « Retirer de l'appli », puis une confirmation dans la ligne (Garder ou Retirer). Son compte est supprimé ; une invitation restée à son adresse est effacée aussi. L'administrateur n'a pas ce menu sur sa propre ligne.
- Les ingrédients d'une étape sont repérés automatiquement : un ingrédient est utilisé dans une étape quand son mot principal (« farine » pour « farine de blé », « ail » pour « gousse d'ail ») apparaît dans le texte de l'étape, sans tenir compte des accents ni du pluriel. Pas de saisie à faire en relecture ; si le repérage se trompe trop souvent, on pourra ajouter un choix manuel des ingrédients par étape en relecture.
- Dans le bandeau, les ingrédients de l'étape en cours passent en tête sur fond orange pêche ; ceux des étapes passées restent à leur place, barrés et grisés ; le bandeau revient au début à chaque changement d'étape.

Propositions faites pour le sprint 6 de la V2 (US-37 à US-40) :

- Sur la fiche, la section des photos du plat se place juste avant le scan d'origine : les photos validées défilent d'un geste horizontal (« Photo x sur y »), dans l'ordre de leur validation. Le bouton « Proposer une photo du plat » est ouvert à tous les membres, lecteurs compris.
- Le membre qui a proposé une photo voit sur la fiche qu'elle attend la validation ; les autres ne la voient pas avant.
- Une photo ajoutée par l'administrateur depuis la fiche est validée directement (« Ajouter une photo du plat »). Sur la fiche, il peut aussi supprimer une photo validée.
- La file des photos à valider s'ouvre depuis Profil, lien « Valider les photos proposées », avec le nombre en attente ; chaque photo montre la recette et qui l'a proposée, avec Refuser et Valider.
- Dans la gestion des listes de tags, toucher l'image (ou l'icône) d'une valeur permet d'en choisir une nouvelle ; l'image peut aussi être choisie en ajoutant la valeur. L'ancienne image est supprimée du stockage.
- La table des photos n'a pas de colonne « ordre » : l'ordre de défilement est celui de la validation.

Propositions faites pour le sprint 7 de la V2 (US-41 à US-43) :

- Une page à plusieurs recettes donne déjà, à la lecture, une recette par recette trouvée, liées à la même page (en place depuis la V1) ; la relecture de chacune rappelle les autres recettes de la page, avec un lien pour les relire.
- L'IA indique pour chaque recette si elle commence sur la page précédente ou continue sur la suivante. Si oui, la relecture le signale et propose « Fusionner avec la page suivante » (la première recette de la page suivante du même cahier) ; sans signal de l'IA, le même bouton reste disponible plus discrètement.
- Fusionner ajoute à la suite les groupes d'ingrédients, étapes, notes, photos et le scan de la recette suivante, puis la supprime ; les corrections en cours sont enregistrées avant.
- « Séparer en deux recettes » : on choisit l'étape où commence la nouvelle recette, à partir de quel ingrédient elle emporte les ingrédients (ou aucun), et son titre. Les notes suivent leur étape ; les notes de toute la recette restent sur la première. La nouvelle recette est un brouillon lié aux mêmes pages, à relire à son tour.

Propositions faites pour le sprint 8 de la V2 (US-44 à US-47) :

- À partir de 768 px, la barre latérale (nom de l'appli, puis Accueil, Mes listes, Numériser, Profil) reste fixe à gauche ; comme la barre d'onglets, elle est masquée sur la fiche, le mode cuisine, la relecture et la capture.
- Mode cuisine : la colonne des ingrédients garde l'ordre de la recette ; ceux de l'étape en cours y sont surlignés en orange pêche sur place (sans passer en tête), ceux des étapes passées barrés.
- Relecture : scan à gauche, qui reste visible pendant qu'on fait défiler les champs à droite.
- Membres : en-têtes Membre (ou Adresse), Rôle, Statut ; les invitations ont le statut « Invitée, expire dans x min » ou « Expirée ».
- Accueil, Mes listes et cahier : page élargie, listes de recettes sur deux colonnes, vignettes des filtres sur cinq colonnes. Fiche : ingrédients et étapes côte à côte.

Propositions faites pour le sprint 9 de la V3 (US-48 à US-50) :

- Variante attribuée à la première visite de l'accueil, en équilibrant les effectifs (au hasard en cas d'égalité) ; elle est enregistrée en base, donc identique sur tous les appareils du membre.
- Grande carte : environ les trois quarts de la largeur du téléphone (320 px au plus sur grand écran), image 4/3, titre en gras dessous ; défilement aimanté sur chaque carte.
- Mesures : jours où la rangée non vide a été vue (une fois par jour et par membre), recettes ouvertes depuis la rangée, recettes de À cuisiner cuisinées jusqu'au bout ; indicateur principal : ouvertures par jour vu. Aucune mesure ne garde l'identifiant de la recette.
- Seuil indicatif de 20 jours vus par variante avant de conclure, rappelé sur l'écran des résultats.
- L'administrateur peut changer sa propre variante pendant le test pour essayer l'autre affichage (ses visites comptent alors pour la variante choisie).
- Terminer le test applique la variante retenue à tous et arrête les mesures ; le test peut être repris, chacun retrouvant sa variante.
- Avec un seul membre actif, le test ne départage rien : il prend son sens quand plusieurs membres utilisent l'accueil.

Propositions faites pour le sprint 10 de la V4 (US-51 et US-52) :

- Le nom et la description d'un cahier se modifient depuis sa fiche dans Numériser ; la page Cahier de l'accueil y mène par « Modifier le cahier » (contributeurs et admin). La couverture ne se change pas.
- Une recette ajoutée à la main n'appartient à aucun cahier : elle n'apparaît pas dans la rangée Les cahiers, mais dans la recherche, les filtres, les suggestions et les listes comme les autres.
- Sa saisie réutilise l'écran de relecture, sans scan et sans le champ « tel qu'écrit » ; ses notes sont des notes de membre. En brouillon, elle reste dans la file à relire, section « Recettes saisies à la main ».

Propositions faites pour le sprint 11 de la V4 (US-53 à US-55) :

- Tables `liste_membre` et `liste_membre_recette`, à côté de `liste_perso` (Favoris et À cuisiner gardent leur fonctionnement, dont le retrait automatique). Nom de 60 caractères au plus.
- Mes listes : rangée de pastilles qui défile, Favoris, À cuisiner, puis les listes créées dans l'ordre de création, et « + Nouvelle liste » au bout. Sur une liste créée : « Renommer la liste » et « Supprimer la liste », avec confirmation qui rappelle que les recettes restent dans l'appli.
- Fiche recette : sous Favori et À cuisiner, « + Ajouter à une liste » (ou « Dans 2 de mes listes ») ouvre un panneau en bas de l'écran avec une case par liste et un champ pour créer une liste qui reçoit directement la recette.
- Un lecteur ne peut ranger que des recettes publiées, comme pour Favoris et À cuisiner. Quand un membre est retiré, ses listes créées sont supprimées avec lui.

Propositions faites pour le sprint 12 de la V4 (US-56 à US-58) :

- Profil → Affichage : trois tailles de texte (normale, grande à 115 %, très grande à 130 %) présentées en grandes cases avec un « Aa » d'exemple, et un interrupteur « Contraste renforcé ». Le choix s'applique tout de suite, est gardé avec le membre (fonction `regler_affichage`) et copié sur l'appareil pour s'afficher sans délai, y compris sur l'écran de connexion.
- Toute l'interface est en rem : textes, boutons et marges grandissent ensemble.
- Contraste renforcé : gris ardoise #2B3A44 et brun taupe #4D4632 (contraste supérieur à 9:1 sur blanc) ; bordures et textes atténués foncent avec eux ; liens soulignés plus épais. Les couleurs claires restent des fonds.
- Pour tous, quel que soit le réglage : boutons, champs et liens isolés d'au moins 48 px de haut ; boutons ronds (personnes, zoom du scan, retrait en relecture, options des membres) agrandis à 48 px ; contour de focus de 3 px ; la croix du mode cuisine devient « × Quitter ». Les suppressions demandaient déjà une confirmation.

Propositions faites pour le sprint 13 de la V4 (US-59 à US-61), à valider par Mattis :

- L'assistant lit seulement : chercher, lire une recette, lister les classements, lire mes listes, suggestions. Ajouter une recette depuis Claude (lui dicter une recette) serait une story à part.
- Les scans d'origine ne sont pas envoyés à l'assistant, seulement le texte relu.
- Seuls Claude (claude.ai, claude.com) et les assistants installés sur l'ordinateur (Claude Code) sont acceptés ; un autre assistant demanderait d'ajouter son adresse de retour dans `src/lib/assistant/jeton.ts`.

Propositions faites pour la V5 (US-62 à US-67), à valider par Mattis :

- Proximité de « Parce que tu as aimé… » : même type de repas 3 points, chaque occasion commune 2, chaque ingrédient principal commun 2 (sans sel, poivre, sucre, farine, beurre, œufs, lait, eau, huile, levure, fécule), même cahier 1, même « transmis par » 1 ; une recette cuisinée compte double par rapport à un Favori ; au moins 3 points pour être proposée. Les recettes cuisinées ces 30 derniers jours ne sont pas reproposées.
- « À redécouvrir » au-delà de 2 mois ; « Pas encore essayées » à partir de 5 recettes différentes au journal.
- Les fiches ouvertes ne sont pas suivies : le journal, les Favoris et les listes suffisent.
- « Test recette » repasse en brouillon plutôt que d'être supprimée (aucun écran de suppression pour l'instant).

## Journal des décisions

| Date | Sujet | Décision |
| --- | --- | --- |
| 06/11/2026 | Classement | Trois tags : type de repas (texte), occasion (texte), classique (booléen) |
| 06/11/2026 | Listes | Deux listes indépendantes : Favoris et À cuisiner |
| 06/11/2026 | Mode cuisine | Police agrandie, étape en cours en gras, autres étapes grisées |
| 06/11/2026 | Mode cuisine | Boutons suivant et précédent, croix pour quitter |
| 06/11/2026 | Mode cuisine | Notes complémentaires identifiées et affichées en italique |
| 06/11/2026 | Accès | Comptes obligatoires, création uniquement sur invitation |
| 06/11/2026 | Classement | Listes fermées pour type de repas et occasion ; plusieurs occasions par recette ; classique = recette très populaire |
| 06/11/2026 | Listes | Favoris et À cuisiner privées ; retrait automatique de À cuisiner après un passage complet |
| 06/11/2026 | Mode cuisine | Écran toujours allumé, panneau ingrédients toujours visible, indicateur de progression |
| 06/11/2026 | Accès | Rôles administrateur, contributeur, lecteur ; seul l'admin invite et gère les rôles via une interface admin |
| 06/11/2026 | Accès | Connexion par lien magique ou code ; invitation valable 1 h maximum |
| 06/11/2026 | Listes | Passage complet = quand on passe la dernière étape du mode cuisine |
| 06/11/2026 | Accès | Lien magique et code envoyés par e-mail |
| 06/11/2026 | Plateformes | Mobile first, avec une interface prévue pour les grands écrans |
| 06/11/2026 | UX/UI | Mode cuisine mobile : bandeau ingrédients en haut, swipe sur la zone des étapes ; grand écran : colonne ingrédients, flèches du clavier |
| 06/11/2026 | UX/UI | Ingrédients de l'étape surlignés, ingrédients utilisés barrés |
| 06/11/2026 | UX/UI | Palette : #8DD2FC, #FCDC8D, #FCA86E, #5C707D, #7D735C |
| 06/11/2026 | UX/UI | Rôles des couleurs de la palette validés |
| 06/11/2026 | UX/UI | Accueil : rangées À cuisiner, Les cahiers, Suggestions (aléatoires) ; Ajoutées récemment abandonné |
| 06/11/2026 | UX/UI | Filtres par tags agrandis avec images ; nouveau tirage des suggestions à chaque ouverture et bouton de relance ; extrait du scan comme vignette par défaut |
| 06/11/2026 | UX/UI | Onglets mobiles Accueil, Mes listes, Numériser, Profil ; barre latérale sur grand écran |
| 06/11/2026 | UX/UI | Filtres : boutons Type de repas et Occasion dépliant un panneau de vignettes (un seul ouvert, fermeture au toucher ou au défilement) ; bouton étoile pour Classiques |
| 06/11/2026 | UX/UI | Numérisation : capture en série, file à relire, relecture avec mots douteux surlignés, séparation ou fusion de recettes, boutons Plus tard et Valider |
| 06/11/2026 | Accès | Administration : invitation, annulation (en attente et expirées), renvoi, changement de rôle, retrait d'un membre avec confirmation |
| 06/11/2026 | Accès | Invitation : prénom et nom demandés, initiale du nom affichée ; connexion par un e-mail unique avec lien et code |
| 06/11/2026 | Accès | Session de 30 jours par appareil |
| 06/11/2026 | Classement | Une seule valeur de type de repas par recette |
| 06/11/2026 | Images | Scan par défaut ; photos proposées par les membres, validées par l'admin, prioritaires dans le défilement et les vignettes |
| 06/11/2026 | Classement | Listes fermées gérées par l'admin seul ; image par valeur choisie par l'admin, icône par défaut sinon |
| 06/11/2026 | Données | Modèle de données validé (cœur des recettes, membres et accès, organisation) ; jetons de 15 min à usage unique ; photo refusée supprimée ; membre retiré affiché « Ancien membre » |
| 06/11/2026 | Fonctionnel | Adaptation des quantités au nombre de personnes |
| 06/11/2026 | Fonctionnel | Nombre de personnes réglable sur la fiche, conservé en mode cuisine, réinitialisé en quittant la recette ; arrondi à la valeur la plus proche |
| 06/11/2026 | Fonctionnel | Bouton Copier : nom de la recette et ingrédients aux quantités adaptées, pour une liste de courses |
| 06/11/2026 | Fonctionnel | Copie : nombre de personnes indiqué, ingrédients sans quantité inclus |
| 06/11/2026 | Technique | Next.js en PWA, Supabase en offre gratuite, IA de vision choisie après test, Brevo, Vercel ; pas d'hébergement européen obligatoire |
| 06/11/2026 | Accès | Invitations via le mécanisme natif de Supabase, valables 15 min (remplace la durée de 1 h) |
| 06/11/2026 | Technique | Tâche quotidienne anti-pause Supabase ; compression des images à l'envoi |
| 06/11/2026 | Priorisation | Découpage V1 (cahier numérique), V2 (famille), V3 (bonus) ; V1 organisée en sprints Scrum, numérisation en premier |
| 06/11/2026 | Organisation | Scrum adapté en solo, sprints de 2 semaines, V1 en cinq sprints (0 à 4) |
| 06/11/2026 | Numérisation | Première photo d'un cahier = sa couverture, utilisée comme image de couverture dans les menus |
| 07/11/2026 | Technique | Lecture des cahiers : comparaison entre Claude et Gemini (US-11), modèle interchangeable par variable d'environnement |
| 07/11/2026 | Technique | Modèle de lecture retenu : Claude (les lectures Gemini n'aboutissaient pas lors du test) ; LECTURE_IA=claude |
| 11/11/2026 | Mode cuisine | Bouton « Copier la liste des ingrédients » ; après Terminer, le mode cuisine repart de l'étape 1 |
| 11/11/2026 | Accès | Invitations, rôles et interface d'administration avancés en V1 (US-33) à la demande de Mattis ; le retrait d'un membre reste en V2 |
| 11/11/2026 | V2 | Backlog V2 écrit (US-34 à US-47, sprints 5 à 8) ; sprint 5 : retrait d'un membre, ingrédients de l'étape surlignés et ingrédients passés barrés en mode cuisine |
| 11/11/2026 | UX/UI | Grand écran = à partir de 768 px (tablette et ordinateur) ; le swipe reste actif en mode cuisine sur grand écran, en plus des flèches du clavier (US-45) |
| 11/11/2026 | V2 | Sprint 6 : photos proposées par les membres et validées par l'admin (table photo, première photo validée en vignette), images des valeurs de filtres |
| 11/11/2026 | V2 | Sprint 7 : recettes d'une même page signalées en relecture, fusion avec la page suivante (proposée par l'IA ou à la main), séparation d'une recette en deux |
| 11/11/2026 | V2 | Sprint 8 : barre latérale, mode cuisine en deux colonnes, relecture face au scan, membres en tableau, pages élargies (à partir de 768 px) |
| 11/11/2026 | V3 | V2 validée (US-26 à US-47 terminées) ; backlog V3 écrit (US-48 à US-50, sprint 9) : test A/B des grandes cartes À cuisiner, variante au hasard par membre, mesures anonymes, résultats et choix de la variante dans Profil |
| 19/11/2026 | V4 | « Version 2.0 » demandée par Mattis : backlog V4 (US-51 à US-58, sprints 10 à 12) ; sprint 10 : renommer un cahier, ajouter une recette à la main |
| 23/11/2026 | V4 | Sprint 10 validé par Mattis (US-51 et US-52 terminées) |
| 23/11/2026 | V4 | Sprint 11 : listes créées par chaque membre (créer, renommer, supprimer, ranger une recette depuis sa fiche), privées |
| 23/11/2026 | Sécurité | Audit de sécurité (`docs/audit-securite.md`) : 5 failles corrigées (inscription sans invitation, fiches des membres, images lisibles, photo piégée, envoi hors recette) et 2 durcissements (origine des routes API, en-têtes de sécurité) |
| 24/11/2026 | V4 | Sprint 12 : taille du texte et contraste renforcé réglables dans Profil (gardés avec le membre), zones à toucher de 48 px et focus visible pour tous |
| 22/12/2026 | V4 | Sprint 13 demandé par Mattis : un assistant IA (Claude par exemple) lit les recettes de l'appli pour ses réponses. Connecteur MCP en lecture seule, autorisé par chaque membre via le serveur OAuth 2.1 de Supabase, au plus avec les droits d'un lecteur |
| 22/12/2026 | V4 | Sprint 13 validé par Mattis : connecteur testé en réel avec Claude (US-59 à US-61 terminées) |
| 23/12/2026 | V5 | Audit UI/UX de l'accueil demandé par Mattis ; option retenue « Accueil vivant puis journal » : backlog V5 (US-62 à US-68, sprints 14 et 15). Sprint 14 : idée du jour, rangée de l'occasion qui approche (dates de Noël et du Nouvel An), suggestions équilibrées, Classiques, cartes avec durée et type. Sprint 15 : journal de cuisine privé (fin du mode cuisine, « Je l'ai cuisinée »), rangées personnelles calculées en SQL, sans IA |
| 22/12/2026 | Technique | Audit complet de l'appli demandé par Mattis ; suites validées par lui : sauvegarde hebdomadaire sur Google Drive, pages d'erreur en français, vérifications automatiques à chaque pull request, dépendances sans faille connue |
| 23/12/2026 | V5 | Sprint 14 validé par Mattis (US-62 à US-65 terminées) : migrations appliquées, nouvel accueil vérifié en réel. Journal de cuisine (US-66, US-67) en ligne, à valider à l'usage |
