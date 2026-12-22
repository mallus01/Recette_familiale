import Link from "next/link";
import { Page } from "@/components/mise-en-page";

// Page introuvable : lien périmé, recette retirée ou adresse mal tapée.
export default function Introuvable() {
  return (
    <Page>
      <h1 className="text-2xl font-semibold tracking-tight">Page introuvable</h1>
      <p className="leading-relaxed text-taupe">
        Cette page n’existe pas ou plus. La recette a peut-être été retirée, ou le lien est ancien.
      </p>
      <Link
        href="/"
        className="self-start rounded-xl bg-ardoise px-5 py-3.5 font-semibold text-white"
      >
        Revenir à l’accueil
      </Link>
    </Page>
  );
}
