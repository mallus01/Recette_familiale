"use client";

import { useState } from "react";
import { retirerAcces } from "./actions";

export type Acces = { clientId: string; nom: string; depuis: string };

export function AdresseConnecteur({ adresse }: { adresse: string }) {
  const [copie, setCopie] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <code className="rounded-xl border border-ardoise/30 px-4 py-3 text-sm break-all">{adresse}</code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(adresse).catch(() => null);
          setCopie(true);
          setTimeout(() => setCopie(false), 2000);
        }}
        className="min-h-12 self-start rounded-xl border border-ardoise/30 px-5 py-3 font-semibold"
      >
        {copie ? "Adresse copiée" : "Copier l’adresse"}
      </button>
    </div>
  );
}

export function ListeAcces({ acces }: { acces: Acces[] }) {
  const [aConfirmer, setAConfirmer] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  if (acces.length === 0)
    return <p className="text-taupe">Aucun assistant n’a accès à tes recettes pour l’instant.</p>;

  return (
    <div className="flex flex-col gap-3">
      {erreur ? (
        <p role="alert" className="rounded-xl border border-peche bg-peche/15 px-4 py-3 text-sm">
          {erreur}
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {acces.map((a) => (
          <li key={a.clientId} className="flex flex-col gap-2 rounded-2xl border border-ardoise/20 p-4">
            <p className="font-medium">{a.nom}</p>
            <p className="text-sm text-taupe">Autorisé le {a.depuis}</p>
            {aConfirmer === a.clientId ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={enCours}
                  onClick={async () => {
                    setEnCours(true);
                    setErreur(null);
                    const r = await retirerAcces(a.clientId).catch(() => ({
                      erreur: "L’accès n’a pas pu être retiré. Vérifie ta connexion et réessaie.",
                    }));
                    setEnCours(false);
                    setAConfirmer(null);
                    if (r.erreur) setErreur(r.erreur);
                  }}
                  className="min-h-12 rounded-xl bg-ardoise px-5 py-3 font-semibold text-white disabled:opacity-60"
                >
                  {enCours ? "Retrait…" : "Oui, retirer l’accès"}
                </button>
                <button
                  type="button"
                  disabled={enCours}
                  onClick={() => setAConfirmer(null)}
                  className="min-h-12 rounded-xl border border-ardoise/30 px-5 py-3 font-semibold"
                >
                  Annuler
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAConfirmer(a.clientId)}
                className="min-h-12 self-start rounded-xl border border-ardoise/30 px-5 py-3 font-semibold"
              >
                Retirer l’accès
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
