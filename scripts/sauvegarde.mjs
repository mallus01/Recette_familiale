// Sauvegarde complète de l'appli sur Google Drive (audit du 22/12/2026, voir
// docs/guide-sauvegarde.md). Lancée chaque semaine par .github/workflows/sauvegarde.yml.
//
// 1. Exporte la base (schéma public : recettes, cahiers, listes… et les comptes) avec pg_dump.
// 2. Télécharge tous les fichiers du stockage Supabase (scans, photos, couvertures).
// 3. Range le tout dans une archive sauvegarde-AAAA-MM-JJ.tar.gz.
// 4. L'envoie dans le dossier « Sauvegardes Recettes familiales » de Google Drive, puis ne
//    garde que les plus récentes.
//
// Variables d'environnement (secrets GitHub, jamais dans le code) :
//   SUPABASE_DB_URL       chaîne de connexion « Session pooler » de la base
//   SUPABASE_URL          adresse du projet (https://….supabase.co)
//   SUPABASE_SECRET_KEY   clé secrète Supabase (lecture de tout le stockage)
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN   accès à Google Drive
//   SAUVEGARDES_A_GARDER  nombre d'archives gardées sur Drive (8 par défaut)
//   SAUVEGARDE_LOCALE=1   n'envoie rien sur Drive : l'archive reste dans le dossier courant

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, openAsBlob, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const NOM_DOSSIER_DRIVE = "Sauvegardes Recettes familiales";
const DRIVE = "https://www.googleapis.com/drive/v3";
const DRIVE_ENVOI = "https://www.googleapis.com/upload/drive/v3";
const JETON_GOOGLE = "https://oauth2.googleapis.com/token";

function variable(nom) {
  const valeur = process.env[nom]?.trim();
  if (!valeur) throw new Error(`Variable ${nom} manquante (GitHub → Settings → Secrets and variables → Actions)`);
  return valeur;
}

const locale = process.env.SAUVEGARDE_LOCALE === "1";
const aGarder = Math.max(1, Number.parseInt(process.env.SAUVEGARDES_A_GARDER ?? "8", 10) || 8);
const date = new Date().toISOString().slice(0, 10);
const nomArchive = `sauvegarde-${date}.tar.gz`;

const travail = mkdtempSync(join(tmpdir(), "sauvegarde-"));
const contenu = join(travail, `sauvegarde-${date}`);
mkdirSync(contenu);

try {
  const base = exporterBase();
  const fichiers = await exporterStockage();
  writeFileSync(join(contenu, "LISEZMOI.txt"), lisezMoi(base, fichiers));

  const archive = locale ? join(process.cwd(), nomArchive) : join(travail, nomArchive);
  execFileSync("tar", ["-czf", archive, "-C", travail, `sauvegarde-${date}`]);
  const taille = statSync(archive).size;
  console.log(`Archive ${nomArchive} : ${mo(taille)}`);

  if (locale) {
    console.log(`Sauvegarde locale : ${archive}`);
  } else {
    await envoyerSurDrive(archive, taille);
  }
} finally {
  rmSync(travail, { recursive: true, force: true });
}

// --- 1. Base de données ----------------------------------------------------------------

function exporterBase() {
  const url = variable("SUPABASE_DB_URL");
  // Les droits (GRANT aux rôles anon, authenticated…) sont gardés : sans eux, l'appli
  // restaurée ne lirait plus rien. Les propriétaires, eux, changent d'un projet à l'autre.
  const commun = ["--no-owner", "--dbname", url];
  // Tout le schéma de l'appli : tables, fonctions, règles d'accès et données.
  execFileSync("pg_dump", [...commun, "--schema=public", "--file", join(contenu, "base.sql")], {
    stdio: ["ignore", "inherit", "inherit"],
  });
  // Les comptes de connexion, sans lesquels les fiches membre ne se rattachent à personne.
  execFileSync(
    "pg_dump",
    [...commun, "--data-only", "--table=auth.users", "--table=auth.identities", "--file", join(contenu, "comptes.sql")],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
  const taille = statSync(join(contenu, "base.sql")).size + statSync(join(contenu, "comptes.sql")).size;
  console.log(`Base exportée : ${mo(taille)}`);
  return taille;
}

// --- 2. Fichiers du stockage -----------------------------------------------------------

async function exporterStockage() {
  const supabase = createClient(variable("SUPABASE_URL").replace(/\/+$/, "").replace(/\/(rest|auth)\/v1$/, ""), variable("SUPABASE_SECRET_KEY"), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) throw new Error(`Liste des espaces de stockage impossible : ${error.message}`);

  let total = 0;
  for (const bucket of buckets) {
    const chemins = await listerTout(supabase, bucket.id, "");
    for (const chemin of chemins) {
      const { data, error: erreur } = await supabase.storage.from(bucket.id).download(chemin);
      if (erreur || !data) throw new Error(`Téléchargement impossible : ${bucket.id}/${chemin} (${erreur?.message})`);
      const cible = join(contenu, "stockage", bucket.id, chemin);
      mkdirSync(dirname(cible), { recursive: true });
      writeFileSync(cible, Buffer.from(await data.arrayBuffer()));
    }
    console.log(`Stockage « ${bucket.id} » : ${chemins.length} fichiers`);
    total += chemins.length;
  }
  return total;
}

// Parcourt un dossier et ses sous-dossiers ; un élément sans id est un dossier.
async function listerTout(supabase, bucket, prefixe) {
  const chemins = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(prefixe, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`Liste impossible : ${bucket}/${prefixe} (${error.message})`);
    for (const element of data) {
      const chemin = prefixe ? `${prefixe}/${element.name}` : element.name;
      if (element.id) chemins.push(chemin);
      else chemins.push(...(await listerTout(supabase, bucket, chemin)));
    }
    if (data.length < 1000) return chemins;
  }
}

// --- 3. Envoi sur Google Drive ---------------------------------------------------------

async function envoyerSurDrive(archive, taille) {
  const jeton = await jetonGoogle();
  const entetes = { authorization: `Bearer ${jeton}` };
  const dossier = await dossierDrive(entetes);

  // Envoi en plusieurs morceaux possible (« resumable ») : nécessaire au-delà de 5 Mo.
  const session = await appelGoogle(`${DRIVE_ENVOI}/files?uploadType=resumable&fields=id`, {
    method: "POST",
    headers: {
      ...entetes,
      "content-type": "application/json; charset=utf-8",
      "x-upload-content-type": "application/gzip",
      "x-upload-content-length": String(taille),
    },
    body: JSON.stringify({ name: nomArchive, parents: [dossier], mimeType: "application/gzip" }),
  });
  const adresse = session.headers.get("location");
  if (!adresse) throw new Error("Google Drive n'a pas ouvert l'envoi");
  const envoi = await appelGoogle(adresse, {
    method: "PUT",
    headers: { "content-type": "application/gzip" },
    body: await openAsBlob(archive),
  });
  const { id } = await envoi.json();

  const { size } = await (await appelGoogle(`${DRIVE}/files/${id}?fields=size`, { headers: entetes })).json();
  if (Number(size) !== taille) throw new Error(`Archive incomplète sur Drive : ${size} octets sur ${taille}`);
  console.log(`Envoyée sur Google Drive, dossier « ${NOM_DOSSIER_DRIVE} »`);

  await nettoyerDrive(entetes, dossier);
}

async function jetonGoogle() {
  const reponse = await appelGoogle(JETON_GOOGLE, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: variable("GOOGLE_CLIENT_ID"),
      client_secret: variable("GOOGLE_CLIENT_SECRET"),
      refresh_token: variable("GOOGLE_REFRESH_TOKEN"),
      grant_type: "refresh_token",
    }),
  });
  return (await reponse.json()).access_token;
}

// Le dossier de sauvegarde, créé au premier passage. L'accès « drive.file » ne voit que
// les fichiers créés par cette sauvegarde : le reste du Drive lui est invisible.
async function dossierDrive(entetes) {
  const q = `name = '${NOM_DOSSIER_DRIVE}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const { files } = await (
    await appelGoogle(`${DRIVE}/files?${new URLSearchParams({ q, fields: "files(id)", spaces: "drive" })}`, { headers: entetes })
  ).json();
  if (files.length > 0) return files[0].id;
  const cree = await appelGoogle(`${DRIVE}/files?fields=id`, {
    method: "POST",
    headers: { ...entetes, "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ name: NOM_DOSSIER_DRIVE, mimeType: "application/vnd.google-apps.folder" }),
  });
  return (await cree.json()).id;
}

// Garde les SAUVEGARDES_A_GARDER archives les plus récentes ; les plus anciennes vont à la
// corbeille de Drive (récupérables 30 jours).
async function nettoyerDrive(entetes, dossier) {
  const q = `'${dossier}' in parents and name contains 'sauvegarde-' and trashed = false`;
  const { files } = await (
    await appelGoogle(
      `${DRIVE}/files?${new URLSearchParams({ q, orderBy: "createdTime desc", fields: "files(id,name)", pageSize: "100" })}`,
      { headers: entetes },
    )
  ).json();
  for (const ancien of files.slice(aGarder)) {
    await appelGoogle(`${DRIVE}/files/${ancien.id}`, {
      method: "PATCH",
      headers: { ...entetes, "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ trashed: true }),
    });
    console.log(`Ancienne sauvegarde mise à la corbeille : ${ancien.name}`);
  }
}

async function appelGoogle(url, options) {
  const reponse = await fetch(url, options);
  if (!reponse.ok) {
    const detail = await reponse.text().catch(() => "");
    throw new Error(`Google a refusé (${reponse.status}) : ${detail.slice(0, 300)}`);
  }
  return reponse;
}

// --- Divers ----------------------------------------------------------------------------

function lisezMoi(tailleBase, nbFichiers) {
  return `Sauvegarde de Recettes familiales du ${date}

base.sql      schéma public complet (tables, fonctions, règles d'accès) et ses données
comptes.sql   comptes de connexion (auth.users, auth.identities), données seules
stockage/     tous les fichiers du stockage Supabase, rangés par espace puis par chemin

Base : ${mo(tailleBase)} · fichiers : ${nbFichiers}
Restauration : voir docs/guide-sauvegarde.md dans le dépôt.
`;
}

function mo(octets) {
  return `${(octets / 1024 / 1024).toFixed(1)} Mo`;
}
