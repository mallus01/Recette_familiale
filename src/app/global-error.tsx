"use client";

import { useEffect } from "react";
import "./globals.css";

// Dernier filet : erreur dans la mise en page générale elle-même. Remplace tout le
// document, d'où ses propres <html> et <body>.
export default function ErreurGenerale({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col justify-center gap-6 px-6 font-sans">
        <title>Un problème est survenu · Recettes familiales</title>
        <h1 className="text-2xl font-semibold tracking-tight">Un problème est survenu</h1>
        <p className="leading-relaxed text-taupe">
          L’appli n’a pas pu s’afficher. Vérifiez la connexion internet, puis réessayez. Vos
          recettes ne sont pas perdues.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="self-start rounded-xl bg-ardoise px-5 py-3.5 font-semibold text-white"
        >
          Réessayer
        </button>
      </body>
    </html>
  );
}
