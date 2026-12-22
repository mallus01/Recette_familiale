import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EnTete, Page } from "@/components/mise-en-page";
import { membreConnecte } from "@/lib/membre";
import { creerClientServeur } from "@/lib/supabase/serveur";
import { AdresseConnecteur, ListeAcces, type Acces } from "./acces";

export const metadata: Metadata = { title: "Assistant IA · Recettes familiales" };

// US-59 et US-61 : connecter un assistant IA (Claude par exemple) aux recettes, et voir
// ou retirer les accès donnés.
export default function PageAssistant() {
  return (
    <Page>
      <EnTete titre="Assistant IA" retour={{ href: "/profil", libelle: "Profil" }} />
      <p className="leading-relaxed">
        Un assistant comme Claude peut lire les recettes de la famille pour s’en servir dans ses réponses : « que
        cuisiner avec de la rhubarbe ? », « la recette du clafoutis de mamie ». Il les lit seulement, sans rien
        modifier.
      </p>
      <Suspense fallback={<p className="text-taupe">Chargement…</p>}>
        <Contenu />
      </Suspense>
    </Page>
  );
}

async function Contenu() {
  const membre = await membreConnecte();
  if (!membre) redirect("/connexion");
  const entetes = await headers();
  const hote = entetes.get("x-forwarded-host") ?? entetes.get("host") ?? "";
  const protocole = entetes.get("x-forwarded-proto") ?? (hote.startsWith("localhost") ? "http" : "https");
  const adresse = `${protocole}://${hote}/api/mcp`;

  const { data } = await (await creerClientServeur()).auth.oauth.listGrants();
  const acces: Acces[] = (data ?? []).map((g) => ({
    clientId: g.client.id,
    nom: g.client.name?.trim() || "Assistant sans nom",
    depuis: new Date(g.granted_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
  }));

  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Connecter Claude</h2>
        <ol className="list-decimal space-y-2 pl-5 leading-relaxed">
          <li>Sur claude.ai, sur un ordinateur, ouvre la page des connecteurs (claude.ai/customize/connectors).</li>
          <li>Touche « Ajouter », puis « Ajouter un connecteur personnalisé », et colle l’adresse ci-dessous.</li>
          <li>Pour la connexion, garde OAuth et l’inscription automatique proposées, puis valide.</li>
          <li>Touche « Se connecter » : cette appli s’ouvre et te demande d’autoriser Claude.</li>
          <li>Dans une conversation, active le connecteur avec le bouton « + », puis « Connecteurs ». Il marche aussi dans l’appli Claude du téléphone.</li>
        </ol>
        <AdresseConnecteur adresse={adresse} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Assistants autorisés</h2>
        <ListeAcces acces={acces} />
      </section>
    </>
  );
}
