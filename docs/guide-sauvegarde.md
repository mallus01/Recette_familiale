# Régler la sauvegarde sur Google Drive

L'offre gratuite de Supabase ne fait aucune sauvegarde. Une tâche GitHub Actions (`.github/workflows/sauvegarde.yml`) le fait à sa place, **chaque dimanche vers 4 h 23 (heure de Paris en hiver)** :

1. elle exporte toute la base : recettes, cahiers, listes, membres et comptes de connexion ;
2. elle télécharge tous les fichiers du stockage : scans, photos, couvertures, images des filtres ;
3. elle envoie le tout dans une archive `sauvegarde-AAAA-MM-JJ.tar.gz`, dans le dossier **Sauvegardes Recettes familiales** de ton Google Drive ;
4. elle garde les 8 dernières (deux mois) et met les plus anciennes à la corbeille de Drive.

La tâche n'a accès qu'aux fichiers qu'elle a créés elle-même (accès « drive.file ») : le reste de ton Drive lui est invisible. Compte environ 20 minutes pour la mise en place, à faire une seule fois.

## 1. Récupérer deux valeurs dans Supabase

1. Supabase → ton projet → bouton **Connect** en haut → onglet **Connection String** → **Session pooler**. Copier l'adresse (`postgresql://postgres.xxxx:[YOUR-PASSWORD]@aws-…pooler.supabase.com:5432/postgres`) et remplacer `[YOUR-PASSWORD]` par le mot de passe de la base. Mot de passe oublié : Project Settings → Database → **Reset database password** (l'appli n'utilise pas ce mot de passe, le changer ne casse rien).
2. Project Settings → **API Keys** → **Secret keys** : copier la clé secrète (`sb_secret_…`), la même que `SUPABASE_SECRET_KEY` dans Vercel.

Le « Session pooler » est nécessaire : GitHub ne sait pas joindre l'adresse directe de la base.

## 2. Autoriser l'accès à Google Drive

Sur ordinateur, connecté au compte Google qui recevra les sauvegardes.

1. Ouvrir [console.cloud.google.com](https://console.cloud.google.com), créer un projet nommé `Sauvegarde recettes`.
2. Menu → **APIs & Services** → **Library** → chercher **Google Drive API** → **Enable**.
3. Menu → **Google Auth Platform** (ou « OAuth consent screen ») → **Get started** :
   - App name : `Sauvegarde recettes`, e-mail : le tien ;
   - Audience : **External** ;
   - accepter et créer.
4. Toujours dans Google Auth Platform → **Audience** → **Publish app** → confirmer. Le statut passe à **In production**. Cette étape compte : en mode « Testing », Google coupe l'accès au bout de 7 jours. Aucune validation par Google n'est demandée, car l'accès « drive.file » ne touche que les fichiers créés par la sauvegarde.
5. **Clients** → **Create client** :
   - Application type : **Web application** ;
   - Authorized redirect URIs : ajouter `https://developers.google.com/oauthplayground` ;
   - **Create**, puis copier le **Client ID** et le **Client secret**.
6. Ouvrir [developers.google.com/oauthplayground](https://developers.google.com/oauthplayground) :
   - roue dentée en haut à droite → cocher **Use your own OAuth credentials** → coller le Client ID et le Client secret ;
   - à gauche, dans la case « Input your own scopes », taper `https://www.googleapis.com/auth/drive.file` → **Authorize APIs** ;
   - choisir ton compte Google. L'écran « Google n'a pas validé cette application » est normal : c'est ta propre application. **Paramètres avancés** → **Accéder à Sauvegarde recettes** → **Continuer** ;
   - **Exchange authorization code for tokens** → copier le **Refresh token** (commence par `1//`).

## 3. Donner les valeurs à GitHub

github.com → dépôt `Recette_familiale` → Settings → Secrets and variables → Actions → **New repository secret**. `SUPABASE_URL` existe déjà (tâche anti-pause) ; créer les cinq autres :

| Name | Secret |
| --- | --- |
| `SUPABASE_DB_URL` | l'adresse « Session pooler » avec le mot de passe (étape 1.1) |
| `SUPABASE_SECRET_KEY` | la clé `sb_secret_…` (étape 1.2) |
| `GOOGLE_CLIENT_ID` | le Client ID (étape 2.5) |
| `GOOGLE_CLIENT_SECRET` | le Client secret (étape 2.5) |
| `GOOGLE_REFRESH_TOKEN` | le Refresh token (étape 2.6) |

## 4. Lancer une première sauvegarde

Dépôt → onglet **Actions** → **Sauvegarde sur Google Drive** → **Run workflow**. Après une à trois minutes, la ligne passe au vert. Dans Google Drive, le dossier **Sauvegardes Recettes familiales** contient l'archive du jour.

L'alerte par e-mail en cas d'échec est celle de la tâche anti-pause (voir `docs/guide-anti-pause.md`, étape 4). Messages d'erreur fréquents :

| Message dans le détail de la tâche | Cause |
| --- | --- |
| `Variable … manquante` | un secret n'a pas été créé, ou son nom est mal tapé |
| `password authentication failed` | mot de passe de la base faux dans `SUPABASE_DB_URL` |
| `server version mismatch` | la base est passée à une version de Postgres plus récente : changer `postgresql-client-17` dans `sauvegarde.yml` |
| `Google a refusé (400) : … invalid_grant` | le Refresh token a expiré (application restée en « Testing » : refaire les étapes 2.4 et 2.6) |

## Contenu d'une archive

| Élément | Contenu |
| --- | --- |
| `base.sql` | tout le schéma de l'appli (tables, fonctions, règles d'accès) et ses données |
| `comptes.sql` | les comptes de connexion (`auth.users`, `auth.identities`), données seules |
| `stockage/images/…` | chaque fichier du stockage, au même chemin que dans Supabase |
| `LISEZMOI.txt` | date, taille de la base, nombre de fichiers |

## Restaurer

À faire avec l'aide de Claude, dans un **nouveau** projet Supabase vide (jamais par-dessus le projet en service). L'ordre compte, car les fiches membre pointent vers les comptes :

```bash
tar -xzf sauvegarde-AAAA-MM-JJ.tar.gz && cd sauvegarde-AAAA-MM-JJ
# 1. Vider le schéma public créé par défaut dans le nouveau projet
psql "$NOUVELLE_DB_URL" -c "drop schema public cascade"
# 2. Les comptes d'abord, sans déclencher la création automatique des fiches membre
PGOPTIONS='-c session_replication_role=replica' psql "$NOUVELLE_DB_URL" -v ON_ERROR_STOP=1 -f comptes.sql
# 3. Puis tout le reste
psql "$NOUVELLE_DB_URL" -v ON_ERROR_STOP=1 -f base.sql
```

Ensuite, recréer l'espace de stockage `images` (privé) et ses règles d'accès en collant, dans cet ordre, les trois migrations qui touchent au stockage (`20261107120000_stockage_images.sql`, `20261113090000_photos.sql`, `20261123190000_securite.sql`), renvoyer les fichiers de `stockage/images/` au même chemin (petit script avec la clé secrète), puis changer `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` et `SUPABASE_SECRET_KEY` dans Vercel, et refaire les réglages de `docs/guide-connexion.md`.

La restauration de la base a été vérifiée sur une base de test le 22/12/2026 (étapes 2 et 3 ci-dessus, sans erreur).

## Lancer une sauvegarde sur son ordinateur

Avec `pg_dump` 17 et Node 22 installés, les mêmes variables dans le terminal, et `SAUVEGARDE_LOCALE=1` : l'archive reste dans le dossier courant, rien n'est envoyé sur Drive.

```bash
SAUVEGARDE_LOCALE=1 node scripts/sauvegarde.mjs
```
