import { duree } from "./mesures";

// Résumé d'une recette pour les cartes de l'accueil, des listes et des cahiers
// (vue recette_resume).
export type RecetteResume = {
  id: number;
  titre: string;
  statut: "brouillon" | "publiee";
  classique: boolean;
  type_repas_id: number | null;
  cahier_id: number | null;
  page_numero: number | null;
  vignette_chemin: string | null;
  // V5 (US-65) : affichés sous le titre des cartes.
  duree_minutes?: number | null;
  type_repas_nom?: string | null;
};

export type CarteRecette = {
  id: number;
  titre: string;
  classique: boolean;
  pageNumero: number | null;
  vignette?: string;
  // Photo du plat (US-40) plutôt qu'un extrait du scan.
  photo: boolean;
  // US-65 : « 45 min · Dessert », sous le titre.
  detail?: string;
};

export const COLONNES_RESUME =
  "id, titre, statut, classique, type_repas_id, cahier_id, page_numero, vignette_chemin, duree_minutes, type_repas_nom";

export function enCartes(
  recettes: RecetteResume[],
  urls: Map<string, string>,
): CarteRecette[] {
  return recettes.map((r) => ({
    id: r.id,
    titre: r.titre,
    classique: r.classique,
    pageNumero: r.page_numero,
    vignette: r.vignette_chemin ? urls.get(r.vignette_chemin) : undefined,
    photo: r.vignette_chemin?.startsWith("photos/") ?? false,
    detail: detailRecette(r) || undefined,
  }));
}

// US-65 : durée et type de repas, quand ils sont connus.
export function detailRecette(
  r: Pick<RecetteResume, "duree_minutes" | "type_repas_nom">,
) {
  return [r.duree_minutes ? duree(r.duree_minutes) : null, r.type_repas_nom]
    .filter(Boolean)
    .join(" · ");
}
