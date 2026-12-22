import { createMcpHandler } from "@modelcontextprotocol/server";
import { origine, verifierJeton } from "@/lib/assistant/jeton";
import { creerServeurRecettes } from "@/lib/assistant/outils";

// US-59 : connecteur MCP de l'appli. Un assistant IA (Claude par exemple) s'y connecte
// avec l'adresse https://<appli>/api/mcp ; sans jeton, la réponse 401 lui indique où
// demander l'autorisation (serveur OAuth 2.1 de Supabase, écran /oauth/consentement).
export const maxDuration = 60;

async function servir(requete: Request) {
  const adresse = origine(requete);
  const assistant = await verifierJeton(requete.headers.get("authorization"));
  if (!assistant) {
    return Response.json(
      { error: "invalid_token", error_description: "Autorisation requise : connecte l'assistant depuis Recettes familiales." },
      {
        status: 401,
        headers: {
          "WWW-Authenticate": `Bearer resource_metadata="${adresse}/api/mcp/ressource"`,
          "Cache-Control": "no-store",
        },
      },
    );
  }
  const gestionnaire = createMcpHandler(
    () => creerServeurRecettes(assistant.supabase, assistant.membreId, adresse),
    { responseMode: "json", onerror: (e) => console.error("connecteur MCP", e.message) },
  );
  try {
    return await gestionnaire.fetch(requete);
  } finally {
    await gestionnaire.close();
  }
}

export const GET = servir;
export const POST = servir;
export const DELETE = servir;
