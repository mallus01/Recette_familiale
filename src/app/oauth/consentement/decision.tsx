"use client";

import { useState } from "react";
import { decider } from "./actions";

export function Decision({ authorizationId, nom }: { authorizationId: string; nom: string }) {
  const [enCours, setEnCours] = useState<"oui" | "non" | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  async function choisir(accepter: boolean) {
    setEnCours(accepter ? "oui" : "non");
    setErreur(null);
    const resultat = await decider(authorizationId, accepter).catch(() => ({
      erreur: "La réponse n’a pas pu être envoyée. Vérifie ta connexion et réessaie.",
    }));
    if ("url" in resultat) {
      window.location.assign(resultat.url);
      return;
    }
    setEnCours(null);
    setErreur(resultat.erreur);
  }

  return (
    <div className="flex flex-col gap-3">
      {erreur ? (
        <p role="alert" className="rounded-xl border border-peche bg-peche/15 px-4 py-3 text-sm">
          {erreur}
        </p>
      ) : null}
      <button
        type="button"
        disabled={enCours !== null}
        onClick={() => choisir(true)}
        className="min-h-12 rounded-xl bg-ardoise px-5 py-3.5 font-semibold text-white disabled:opacity-60"
      >
        {enCours === "oui" ? "Autorisation…" : `Autoriser ${nom}`}
      </button>
      <button
        type="button"
        disabled={enCours !== null}
        onClick={() => choisir(false)}
        className="min-h-12 rounded-xl border border-ardoise/30 px-5 py-3.5 font-semibold disabled:opacity-60"
      >
        {enCours === "non" ? "Refus…" : "Refuser"}
      </button>
    </div>
  );
}
