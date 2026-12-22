# Product backlog V5 · Un accueil qui inspire

Demandée par Mattis le 22/12/2026 : un audit UI/UX de l'écran d'accueil, pour le rendre plus attractif, inspirer sur des recettes variées selon ce qu'il a l'habitude de cuisiner, et anticiper ce qui pourrait l'intéresser. Audit : [Audit UI/UX de l'écran d'accueil](https://claude.ai/artifact/WChLse9tcKLoP1aDoHoRCJ). Mattis a retenu le 23/12/2026 l'option « Accueil vivant puis journal » : d'abord un accueil plus vivant sans nouvelle donnée, puis le journal de cuisine qui permet la personnalisation.

7 user stories sur deux sprints (14 et 15), plus une story gardée pour plus tard. Mettre à jour la colonne Statut au fil de l'avancement : `À faire`, `En cours` ou `Terminée`.

## Sprint 14 · Un accueil vivant

Objectif : à l'ouverture, une idée qui donne envie et des rangées qui suivent le calendrier, sans nouvelle donnée.

| ID    | User story | Critères d'acceptation | Statut |
| ----- | ---------- | ---------------------- | ------ |
| US-62 | En tant que membre, je veux une idée du jour en grand en haut de l'accueil, afin d'avoir envie de cuisiner dès l'ouverture. | Salutation « Bonjour » ou « Bonsoir » (à partir de 18 h) avec le prénom, et la date du jour, à l'heure de Paris. Sous la recherche, une grande carte « Idée du jour » : image, titre, durée et type, « Transmis par … », deux lignes du souvenir s'il existe, boutons Cuisiner (mode cuisine) et Voir la recette. Même recette toute la journée sur tous les appareils, différente de celle de la veille. La rangée À cuisiner n'apparaît que si elle contient des recettes ; sinon une phrase d'aide sous l'idée du jour. | En cours |
| US-63 | En tant que membre, je veux voir les recettes d'une fête qui approche, afin de m'y prendre à temps. | Une occasion peut avoir une date fixe (jour et mois), réglée par l'admin dans Listes de tags ; Noël (25 décembre) et Nouvel An (31 décembre) sont datés par la migration. Dans les 3 semaines qui précèdent, l'accueil montre « Bientôt Noël » (« Dans 3 jours », « Demain »), puis « C'est Noël aujourd'hui » le jour même, avec les recettes de l'occasion. Rangée masquée si aucune recette. | En cours |
| US-64 | En tant que membre, je veux des suggestions variées et les classiques de la famille, afin de ne pas voir que des desserts. | Suggestions au hasard avec au plus la moitié d'un même type de repas. Rangée « Les classiques de la famille » (recettes ★). Une recette n'apparaît qu'une fois sur l'accueil, dans l'ordre des rangées (sauf À cuisiner, gardée entière). | En cours |
| US-65 | En tant que membre, je veux des cartes qui en disent plus, afin de choisir sans ouvrir la fiche. | Sous le titre de chaque carte et de chaque ligne de liste : durée et type de repas (« 45 min · Dessert ») quand ils sont connus. Script `supabase/scripts/titres-casse-phrase.sql` : 18 titres remis en casse de phrase, « Test recette » repasse en brouillon. | En cours |

## Sprint 15 · Le journal de cuisine

Objectif : l'appli retient ce que l'on cuisine et s'en sert pour proposer des idées.

| ID    | User story | Critères d'acceptation | Statut |
| ----- | ---------- | ---------------------- | ------ |
| US-66 | En tant que membre, je veux que l'appli retienne les recettes que je cuisine, afin de retrouver mon historique et d'avoir des idées à mon goût. | Terminer le mode cuisine note la recette dans le journal ; sur la fiche, « Je l'ai cuisinée » fait de même (une fois par jour ; toucher à nouveau l'enlève) et « Cuisinée 3 fois, la dernière le 14 décembre ». Le journal est privé : ni les autres membres ni l'admin ne le voient, un assistant IA n'y écrit pas. Profil → Journal de cuisine : nombre de plats notés et « Effacer mon journal » avec confirmation. | En cours |
| US-67 | En tant que membre, je veux des rangées choisies selon ce que je cuisine, afin de découvrir des recettes proches ou oubliées. | « Parce que tu as aimé… » : recettes proches de celles cuisinées ces 6 derniers mois ou en Favoris (type, occasions, ingrédients principaux, cahier, « transmis par »), avec la raison sur la carte (« Comme « Crêpes » »). « À redécouvrir » : cuisinées ou mises en Favoris il y a plus de 2 mois et pas refaites depuis. Dès 5 recettes différentes au journal, « Pas encore essayées » remplace les suggestions : jamais cuisinées, les types les plus cuisinés sortent plus souvent. Avant, l'accueil du sprint 14 reste tel quel. | En cours |

## Plus tard

| ID    | User story | Critères d'acceptation | Statut |
| ----- | ---------- | ---------------------- | ------ |
| US-68 | En tant que membre, je veux des idées pour changer et de saison, afin de varier mes repas. | « Pour changer » : le type de repas ou l'ingrédient le moins cuisiné ces 2 derniers mois. « De saison » : une petite table de saisonnalité des ingrédients, rangée affichée quand au moins 3 recettes correspondent au mois. | À faire |
