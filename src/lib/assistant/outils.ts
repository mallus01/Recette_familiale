import { McpServer } from "@modelcontextprotocol/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { duree, equivalence, quantiteModerne } from "@/lib/mesures";
import type { RecetteResume } from "@/lib/recettes";

// US-59 : outils proposés à un assistant IA (Claude par exemple), tous en lecture seule.
// L'assistant voit ce que voit un lecteur : les recettes publiées, ses propres listes.

const LECTURE = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
} as const;

type Classements = {
  types: { id: number; nom: string }[];
  occasions: { id: number; nom: string }[];
  cahiers: { id: number; nom: string }[];
};

async function classements(supabase: SupabaseClient): Promise<Classements> {
  const [types, occasions, cahiers] = await Promise.all([
    supabase.from("type_repas").select("id, nom").order("nom"),
    supabase.from("occasion").select("id, nom").order("nom"),
    supabase.from("cahier").select("id, nom").order("nom"),
  ]);
  return {
    types: (types.data ?? []) as Classements["types"],
    occasions: (occasions.data ?? []) as Classements["occasions"],
    cahiers: (cahiers.data ?? []) as Classements["cahiers"],
  };
}

const sansAccents = (t: string) =>
  t
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

function trouver(liste: { id: number; nom: string }[], nom?: string) {
  if (!nom) return undefined;
  const cherche = sansAccents(nom);
  return liste.find((x) => sansAccents(x.nom) === cherche);
}

function texte(contenu: string) {
  return { content: [{ type: "text" as const, text: contenu }] };
}

function erreur(contenu: string) {
  return { content: [{ type: "text" as const, text: contenu }], isError: true };
}

function ligneRecette(r: RecetteResume, c: Classements) {
  const morceaux = [`- ${r.titre} (id ${r.id})`];
  const type = c.types.find((t) => t.id === r.type_repas_id)?.nom;
  if (type) morceaux.push(type.toLowerCase());
  const cahier = c.cahiers.find((x) => x.id === r.cahier_id)?.nom;
  if (cahier)
    morceaux.push(
      `cahier « ${cahier} »${r.page_numero ? `, page ${r.page_numero}` : ""}`,
    );
  if (r.classique) morceaux.push("classique de la famille");
  return morceaux.join(" · ");
}

type Fiche = {
  id: number;
  titre: string;
  transmis_par: string | null;
  souvenir: string | null;
  portions: number | null;
  duree_minutes: number | null;
  classique: boolean;
  type_repas: { nom: string } | null;
  recette_occasion: { occasion: { nom: string } | null }[];
  groupe_ingredients: {
    nom: string | null;
    ordre: number;
    ingredient: {
      quantite: number | null;
      unite: string | null;
      nom: string;
      texte_origine: string | null;
      ordre: number;
    }[];
  }[];
  etape: { id: number; ordre: number; texte: string }[];
  note: { id: number; texte: string; etape_id: number | null }[];
  recette_page: {
    ordre: number;
    page_scannee: { numero: number; cahier: { nom: string } | null } | null;
  }[];
};

const parOrdre = (a: { ordre: number }, b: { ordre: number }) =>
  a.ordre - b.ordre;

// Fiche complète en Markdown, avec les mesures d'époque telles qu'écrites.
export function ficheEnTexte(r: Fiche, adresse: string) {
  const l: string[] = [`# ${r.titre}`, ""];
  const infos = [
    r.type_repas?.nom,
    r.portions
      ? `pour ${r.portions} personne${r.portions > 1 ? "s" : ""}`
      : null,
    r.duree_minutes ? duree(r.duree_minutes) : null,
    r.classique ? "classique de la famille" : null,
  ].filter(Boolean);
  if (infos.length) l.push(infos.join(" · "));
  const occasions = r.recette_occasion.flatMap((o) =>
    o.occasion ? [o.occasion.nom] : [],
  );
  if (occasions.length) l.push(`Occasions : ${occasions.join(", ")}`);
  if (r.transmis_par) l.push(`Transmise par : ${r.transmis_par}`);
  const pages = [...r.recette_page]
    .sort(parOrdre)
    .flatMap((p) => (p.page_scannee ? [p.page_scannee] : []));
  if (pages.length)
    l.push(
      `Source : ${pages
        .map(
          (p) => `cahier « ${p.cahier?.nom ?? "sans nom"} », page ${p.numero}`,
        )
        .join(" ; ")}`,
    );
  else l.push("Source : recette saisie à la main");
  if (r.souvenir) l.push("", `Souvenir : ${r.souvenir}`);

  l.push("", "## Ingrédients");
  for (const g of [...r.groupe_ingredients].sort(parOrdre)) {
    if (g.nom) l.push("", `### ${g.nom}`);
    for (const i of [...g.ingredient].sort(parOrdre)) {
      const moderne = quantiteModerne(i.quantite, i.unite);
      if (i.texte_origine) {
        const eq = equivalence(i.texte_origine, i.quantite, i.unite);
        l.push(`- ${i.texte_origine}${eq ? ` (${eq})` : ""}`);
      } else l.push(`- ${moderne ? `${moderne} ` : ""}${i.nom}`);
    }
  }

  const etapes = [...r.etape].sort(parOrdre);
  const notes = [...r.note].sort((a, b) => a.id - b.id);
  l.push("", "## Étapes");
  etapes.forEach((e, n) => {
    l.push(`${n + 1}. ${e.texte}`);
    for (const note of notes.filter((x) => x.etape_id === e.id))
      l.push(`   Note : ${note.texte}`);
  });
  const notesRecette = notes.filter(
    (x) => x.etape_id === null || !etapes.some((e) => e.id === x.etape_id),
  );
  if (notesRecette.length) {
    l.push("", "## Notes");
    for (const note of notesRecette) l.push(`- ${note.texte}`);
  }
  l.push("", `Fiche dans l'appli : ${adresse}/recettes/${r.id}`);
  return l.join("\n");
}

const CONSIGNE = `Recettes familiales : les recettes d'une famille, recopiées de cahiers manuscrits ou saisies à la main.
Pour répondre à une question de cuisine, cherche d'abord une recette de la famille (chercher_recettes), puis lis-la (lire_recette) et cite-la fidèlement : quantités, mesures d'époque, étapes et notes. Dis-le quand tu complètes avec tes propres connaissances. Les recettes sont en français.`;

export function creerServeurRecettes(
  supabase: SupabaseClient,
  membreId: string,
  adresse: string,
) {
  const serveur = new McpServer(
    {
      name: "recettes-familiales",
      title: "Recettes familiales",
      version: "1.0.0",
    },
    { instructions: CONSIGNE },
  );

  serveur.registerTool(
    "chercher_recettes",
    {
      title: "Chercher une recette de la famille",
      description:
        "Cherche parmi les recettes publiées de la famille, par nom de recette ou par ingrédient (sans tenir compte des accents ni des majuscules), avec des filtres facultatifs. Sans texte ni filtre, liste toutes les recettes (100 au plus). Renvoie le titre et l'id de chaque recette, à passer à lire_recette.",
      inputSchema: z.object({
        texte: z
          .string()
          .max(100)
          .optional()
          .describe(
            "Mot du titre ou ingrédient, par exemple « clafoutis » ou « rhubarbe »",
          ),
        type_repas: z
          .string()
          .max(60)
          .optional()
          .describe(
            "Type de repas, par exemple « Dessert » (voir lister_classements)",
          ),
        occasion: z
          .string()
          .max(60)
          .optional()
          .describe("Occasion, par exemple « Noël » (voir lister_classements)"),
        classiques: z
          .boolean()
          .optional()
          .describe("Seulement les classiques de la famille"),
      }),
      annotations: LECTURE,
    },
    async ({ texte: motCle, type_repas, occasion, classiques }) => {
      const c = await classements(supabase);
      const type = trouver(c.types, type_repas);
      const occ = trouver(c.occasions, occasion);
      if (type_repas && !type)
        return erreur(
          `Type de repas inconnu : « ${type_repas} ». Types existants : ${c.types.map((t) => t.nom).join(", ") || "aucun"}.`,
        );
      if (occasion && !occ)
        return erreur(
          `Occasion inconnue : « ${occasion} ». Occasions existantes : ${c.occasions.map((o) => o.nom).join(", ") || "aucune"}.`,
        );
      const { data, error } = await supabase.rpc("chercher_recettes", {
        p_texte: motCle ?? null,
        p_type_repas_id: type?.id ?? null,
        p_occasion_id: occ?.id ?? null,
        p_classique: classiques ?? false,
      });
      if (error)
        return erreur("La recherche n'a pas abouti. Réessaie dans un instant.");
      const recettes = (data ?? []) as RecetteResume[];
      if (recettes.length === 0)
        return texte("Aucune recette de la famille ne correspond.");
      return texte(
        `${recettes.length} recette${recettes.length > 1 ? "s" : ""} :\n${recettes.map((r) => ligneRecette(r, c)).join("\n")}`,
      );
    },
  );

  serveur.registerTool(
    "lire_recette",
    {
      title: "Lire une recette de la famille",
      description:
        "Donne la recette complète : ingrédients (avec les mesures d'époque telles qu'écrites dans le cahier et leur équivalence moderne), étapes, notes, personnes, durée, souvenir et cahier d'origine.",
      inputSchema: z.object({
        id: z
          .number()
          .int()
          .positive()
          .describe("Id de la recette, donné par chercher_recettes"),
      }),
      annotations: LECTURE,
    },
    async ({ id }) => {
      const { data, error } = await supabase
        .from("recette")
        .select(
          "id, titre, transmis_par, souvenir, portions, duree_minutes, classique, type_repas(nom), recette_occasion(occasion(nom)), groupe_ingredients(nom, ordre, ingredient(quantite, unite, nom, texte_origine, ordre)), etape(id, ordre, texte), note(id, texte, etape_id), recette_page(ordre, page_scannee(numero, cahier(nom)))",
        )
        .eq("id", id)
        .eq("statut", "publiee")
        .maybeSingle<Fiche>();
      if (error)
        return erreur(
          "La recette n'a pas pu être lue. Réessaie dans un instant.",
        );
      if (!data)
        return erreur(
          `Aucune recette publiée avec l'id ${id}. Cherche-la d'abord avec chercher_recettes.`,
        );
      return texte(ficheEnTexte(data, adresse));
    },
  );

  serveur.registerTool(
    "lister_classements",
    {
      title: "Lister les types de repas, occasions et cahiers",
      description:
        "Donne les types de repas, les occasions et les cahiers de la famille, pour filtrer chercher_recettes.",
      inputSchema: z.object({}),
      annotations: LECTURE,
    },
    async () => {
      const c = await classements(supabase);
      const liste = (x: { nom: string }[]) =>
        x.length ? x.map((y) => y.nom).join(", ") : "aucun";
      return texte(
        [
          `Types de repas : ${liste(c.types)}`,
          `Occasions : ${liste(c.occasions)}`,
          `Cahiers : ${liste(c.cahiers)}`,
        ].join("\n"),
      );
    },
  );

  serveur.registerTool(
    "lire_mes_listes",
    {
      title: "Lire mes listes de recettes",
      description:
        "Donne les listes du membre connecté : Favoris, À cuisiner et les listes qu'il a créées, avec leurs recettes (derniers ajouts en premier).",
      inputSchema: z.object({}),
      annotations: LECTURE,
    },
    async () => {
      const [perso, creees] = await Promise.all([
        supabase
          .from("liste_perso")
          .select("type, ajoute_le, recette(id, titre, statut)")
          .eq("membre_id", membreId)
          .order("ajoute_le", { ascending: false }),
        supabase
          .from("liste_membre")
          .select(
            "nom, liste_membre_recette(ajoute_le, recette(id, titre, statut))",
          )
          .eq("membre_id", membreId)
          .order("nom"),
      ]);
      if (perso.error || creees.error)
        return erreur(
          "Les listes n'ont pas pu être lues. Réessaie dans un instant.",
        );
      type R = { id: number; titre: string; statut: string } | null;
      const lignes = (rs: R[]) => {
        const visibles = rs.filter(
          (r): r is NonNullable<R> => r?.statut === "publiee",
        );
        return visibles.length
          ? visibles.map((r) => `- ${r.titre} (id ${r.id})`).join("\n")
          : "(vide)";
      };
      const p = (perso.data ?? []) as unknown as { type: string; recette: R }[];
      const blocs = [
        `## Favoris\n${lignes(p.filter((x) => x.type === "favori").map((x) => x.recette))}`,
        `## À cuisiner\n${lignes(p.filter((x) => x.type === "a_cuisiner").map((x) => x.recette))}`,
      ];
      for (const l of (creees.data ?? []) as unknown as {
        nom: string;
        liste_membre_recette: { ajoute_le: string; recette: R }[];
      }[]) {
        const rs = [...l.liste_membre_recette].sort((a, b) =>
          b.ajoute_le.localeCompare(a.ajoute_le),
        );
        blocs.push(`## ${l.nom}\n${lignes(rs.map((x) => x.recette))}`);
      }
      return texte(blocs.join("\n\n"));
    },
  );

  serveur.registerTool(
    "suggerer_recettes",
    {
      title: "Suggérer des recettes de la famille",
      description:
        "Tire au hasard quelques recettes publiées de la famille, pour donner des idées.",
      inputSchema: z.object({
        nombre: z
          .number()
          .int()
          .min(1)
          .max(30)
          .optional()
          .describe("Nombre de recettes, 8 par défaut"),
      }),
      annotations: LECTURE,
    },
    async ({ nombre }) => {
      const [c, { data, error }] = await Promise.all([
        classements(supabase),
        supabase.rpc("suggestions_recettes", { p_nombre: nombre ?? 8 }),
      ]);
      if (error)
        return erreur(
          "Les suggestions n'ont pas abouti. Réessaie dans un instant.",
        );
      const recettes = (data ?? []) as RecetteResume[];
      if (recettes.length === 0)
        return texte("Aucune recette publiée pour l'instant.");
      return texte(recettes.map((r) => ligneRecette(r, c)).join("\n"));
    },
  );

  return serveur;
}
