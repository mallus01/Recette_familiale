"use client";

import { useEffect, useState } from "react";
import { creerClientNavigateur } from "@/lib/supabase/client";

type Etat = { nb: number; derniere: string | null; aujourdhui: string };

// Date du jour à Paris, au format AAAA-MM-JJ (comme public.aujourdhui()).
function jourParis() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(
    new Date(),
  );
}

function libelleDate(jour: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    ...(jour.slice(0, 4) !== jourParis().slice(0, 4)
      ? { year: "numeric" }
      : {}),
  }).format(new Date(`${jour}T00:00:00Z`));
}

async function lireJournal(recetteId: number): Promise<Etat | null> {
  const { data } = await creerClientNavigateur()
    .from("cuisson")
    .select("cuisinee_le")
    .eq("recette_id", recetteId)
    .order("cuisinee_le", { ascending: false });
  if (!data) return null;
  return {
    nb: data.length,
    derniere: (data[0]?.cuisinee_le as string | undefined) ?? null,
    aujourdhui: jourParis(),
  };
}

// US-66 : journal de cuisine sur la fiche. « Je l'ai cuisinée » note la recette pour
// aujourd'hui (aussi fait en fin de mode cuisine) ; le journal est privé.
export function JournalCuisine({ recetteId }: { recetteId: number }) {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState(false);

  // Relu à chaque affichage : la recette a pu être terminée en mode cuisine.
  useEffect(() => {
    let annule = false;
    lireJournal(recetteId).then((e) => {
      if (!annule && e) setEtat(e);
    });
    return () => {
      annule = true;
    };
  }, [recetteId]);

  const faiteAujourdhui = etat?.derniere === etat?.aujourdhui;

  async function basculer() {
    setEnCours(true);
    setErreur(false);
    const supabase = creerClientNavigateur();
    const { error } = faiteAujourdhui
      ? await supabase
          .from("cuisson")
          .delete()
          .eq("recette_id", recetteId)
          .eq("cuisinee_le", etat!.aujourdhui)
      : await supabase.rpc("noter_cuisson", { p_recette_id: recetteId });
    if (error) setErreur(true);
    const e = await lireJournal(recetteId);
    if (e) setEtat(e);
    setEnCours(false);
  }

  if (!etat) return null;
  const fois = etat.nb === 1 ? "1 fois" : `${etat.nb} fois`;
  return (
    <div className="-mt-3 flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <button
          type="button"
          aria-pressed={faiteAujourdhui}
          disabled={enCours}
          onClick={basculer}
          className={`rounded-full border px-4 py-2.5 text-sm font-medium disabled:opacity-60 ${
            faiteAujourdhui
              ? "border-ardoise bg-ardoise/10"
              : "border-ardoise/25"
          }`}
        >
          {faiteAujourdhui ? "✓ Cuisinée aujourd’hui" : "Je l’ai cuisinée"}
        </button>
        {etat.nb > 0 && etat.derniere ? (
          <p className="text-sm text-taupe">
            Cuisinée {fois}
            {faiteAujourdhui
              ? etat.nb > 1
                ? ", dont aujourd’hui"
                : ""
              : `, la dernière le ${libelleDate(etat.derniere)}`}
          </p>
        ) : null}
      </div>
      {faiteAujourdhui ? (
        <p className="text-sm text-taupe">
          Touche à nouveau le bouton pour l’enlever du journal.
        </p>
      ) : null}
      {erreur ? (
        <p role="alert" className="text-sm">
          Le journal n’a pas pu être modifié. Vérifie ta connexion et réessaie.
        </p>
      ) : null}
    </div>
  );
}
