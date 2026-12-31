import type { MetadataRoute } from "next";
import { PAGES_LOCALES } from "@/lib/villes";
import { ARTICLES } from "@/lib/articles";
import { LOGEMENTS } from "@/lib/logements";
import { GUIDES, guideChemin } from "@/lib/guides";
import { prixDepuis } from "@/lib/vitrine";
import { hubChemin, logementChemin } from "@/components/sejour/textes";

export const dynamic = "force-static";

// Dates de dernière vraie modification du contenu. Le site est reconstruit chaque lundi : dater du build ferait
// croire à Google que tout change chaque semaine, et il finirait par ignorer ces dates. À avancer en modifiant une page.
const MAJ = { accueil: "2026-12-31", conciergerie: "2026-12-31", tarifs: "2026-11-01", sejour: "2026-12-31", legal: "2026-10-29" };
// Une page logement change aussi quand son prix est relevé.
const plusRecente = (...dates: string[]) => dates.sort().at(-1)!;
export default function sitemap(): MetadataRoute.Sitemap {
  const site = "https://nomadair.co";
  const page = (chemin: string, priority: number, maj: string) => ({ url: `${site}${chemin}`, lastModified: maj, priority });
  // Chaque page française et sa jumelle anglaise : hreflang fr, en et x-default (= français).
  const paire = (fr: string, en: string, priority: number, maj: string) =>
    [fr, en].map((chemin) => ({
      url: `${site}${chemin}`,
      lastModified: maj,
      priority,
      alternates: { languages: { fr: `${site}${fr}`, en: `${site}${en}`, "x-default": `${site}${fr}` } },
    }));
  const majLogement = (slug: string) => plusRecente(MAJ.sejour, prixDepuis(slug)?.releveLe ?? MAJ.sejour);
  return [
    page("", 1, MAJ.accueil),
    ...PAGES_LOCALES.map((p) => page(`/conciergerie-airbnb/${p.slug}`, 0.9, MAJ.conciergerie)),
    page("/tarifs", 0.8, MAJ.tarifs),
    page("/blog", 0.6, plusRecente(...ARTICLES.map((a) => a.publie))),
    ...ARTICLES.map((a) => page(`/blog/${a.slug}`, 0.7, a.publie)),
    ...paire(hubChemin("fr"), hubChemin("en"), 0.8, plusRecente(...LOGEMENTS.map((l) => majLogement(l.slug)))),
    ...LOGEMENTS.flatMap((l) => paire(logementChemin(l.slug, "fr"), logementChemin(l.slug, "en"), 0.7, majLogement(l.slug))),
    ...GUIDES.flatMap((g) => paire(guideChemin(g.slug, "fr"), guideChemin(g.slug, "en"), 0.7, g.majLe)),
    page("/mentions-legales", 0.2, MAJ.legal),
    page("/confidentialite", 0.2, MAJ.legal),
  ];
}
