import Link from "next/link";
import type { CarteRecette } from "@/lib/recettes";

// Vignette d'une recette : sa première photo validée, sinon un extrait du haut de son scan.
export function Vignette({
  url,
  photo = false,
  className = "",
}: {
  url?: string;
  photo?: boolean;
  className?: string;
}) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- URL signée d'un bucket privé
    <img
      src={url}
      alt=""
      loading="lazy"
      className={`bg-jaune/40 object-cover ${photo ? "" : "object-top"} ${className}`}
    />
  ) : (
    <div className={`bg-jaune/40 ${className}`} />
  );
}

// Carte d'une rangée de l'accueil. Sous le titre (US-65) : durée et type, ou la raison
// de la proposition (« Comme Tarte aux pommes »).
export function Carte({
  recette,
  detail = recette.detail,
}: {
  recette: CarteRecette;
  detail?: string;
}) {
  return (
    <Link
      href={`/recettes/${recette.id}`}
      className="flex w-32 shrink-0 flex-col gap-2"
    >
      <Vignette
        url={recette.vignette}
        photo={recette.photo}
        className="aspect-[3/4] w-full rounded-xl"
      />
      <span className="flex flex-col gap-0.5">
        <span className="line-clamp-2 text-sm leading-snug font-medium">
          {recette.classique ? <span aria-label="Classique">★ </span> : null}
          {recette.titre}
        </span>
        {detail ? (
          <span className="line-clamp-2 text-xs leading-snug text-taupe">
            {detail}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

// US-62 : l'idée du jour, une grande carte en tête de l'accueil, avec ce qui donne envie
// dans une recette de famille : qui l'a transmise et le souvenir qui l'accompagne.
export function CarteIdee({
  recette,
  transmisPar,
  souvenir,
}: {
  recette: CarteRecette;
  transmisPar: string | null;
  souvenir: string | null;
}) {
  const fiche = `/recettes/${recette.id}`;
  return (
    <section aria-labelledby="idee-du-jour" className="flex flex-col gap-3">
      <h2 id="idee-du-jour" className="text-lg font-semibold">
        Idée du jour
      </h2>
      <div className="flex flex-col overflow-hidden rounded-2xl border border-ardoise/15 md:flex-row">
        <Link href={fiche} tabIndex={-1} aria-hidden className="md:w-1/2">
          <Vignette
            url={recette.vignette}
            photo={recette.photo}
            className="aspect-[16/10] w-full md:h-full"
          />
        </Link>
        <div className="flex flex-col gap-2 p-4 md:w-1/2 md:p-6">
          <Link href={fiche} className="text-xl leading-snug font-semibold">
            {recette.classique ? <span aria-label="Classique">★ </span> : null}
            {recette.titre}
          </Link>
          {recette.detail ? (
            <p className="text-sm text-taupe">{recette.detail}</p>
          ) : null}
          {transmisPar ? (
            <p className="text-taupe">Transmis par {transmisPar}</p>
          ) : null}
          {souvenir ? (
            <p className="line-clamp-2 leading-relaxed text-taupe italic">
              « {souvenir} »
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              href={`${fiche}/cuisine`}
              className="flex min-h-12 items-center rounded-full bg-ardoise px-5 font-semibold text-white"
            >
              Cuisiner
            </Link>
            <Link
              href={fiche}
              className="flex min-h-12 items-center rounded-full border border-ardoise/25 px-5 font-medium"
            >
              Voir la recette
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// US-48 : grande carte de la rangée À cuisiner (variante « grandes » du test A/B).
export function GrandeCarte({ recette }: { recette: CarteRecette }) {
  return (
    <Link
      href={`/recettes/${recette.id}`}
      className="flex w-[78%] max-w-80 shrink-0 snap-start flex-col gap-2.5"
    >
      <Vignette
        url={recette.vignette}
        photo={recette.photo}
        className="aspect-[4/3] w-full rounded-2xl"
      />
      <span className="line-clamp-2 text-base leading-snug font-semibold">
        {recette.classique ? <span aria-label="Classique">★ </span> : null}
        {recette.titre}
      </span>
    </Link>
  );
}

// Ligne d'une liste (Mes listes, recherche, cahier).
export function Ligne({
  recette,
  detail,
}: {
  recette: CarteRecette;
  detail?: string;
}) {
  return (
    <Link
      href={`/recettes/${recette.id}`}
      className="flex items-center gap-4 py-2"
    >
      <Vignette
        url={recette.vignette}
        photo={recette.photo}
        className="h-16 w-14 shrink-0 rounded-lg"
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium leading-snug">
          {recette.classique ? <span aria-label="Classique">★ </span> : null}
          {recette.titre}
        </span>
        {(detail ?? recette.detail) ? (
          <span className="text-sm text-taupe">{detail ?? recette.detail}</span>
        ) : null}
      </span>
    </Link>
  );
}

// Rangée défilant horizontalement.
export function Rangee({
  titre,
  sousTitre,
  action,
  aimantee = false,
  children,
}: {
  titre: string;
  sousTitre?: string;
  action?: React.ReactNode;
  // Défilement qui s'arrête sur chaque carte (grandes cartes).
  aimantee?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold">{titre}</h2>
          {sousTitre ? <p className="text-sm text-taupe">{sousTitre}</p> : null}
        </div>
        {action}
      </div>
      <div
        className={`-mx-6 flex gap-3 overflow-x-auto px-6 pb-1 ${
          aimantee ? "snap-x snap-mandatory scroll-px-6" : ""
        }`}
      >
        {children}
      </div>
    </section>
  );
}
