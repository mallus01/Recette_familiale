"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Page } from "@/components/mise-en-page";

// Erreur imprévue dans une page (base injoignable, réseau coupé…). La barre d'onglets
// reste affichée ; « Réessayer » recharge la page sans quitter l'appli.
export default function Erreur({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const reference = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <Page>
      <h1 className="text-2xl font-semibold tracking-tight">Un problème est survenu</h1>
      <p className="leading-relaxed text-taupe">
        La page n’a pas pu s’afficher. Vérifiez la connexion internet, puis réessayez. Vos
        recettes ne sont pas perdues.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-xl bg-ardoise px-5 py-3.5 font-semibold text-white"
        >
          Réessayer
        </button>
        <Link
          href="/"
          className="rounded-xl border border-ardoise/40 px-5 py-3.5 font-semibold"
        >
          Revenir à l’accueil
        </Link>
      </div>
      {reference ? <p className="text-sm text-taupe">Référence : {reference}</p> : null}
    </Page>
  );
}
