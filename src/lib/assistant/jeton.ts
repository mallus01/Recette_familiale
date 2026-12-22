import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_CLE, SUPABASE_URL } from "@/lib/supabase/config";

// US-59 : un assistant IA (Claude par exemple) appelle le connecteur /api/mcp avec le
// jeton que le serveur OAuth 2.1 de Supabase lui a remis quand le membre l'a autorisé.
// Les requêtes partent avec ce jeton : les règles d'accès de la base s'appliquent comme
// pour le membre, ramenées à la lecture seule d'un lecteur (migration acces_ia).

export type Assistant = {
  supabase: SupabaseClient;
  membreId: string;
  clientId: string;
  expireLe?: number;
};

export const EMETTEUR = `${SUPABASE_URL}/auth/v1`;

export async function verifierJeton(
  entete: string | null,
): Promise<Assistant | null> {
  const jeton = entete?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!jeton) return null;
  const supabase = createClient(SUPABASE_URL, SUPABASE_CLE, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: { headers: { Authorization: `Bearer ${jeton}` } },
  });
  // Signature, expiration et émetteur vérifiés par Supabase (clés publiques, ou appel
  // au serveur d'authentification pour une clé symétrique).
  const { data, error } = await supabase.auth.getClaims(jeton);
  const claims = data?.claims as
    | {
        sub?: string;
        role?: string;
        iss?: string;
        exp?: number;
        client_id?: string;
      }
    | undefined;
  if (error || !claims?.sub || claims.role !== "authenticated") return null;
  if (claims.iss && claims.iss !== EMETTEUR) return null;
  // Seuls les jetons remis à un assistant sont acceptés ici, pas ceux d'une session de
  // l'appli : ainsi la lecture seule de la base s'applique toujours.
  if (!claims.client_id) return null;
  return {
    supabase,
    membreId: claims.sub,
    clientId: claims.client_id,
    expireLe: claims.exp,
  };
}

// Adresse publique de l'appli, telle que l'assistant l'a appelée.
export function origine(requete: Request) {
  const url = new URL(requete.url);
  const hote = requete.headers.get("x-forwarded-host") ?? url.host;
  const protocole =
    requete.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${protocole}://${hote}`;
}

// Hôtes vers lesquels l'écran d'autorisation accepte de renvoyer (US-60). L'inscription
// automatique des clients OAuth permet à n'importe qui de déclarer une application :
// on n'accepte que les assistants connus, pour qu'un lien piégé ne remette pas un accès
// aux recettes à un inconnu.
const HOTES_ASSISTANTS = ["claude.ai", "claude.com"];
const HOTES_LOCAUX = ["localhost", "127.0.0.1", "[::1]"];

export function retourAutorise(adresse: string) {
  try {
    const url = new URL(adresse);
    if (url.protocol === "https:" && HOTES_ASSISTANTS.includes(url.hostname))
      return true;
    // Claude Code et les assistants installés sur l'ordinateur reviennent en local.
    return url.protocol === "http:" && HOTES_LOCAUX.includes(url.hostname);
  } catch {
    return false;
  }
}
