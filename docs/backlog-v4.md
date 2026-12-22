# Product backlog V4 · Version 2.0 de l'appli

Demandée par Mattis le 19/11/2026, après la V3 : renommer les cahiers, ajouter des recettes à la main, créer ses propres listes, et rendre l'appli plus confortable pour les personnes âgées. Elle est appelée « version 2.0 » par Mattis ; ce backlog porte le numéro 4 pour ne pas la confondre avec la V2 du cahier des charges (`docs/backlog-v2.md`).

11 user stories réparties sur quatre sprints (10 à 13), une pull request à tester par sprint. Mettre à jour la colonne Statut au fil de l'avancement : `À faire`, `En cours` ou `Terminée`.

## Sprint 10 · Cahiers et recettes à la main

Objectif : corriger le nom d'un cahier et ajouter les recettes qui ne sont dans aucun cahier.

| ID    | User story | Critères d'acceptation | Statut |
| ----- | ---------- | ---------------------- | ------ |
| US-51 | En tant que contributeur, je veux renommer un cahier et modifier sa description, afin de corriger un nom mal choisi. | Sur la fiche du cahier (Numériser), « Modifier le nom et la description » ouvre un formulaire avec Annuler et Enregistrer ; le nom est obligatoire ; le nouveau nom s'affiche partout (accueil, file à relire, fiches). La page Cahier de l'accueil propose « Modifier le cahier » aux contributeurs. | Terminée |
| US-52 | En tant que contributeur, je veux ajouter une recette à la main, sans scan, afin de garder les recettes transmises de vive voix ou trouvées ailleurs. | Numériser → « Ajouter une recette à la main » demande le nom, puis ouvre l'écran de saisie (ingrédients, étapes, notes, sans scan ni champ « tel qu'écrit »), qui part d'un ingrédient et d'une étape vides ; Valider mène à l'enrichissement et à la publication comme une recette lue par l'IA ; Plus tard la garde en brouillon dans la file à relire, section « Recettes saisies à la main ». | Terminée |

## Sprint 11 · Mes propres listes

Objectif : ranger ses recettes comme on l'entend, en plus de Favoris et À cuisiner.

| ID    | User story | Critères d'acceptation | Statut |
| ----- | ---------- | ---------------------- | ------ |
| US-53 | En tant que membre, je veux créer, renommer et supprimer mes propres listes, afin de regrouper des recettes à ma façon. | Depuis Mes listes ; nom obligatoire, deux listes d'un même membre ne portent pas le même nom (sans tenir compte des majuscules) ; supprimer une liste demande une confirmation et ne supprime pas les recettes. Les listes sont privées, comme Favoris et À cuisiner. | En cours |
| US-54 | En tant que membre, je veux ajouter une recette à une de mes listes depuis sa fiche, afin de la retrouver plus tard. | Sur la fiche, « Ajouter à une liste » ouvre la liste de mes listes avec une case par liste, et « Nouvelle liste » ; une recette peut être dans plusieurs listes. | En cours |
| US-55 | En tant que membre, je veux voir toutes mes listes dans Mes listes, afin de passer de l'une à l'autre. | Le sélecteur de Mes listes montre Favoris, À cuisiner puis mes listes ; chaque liste affiche ses recettes, les derniers ajouts en premier. | En cours |

## Sprint 12 · Accessibilité pour les personnes âgées

Objectif : une appli lisible et facile à toucher, même avec une vue ou des gestes moins sûrs.

| ID    | User story | Critères d'acceptation | Statut |
| ----- | ---------- | ---------------------- | ------ |
| US-56 | En tant que membre, je veux agrandir le texte de l'appli, afin de lire sans lunettes. | Profil → Taille du texte : normale, grande, très grande ; tout l'écran s'agrandit (textes, boutons, espacements) ; le choix est gardé pour le membre, sur tous ses appareils. | En cours |
| US-57 | En tant que membre, je veux un contraste renforcé, afin de mieux distinguer les textes et les boutons. | Profil → Contraste renforcé : textes secondaires plus foncés, bordures plus marquées, liens soulignés plus épais ; même mémorisation que la taille du texte. | En cours |
| US-58 | En tant que membre âgé, je veux des boutons faciles à toucher et des textes simples, afin de ne pas me tromper. | Toutes les zones à toucher font au moins 48 px ; les icônes seules ont un libellé écrit ; le focus clavier est visible ; les messages d'erreur disent quoi faire ; les actions qui suppriment demandent une confirmation. | En cours |

## Sprint 13 · Un assistant IA lit les recettes

Demandé par Mattis le 22/12/2026 : « Claude par exemple devra récupérer des recettes de l'app pour les réponses en matière de recettes ». L'appli devient un connecteur MCP (Model Context Protocol) que Claude, ou un autre assistant compatible, interroge pendant une conversation. Mise en place : `docs/guide-assistant-ia.md`.

Objectif : demander à Claude « que cuisiner avec de la rhubarbe ? » et qu'il réponde avec les recettes de la famille.

| ID    | User story | Critères d'acceptation | Statut |
| ----- | ---------- | ---------------------- | ------ |
| US-59 | En tant que membre, je veux connecter Claude à l'appli, afin qu'il se serve des recettes de la famille dans ses réponses. | Profil → Assistant IA donne l'adresse du connecteur (`/api/mcp`) à copier et les étapes pour l'ajouter dans Claude. L'assistant peut chercher une recette (nom, ingrédient, type de repas, occasion, Classiques), lire une recette complète (ingrédients avec mesures d'époque, étapes, notes, souvenir, cahier d'origine, lien vers la fiche), lister les types de repas, occasions et cahiers, lire mes listes et tirer des suggestions. Il ne voit que les recettes publiées. | En cours |
| US-60 | En tant que membre, je veux autoriser moi-même un assistant, afin de savoir qui lit les recettes. | À la connexion de l'assistant, l'appli demande de se connecter si besoin puis affiche un écran « Autoriser un assistant » : nom de l'assistant, adresse de retour, ce qu'il pourra et ne pourra pas faire, Autoriser et Refuser. Une application autre que Claude (adresse de retour hors claude.ai, claude.com et ordinateur local) est refusée avec un message. | En cours |
| US-61 | En tant que membre, je veux voir et retirer les accès donnés, afin de reprendre la main. | Profil → Assistant IA liste les assistants autorisés avec leur date ; « Retirer l'accès » demande une confirmation. Quel que soit le rôle du membre, un assistant n'écrit rien et ne voit ni brouillons, ni scans en cours, ni administration, même avec son jeton utilisé directement contre Supabase. | En cours |
