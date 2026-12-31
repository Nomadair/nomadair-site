// Données structurées d'un guide voyageur : article daté, fil d'Ariane, questions.
import { guideChemin, type Guide } from "./guides.ts";
import { logement } from "./logements.ts";

const SITE = "https://nomadair.co";
const CONTEXT = "https://schema.org";

export function jsonLdGuide(g: Guide, lang: "fr" | "en"): Record<string, unknown>[] {
  const url = `${SITE}${guideChemin(g.slug, lang)}`;
  const photo = logement(g.logements[0])!.photos[0].src;
  const fil = [
    ...(lang === "fr" ? [{ nom: "Accueil", url: SITE }] : []),
    { nom: lang === "fr" ? "Séjourner" : "Stay", url: `${SITE}${lang === "fr" ? "/sejourner" : "/en/stay"}` },
    { nom: g.nom[lang], url },
  ];
  return [
    {
      "@context": CONTEXT,
      "@type": "Article",
      headline: g.h1[lang],
      description: g.description[lang],
      inLanguage: lang,
      datePublished: g.publieLe,
      dateModified: g.majLe,
      mainEntityOfPage: url,
      image: `${SITE}${photo}`,
      author: { "@type": "Organization", "@id": `${SITE}/#entreprise`, name: "NomadAir", url: SITE },
      publisher: { "@type": "Organization", "@id": `${SITE}/#entreprise`, name: "NomadAir", url: SITE },
    },
    {
      "@context": CONTEXT,
      "@type": "BreadcrumbList",
      itemListElement: fil.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.nom, item: e.url })),
    },
    {
      "@context": CONTEXT,
      "@type": "FAQPage",
      mainEntity: g.faq.map((f) => ({
        "@type": "Question",
        name: f.q[lang],
        acceptedAnswer: { "@type": "Answer", text: f.r[lang] },
      })),
    },
  ];
}
