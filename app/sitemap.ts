import type { MetadataRoute } from "next";
import { PAGES_LOCALES } from "@/lib/villes";
import { ARTICLES } from "@/lib/articles";
import { LOGEMENTS } from "@/lib/logements";
import { hubChemin, logementChemin } from "@/components/sejour/textes";

export const dynamic = "force-static";

// Généré à chaque build : la date est celle de la mise en ligne.
export default function sitemap(): MetadataRoute.Sitemap {
  const maj = new Date().toISOString().slice(0, 10);
  const page = (chemin: string, priority: number) => ({ url: `https://nomadair.co${chemin}`, lastModified: maj, priority });
  const site = "https://nomadair.co";
  // Chaque page française et sa jumelle anglaise : hreflang fr, en et x-default (= français).
  const paire = (fr: string, en: string, priority: number) =>
    [fr, en].map((chemin) => ({
      url: `${site}${chemin}`,
      lastModified: maj,
      priority,
      alternates: { languages: { fr: `${site}${fr}`, en: `${site}${en}`, "x-default": `${site}${fr}` } },
    }));
  return [
    page("", 1),
    ...PAGES_LOCALES.map((p) => page(`/conciergerie-airbnb/${p.slug}`, 0.9)),
    page("/tarifs", 0.8),
    page("/blog", 0.6),
    ...ARTICLES.map((a) => page(`/blog/${a.slug}`, 0.7)),
    ...paire(hubChemin("fr"), hubChemin("en"), 0.8),
    ...LOGEMENTS.flatMap((l) => paire(logementChemin(l.slug, "fr"), logementChemin(l.slug, "en"), 0.7)),
    page("/mentions-legales", 0.2),
    page("/confidentialite", 0.2),
  ];
}
