"use server";

import { revalidatePath } from "next/cache";
import { creerClientServeur } from "@/lib/supabase/serveur";

// US-61 : retirer l'accès d'un assistant. Ses jetons ne sont plus renouvelés ; celui en
// cours expire au plus tard une heure après (durée des jetons de Supabase).
export async function retirerAcces(clientId: string) {
  const supabase = await creerClientServeur();
  const { error } = await supabase.auth.oauth.revokeGrant({ clientId });
  if (error) return { erreur: "L’accès n’a pas pu être retiré. Vérifie ta connexion et réessaie." };
  revalidatePath("/profil/assistant");
  return {};
}
