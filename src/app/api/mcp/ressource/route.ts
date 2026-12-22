import { EMETTEUR, origine } from "@/lib/assistant/jeton";

// Description du connecteur pour l'assistant (RFC 9728) : il y apprend quel serveur
// d'autorisation lui remettra un jeton. Servie aussi sous
// /.well-known/oauth-protected-resource (réécriture dans next.config.ts).
export function GET(requete: Request) {
  const adresse = origine(requete);
  return Response.json(
    {
      resource: `${adresse}/api/mcp`,
      authorization_servers: [EMETTEUR],
      bearer_methods_supported: ["header"],
      resource_name: "Recettes familiales",
      resource_documentation: `${adresse}/profil/assistant`,
    },
    { headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" } },
  );
}
