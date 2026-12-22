// V5 (US-62) : en-tête de l'accueil, à l'heure de Paris comme le tirage du jour.
const FUSEAU = "Europe/Paris";

export function salutation(prenom: string | null, maintenant = new Date()) {
  // « 00 h » en français : on lit seulement la partie « heure ».
  const heure = Number(
    new Intl.DateTimeFormat("fr-FR", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: FUSEAU,
    })
      .formatToParts(maintenant)
      .find((p) => p.type === "hour")?.value,
  );
  const mot = heure >= 18 || heure < 5 ? "Bonsoir" : "Bonjour";
  return prenom ? `${mot} ${prenom}` : mot;
}

// « mardi 22 décembre »
export function dateDuJour(maintenant = new Date()) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: FUSEAU,
  }).format(maintenant);
}

// US-63 : titre et sous-titre de la rangée du moment.
export function rangeeDuMoment(nom: string, dansJours: number) {
  if (dansJours === 0)
    return { titre: `C’est ${nom} aujourd’hui`, sousTitre: undefined };
  return {
    titre: `Bientôt ${nom}`,
    sousTitre: dansJours === 1 ? "Demain" : `Dans ${dansJours} jours`,
  };
}

// Une recette ne figure qu'une fois sur l'accueil : chaque rangée proposée retire celles
// déjà montrées plus haut. Les listes du membre (À cuisiner) restent entières.
export function sansDoublons<T extends { id: number }>(
  recettes: T[],
  dejaVues: Set<number>,
  max = 8,
) {
  const gardees = recettes.filter((r) => !dejaVues.has(r.id)).slice(0, max);
  for (const r of gardees) dejaVues.add(r.id);
  return gardees;
}
