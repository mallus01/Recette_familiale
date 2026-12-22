"use server";

import { retourAutorise } from "@/lib/assistant/jeton";
import { creerClientServeur } from "@/lib/supabase/serveur";

// US-60 : le membre autorise ou refuse l'assistant. Supabase renvoie l'adresse de retour
// vers l'assistant, que le navigateur ouvre ensuite (la politique de sécurité du contenu
// interdit à un formulaire de rediriger hors de l'appli).
export async function decider(
  authorizationId: string,
  accepter: boolean,
): Promise<{ url: string } | { erreur: string }> {
  const supabase = await creerClientServeur();
  const { data: details } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
  if (details && "authorization_id" in details && !retourAutorise(details.redirect_uri))
    return { erreur: "Cette application n’est pas un assistant reconnu." };
  const options = { skipBrowserRedirect: true };
  const { data, error } = accepter
    ? await supabase.auth.oauth.approveAuthorization(authorizationId, options)
    : await supabase.auth.oauth.denyAuthorization(authorizationId, options);
  if (error || !data?.redirect_url)
    return { erreur: "Cette demande n’est plus valable. Recommence depuis ton assistant." };
  if (!retourAutorise(data.redirect_url))
    return { erreur: "Cette application n’est pas un assistant reconnu." };
  return { url: data.redirect_url };
}
