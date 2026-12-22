import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EnTete, Page } from "@/components/mise-en-page";
import { retourAutorise } from "@/lib/assistant/jeton";
import { membreConnecte } from "@/lib/membre";
import { creerClientServeur } from "@/lib/supabase/serveur";
import { Decision } from "./decision";

export const metadata: Metadata = { title: "Autoriser un assistant · Recettes familiales" };

// US-60 : écran d'autorisation d'un assistant IA. Le serveur OAuth 2.1 de Supabase y
// envoie le membre (Authentication → OAuth Server → Authorization path).
export default function Consentement({ searchParams }: PageProps<"/oauth/consentement">) {
  return (
    <Page>
      <EnTete titre="Autoriser un assistant" />
      <Suspense fallback={<p className="text-taupe">Chargement…</p>}>
        <Contenu searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-ciel/15 p-5 leading-relaxed">{children}</p>;
}

async function Contenu({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorization_id } = await searchParams;
  const membre = await membreConnecte();
  if (!membre) redirect("/connexion");
  if (typeof authorization_id !== "string" || !authorization_id)
    return <Message>Cette page s’ouvre depuis ton assistant, quand il demande l’accès à tes recettes.</Message>;

  const supabase = await creerClientServeur();
  const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorization_id);
  if (error || !data)
    return <Message>Cette demande n’est plus valable. Recommence la connexion depuis ton assistant.</Message>;
  // Déjà autorisé : Supabase renvoie directement vers l'assistant.
  if (!("authorization_id" in data)) {
    if (retourAutorise(data.redirect_url)) redirect(data.redirect_url);
    return <Message>Cette application n’est pas un assistant reconnu. Aucun accès ne lui a été donné.</Message>;
  }
  if (!retourAutorise(data.redirect_uri))
    return (
      <Message>
        Cette application n’est pas un assistant reconnu ({hote(data.redirect_uri)}). Aucun accès ne lui a été donné. Si
        quelqu’un t’a envoyé ce lien, ne le suis pas.
      </Message>
    );

  const nom = data.client.name?.trim() || "Cet assistant";
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-lg leading-relaxed">
          <strong className="font-semibold">{nom}</strong> demande à lire les recettes de la famille avec ton compte.
        </p>
        <p className="text-sm text-taupe">
          Retour vers {hote(data.redirect_uri)} · compte {membre.email}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="font-semibold">Il pourra</h2>
        <ul className="list-disc space-y-1 pl-5 leading-relaxed">
          <li>chercher et lire les recettes publiées, avec leurs ingrédients, étapes et notes ;</li>
          <li>lire tes listes : Favoris, À cuisiner et celles que tu as créées.</li>
        </ul>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="font-semibold">Il ne pourra pas</h2>
        <ul className="list-disc space-y-1 pl-5 leading-relaxed">
          <li>modifier, ajouter ou supprimer quoi que ce soit ;</li>
          <li>voir les brouillons, les pages en cours de numérisation ni l’administration.</li>
        </ul>
      </div>
      <p className="text-sm leading-relaxed text-taupe">
        Tu pourras retirer cet accès à tout moment dans Profil → Assistant IA.
      </p>
      <Decision authorizationId={data.authorization_id} nom={nom} />
    </section>
  );
}

function hote(adresse: string) {
  try {
    return new URL(adresse).host;
  } catch {
    return adresse;
  }
}
