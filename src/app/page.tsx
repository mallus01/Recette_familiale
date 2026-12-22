import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Carte, CarteIdee, GrandeCarte, Rangee } from "@/components/cartes";
import { Couverture } from "@/components/couverture";
import { Page } from "@/components/mise-en-page";
import {
  dateDuJour,
  rangeeDuMoment,
  salutation,
  sansDoublons,
} from "@/lib/accueil";
import { membreConnecte } from "@/lib/membre";
import { COLONNES_RESUME, enCartes, type RecetteResume } from "@/lib/recettes";
import { urlsSignees } from "@/lib/supabase/images";
import { creerClientServeur } from "@/lib/supabase/serveur";
import { TEST_CARTES } from "@/lib/test-ab";
import { Recherche } from "./recherche";
import { RelancerSuggestions } from "./relancer-suggestions";
import { SuiviACuisiner } from "./suivi-a-cuisiner";

// US-30 : accueil avec recherche, filtres et rangées. V5 (US-62 à US-67) : salutation,
// idée du jour, rangée du moment, rangées personnelles tirées du journal de cuisine.
export default function Accueil() {
  return (
    <Page large>
      <Suspense
        fallback={
          <>
            <h1 className="text-2xl font-semibold tracking-tight">
              Recettes familiales
            </h1>
            <p className="text-taupe">Chargement…</p>
          </>
        }
      >
        <Contenu />
      </Suspense>
    </Page>
  );
}

type Moment = { id: number; nom: string; dans_jours: number };
type Proposee = RecetteResume & { raison_titre: string };

async function Contenu() {
  const membre = await membreConnecte();
  if (!membre) redirect("/connexion");
  const supabase = await creerClientServeur();

  const [
    { data: types },
    { data: occasions },
    { data: liste },
    { data: cahiers },
    { data: variante },
    { data: test },
    { data: idees },
    { data: moments },
    { data: classiquesBrut },
    { data: aimeesBrut },
    { data: redecouvrirBrut },
  ] = await Promise.all([
    supabase.from("type_repas").select("id, nom, image_chemin").order("nom"),
    supabase.from("occasion").select("id, nom, image_chemin").order("nom"),
    supabase
      .from("liste_perso")
      .select("recette_id, ajoute_le")
      .eq("membre_id", membre.id)
      .eq("type", "a_cuisiner")
      .order("ajoute_le", { ascending: false }),
    supabase
      .from("cahier")
      .select("id, nom, couverture_chemin")
      .order("cree_le"),
    // V3 : variante du test A/B des cartes À cuisiner (gagnante une fois terminé).
    supabase.rpc("variante_ab", { p_test: TEST_CARTES }),
    supabase
      .from("test_ab")
      .select("statut")
      .eq("code", TEST_CARTES)
      .maybeSingle(),
    supabase.rpc("idee_du_jour"),
    supabase.rpc("occasion_du_moment", { p_jours: 21 }),
    supabase.rpc("chercher_recettes", { p_classique: true }),
    supabase.rpc("parce_que_tu_as_aime", { p_nombre: 12 }),
    supabase.rpc("a_redecouvrir", { p_nombre: 12 }),
  ]);
  const grandes = variante === "grandes";
  const testEnCours = test?.statut === "en_cours";
  const idee = ((idees ?? []) as RecetteResume[])[0];
  const moment = ((moments ?? []) as Moment[])[0];

  const idsACuisiner = (liste ?? []).map((l) => l.recette_id as number);
  const [
    { data: aCuisinerBrut },
    { data: duMomentBrut },
    { data: detailIdee },
  ] = await Promise.all([
    idsACuisiner.length
      ? supabase
          .from("recette_resume")
          .select(COLONNES_RESUME)
          .in("id", idsACuisiner)
      : Promise.resolve({ data: [] }),
    moment
      ? supabase.rpc("chercher_recettes", { p_occasion_id: moment.id })
      : Promise.resolve({ data: [] }),
    idee
      ? supabase
          .from("recette")
          .select("transmis_par, souvenir")
          .eq("id", idee.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const aCuisiner = idsACuisiner
    .map((id) => (aCuisinerBrut as RecetteResume[]).find((r) => r.id === id))
    .filter((r): r is RecetteResume => Boolean(r));

  // Une recette une seule fois à l'écran, dans l'ordre des rangées.
  const vues = new Set<number>(idee ? [idee.id] : []);
  const duMoment = sansDoublons((duMomentBrut ?? []) as RecetteResume[], vues);
  const aimees = sansDoublons((aimeesBrut ?? []) as Proposee[], vues);
  const redecouvrir = sansDoublons(
    (redecouvrirBrut ?? []) as RecetteResume[],
    vues,
  );
  const classiques = sansDoublons(
    (classiquesBrut ?? []) as RecetteResume[],
    vues,
  );

  // US-64 et US-67 : en dernier, des recettes pas encore essayées dès que le journal en
  // dit assez, sinon des suggestions au hasard équilibrées entre les types de repas.
  const exclure = [...vues];
  const { data: essayer } = await supabase.rpc("pas_encore_essayees", {
    p_nombre: 8,
    p_exclure: exclure,
  });
  const pasEncore = ((essayer ?? []) as RecetteResume[]).length >= 3;
  const { data: auHasard } = pasEncore
    ? { data: essayer }
    : await supabase.rpc("suggestions_equilibrees", {
        p_nombre: 8,
        p_exclure: exclure,
      });
  const proposees = (auHasard ?? []) as RecetteResume[];

  const listeCahiers = (cahiers ?? []) as {
    id: number;
    nom: string;
    couverture_chemin: string | null;
  }[];

  const urls = await urlsSignees([
    ...[
      ...(idee ? [idee] : []),
      ...aCuisiner,
      ...duMoment,
      ...aimees,
      ...redecouvrir,
      ...classiques,
      ...proposees,
    ].flatMap((r) => (r.vignette_chemin ? [r.vignette_chemin] : [])),
    ...listeCahiers.flatMap((c) =>
      c.couverture_chemin ? [c.couverture_chemin] : [],
    ),
    ...[...(types ?? []), ...(occasions ?? [])].flatMap((v) =>
      v.image_chemin ? [v.image_chemin as string] : [],
    ),
  ]);
  // US-37 : image de chaque valeur de filtre (icône par défaut sinon).
  const avecImage = (
    l: { id: number; nom: string; image_chemin: string | null }[] | null,
  ) =>
    (l ?? []).map((v) => ({
      id: v.id,
      nom: v.nom,
      image: v.image_chemin ? urls.get(v.image_chemin) : undefined,
    }));
  const cartes = (l: RecetteResume[]) =>
    enCartes(l, urls).map((r) => <Carte key={r.id} recette={r} />);
  const titreMoment = moment
    ? rangeeDuMoment(moment.nom, moment.dans_jours)
    : null;
  const detailIdeeLu = detailIdee as {
    transmis_par: string | null;
    souvenir: string | null;
  } | null;

  return (
    <>
      <header className="flex flex-col gap-0.5">
        <h1 className="text-2xl font-semibold tracking-tight">
          {salutation(membre.prenom)}
        </h1>
        <p className="text-taupe first-letter:uppercase">{dateDuJour()}</p>
      </header>
      <Recherche typesRepas={avecImage(types)} occasions={avecImage(occasions)}>
        <div className="flex flex-col gap-8">
          {idee ? (
            <div className="flex flex-col gap-2">
              <CarteIdee
                recette={enCartes([idee], urls)[0]}
                transmisPar={detailIdeeLu?.transmis_par ?? null}
                souvenir={detailIdeeLu?.souvenir ?? null}
              />
              {aCuisiner.length === 0 ? (
                <p className="text-sm leading-relaxed text-taupe">
                  Touche « + À cuisiner » sur une fiche pour retrouver la
                  recette ici.
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-taupe">
              Aucune recette publiée pour l’instant.
            </p>
          )}

          {titreMoment && duMoment.length > 0 ? (
            <Rangee titre={titreMoment.titre} sousTitre={titreMoment.sousTitre}>
              {cartes(duMoment)}
            </Rangee>
          ) : null}

          {aCuisiner.length > 0 ? (
            <Rangee titre="À cuisiner" aimantee={grandes}>
              <Suivi actif={testEnCours}>
                {enCartes(aCuisiner, urls).map((r) =>
                  grandes ? (
                    <GrandeCarte key={r.id} recette={r} />
                  ) : (
                    <Carte key={r.id} recette={r} />
                  ),
                )}
              </Suivi>
            </Rangee>
          ) : null}

          {aimees.length > 0 ? (
            <Rangee titre="Parce que tu as aimé…">
              {enCartes(aimees, urls).map((r, k) => (
                <Carte
                  key={r.id}
                  recette={r}
                  detail={`Comme « ${aimees[k].raison_titre} »`}
                />
              ))}
            </Rangee>
          ) : null}

          {redecouvrir.length > 0 ? (
            <Rangee
              titre="À redécouvrir"
              sousTitre="Pas cuisinées depuis plus de 2 mois"
            >
              {cartes(redecouvrir)}
            </Rangee>
          ) : null}

          {classiques.length > 0 ? (
            <Rangee titre="Les classiques de la famille">
              {cartes(classiques)}
            </Rangee>
          ) : null}

          <Rangee titre="Les cahiers">
            {listeCahiers.length === 0 ? (
              <p className="text-sm text-taupe">Aucun cahier pour l’instant.</p>
            ) : (
              listeCahiers.map((c) => (
                <Link
                  key={c.id}
                  href={`/cahiers/${c.id}`}
                  className="flex w-32 shrink-0 flex-col gap-2"
                >
                  <Couverture
                    url={
                      c.couverture_chemin
                        ? urls.get(c.couverture_chemin)
                        : undefined
                    }
                    nom={c.nom}
                  />
                  <span className="line-clamp-2 text-sm leading-snug font-medium">
                    {c.nom}
                  </span>
                </Link>
              ))
            )}
          </Rangee>

          {proposees.length > 0 ? (
            <Rangee
              titre={pasEncore ? "Pas encore essayées" : "Suggestions"}
              sousTitre={
                pasEncore ? "Choisies selon ce que tu cuisines" : undefined
              }
              action={proposees.length > 1 ? <RelancerSuggestions /> : null}
            >
              {cartes(proposees)}
            </Rangee>
          ) : null}
        </div>
      </Recherche>
    </>
  );
}

// Les mesures ne sont prises que pendant le test.
function Suivi({
  actif,
  children,
}: {
  actif: boolean;
  children: React.ReactNode;
}) {
  return actif ? <SuiviACuisiner>{children}</SuiviACuisiner> : <>{children}</>;
}
