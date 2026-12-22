# Connecter Claude aux recettes (V4, sprint 13)

L'appli expose un connecteur MCP (Model Context Protocol) à l'adresse `https://<appli>/api/mcp`. Claude, ou un autre assistant compatible, l'interroge pendant une conversation pour chercher et lire les recettes de la famille. Chaque membre autorise lui-même l'assistant, avec son propre compte ; l'assistant n'a jamais plus de droits qu'un lecteur et n'écrit rien.

## Comment ça marche

1. Dans Claude, le membre ajoute un connecteur personnalisé avec l'adresse `https://<appli>/api/mcp`.
2. Claude appelle le connecteur sans jeton ; l'appli répond 401 et indique (`/api/mcp/ressource`) que les jetons viennent du serveur OAuth 2.1 de Supabase (`https://<projet>.supabase.co/auth/v1`).
3. Claude s'inscrit auprès de Supabase (inscription automatique des clients) et ouvre l'autorisation. Supabase envoie le membre sur l'écran `/oauth/consentement` de l'appli (connexion d'abord si besoin).
4. Le membre touche « Autoriser Claude ». Supabase remet à Claude un jeton au nom du membre, avec la revendication `client_id`.
5. Claude appelle les outils du connecteur avec ce jeton. Les règles d'accès de la base s'appliquent comme pour le membre, ramenées à la lecture seule d'un lecteur (migration `20261222090000_acces_ia.sql`).

Outils proposés : `chercher_recettes`, `lire_recette`, `lister_classements`, `lire_mes_listes`, `suggerer_recettes`.

## Réglages à faire une fois (administrateur)

1. **Coller la migration** `supabase/migrations/20261222090000_acces_ia.sql` dans SQL Editor (rejouable). Requête de contrôle : `select count(*) from pg_policies where policyname like 'assistant ia sans %';` doit donner un nombre positif (3 par table).
2. **Activer le serveur OAuth** : Supabase → Authentication → OAuth Server → activer « OAuth 2.1 server » (en bêta, inclus dans l'offre gratuite).
   - **Authorization path** : `/oauth/consentement`
   - **Allow Dynamic OAuth Apps** (inscription automatique des clients) : activé (Claude s'inscrit tout seul ; l'écran d'autorisation n'accepte que les assistants qui reviennent vers claude.ai, claude.com ou l'ordinateur local).
3. **Vérifier l'adresse du site** : Authentication → URL Configuration → Site URL = l'adresse complète de l'appli, `https://recette-familiale.vercel.app`, avec `https://` et sans `/` à la fin. Elle se modifie sur cette page, pas sur la page OAuth Server. L'écran d'autorisation est cherché à Site URL + Authorization path.
4. **Vérifier l'annonce du serveur** : ouvrir `https://<projet>.supabase.co/.well-known/oauth-authorization-server/auth/v1` ; la réponse doit être du JSON avec `registration_endpoint`.
5. **Clés de signature (recommandé)** : Authentication → JWT Keys (ou Signing Keys) → passer à une clé asymétrique (ES256 ou RS256) si ce n'est pas déjà fait. Le connecteur vérifie alors les jetons sans appel à Supabase. Avec l'ancienne clé partagée, ça marche aussi, avec un appel de vérification par requête.

Aucune nouvelle variable d'environnement dans Vercel.

## Connecter Claude (chaque membre)

Les étapes sont aussi dans Profil → Assistant IA, avec l'adresse à copier.

1. Sur claude.ai, sur un ordinateur : page des connecteurs (claude.ai/customize/connectors) → « Ajouter » → « Ajouter un connecteur personnalisé ».
2. Coller `https://<appli>/api/mcp`, garder la connexion OAuth avec l'inscription automatique (DCR), valider.
3. « Se connecter » : l'appli s'ouvre, se connecter si besoin, puis « Autoriser Claude ».
4. Dans une conversation : bouton « + » → Connecteurs → activer « Recettes familiales ». Le connecteur marche aussi dans l'appli Claude du téléphone. L'offre gratuite de Claude permet un connecteur personnalisé.

Exemples de questions : « Que cuisiner avec de la rhubarbe, dans nos recettes de famille ? », « Donne-moi la recette du clafoutis de mamie pour 8 personnes ».

## Retirer un accès

Profil → Assistant IA → « Retirer l'accès ». Claude ne peut plus renouveler son jeton ; celui en cours expire au plus tard une heure après (durée des jetons de Supabase).

## Ce que l'assistant ne peut pas faire

- Écrire quoi que ce soit (recettes, listes, photos, stockage, réglages), même avec un compte administrateur : règles restrictives « assistant ia sans insert / update / delete » sur toutes les tables et sur le stockage, et contrôle dans les fonctions qui écrivent pour le membre.
- Voir les brouillons, les pages scannées en cours ou l'administration : `role_actuel()` vaut « lecteur » pour un jeton d'assistant.
- Utiliser un jeton de session de l'appli : le connecteur n'accepte que les jetons remis par le serveur OAuth (revendication `client_id`).

**À retenir pour la suite** : une nouvelle table doit recevoir les mêmes règles restrictives. Relancer la boucle `do $$ … $$` de la migration `acces_ia` après sa création suffit.

## En cas de problème

- « Couldn't reach the MCP server » dans Claude : vérifier que `https://<appli>/api/mcp/ressource` répond du JSON, et l'étape 4 des réglages.
- « requested path is invalid » (page de Supabase) : vérifier d'abord que la Site URL commence par `https://` (étape 3), que l'Authorization path ne contient que `/oauth/consentement`, et que l'adresse donnée à Claude est celle de l'appli, pas celle de Supabase. Supprimer ensuite le connecteur dans Claude et le recréer.
- Erreur à l'inscription de Claude : l'inscription automatique des clients n'est pas activée (étape 2).
- L'écran « Cette application n'est pas un assistant reconnu » : l'adresse de retour n'est ni claude.ai, ni claude.com, ni l'ordinateur local. Pour un autre assistant, ajouter son hôte à `HOTES_ASSISTANTS` dans `src/lib/assistant/jeton.ts`.
- Claude ne trouve aucune recette : seules les recettes publiées sont visibles.
