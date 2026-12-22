"use client";

import { useState } from "react";
import { creerClientNavigateur } from "@/lib/supabase/client";

// US-66 : le journal de cuisine est privé ; le membre peut l'effacer, après confirmation.
export function EffacerJournal({ nb }: { nb: number }) {
  const [reste, setReste] = useState(nb);
  const [confirmer, setConfirmer] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState(false);

  async function effacer() {
    setEnCours(true);
    setErreur(false);
    // La règle d'accès limite la suppression aux lignes du membre connecté.
    const { error } = await creerClientNavigateur()
      .from("cuisson")
      .delete()
      .gte("id", 0);
    setEnCours(false);
    if (error) return setErreur(true);
    setReste(0);
    setConfirmer(false);
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-semibold">Journal de cuisine</h2>
      <p className="text-sm leading-relaxed text-taupe">
        {reste === 0
          ? "Aucune recette notée pour l’instant. Terminer le mode cuisine ou toucher « Je l’ai cuisinée » sur une fiche note la recette."
          : `${reste === 1 ? "1 plat cuisiné noté" : `${reste} plats cuisinés notés`}. Elles servent à te proposer des idées sur l’accueil ; personne d’autre ne les voit.`}
      </p>
      {reste > 0 && !confirmer ? (
        <button
          type="button"
          onClick={() => setConfirmer(true)}
          className="self-start text-sm font-medium underline decoration-peche decoration-2 underline-offset-4"
        >
          Effacer mon journal
        </button>
      ) : null}
      {confirmer ? (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-xl border border-peche bg-peche/15 p-3 text-sm"
        >
          <p>
            Effacer tout ton journal de cuisine ? Les recettes restent dans
            l’appli, mais l’accueil ne saura plus ce que tu as cuisiné.
          </p>
          <div className="flex gap-4">
            <button
              type="button"
              disabled={enCours}
              onClick={effacer}
              className="font-semibold underline underline-offset-4"
            >
              {enCours ? "Effacement…" : "Effacer"}
            </button>
            <button type="button" onClick={() => setConfirmer(false)}>
              Annuler
            </button>
          </div>
        </div>
      ) : null}
      {erreur ? (
        <p role="alert" className="text-sm">
          Le journal n’a pas pu être effacé. Vérifie ta connexion et réessaie.
        </p>
      ) : null}
    </section>
  );
}
