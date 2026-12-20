// Données structurées schema.org (JSON-LD) des logements de l'espace « Séjourner ».
// Module pur : les pages l'intègrent dans une balise <script type="application/ld+json">.
import { LOGEMENTS, type Logement } from "./logements.ts";
import { prixDepuis, prixAJour, noteAffichable, avisCites, type AvisLogement } from "./vitrine.ts";

type Lang = "fr" | "en";
type Objet = Record<string, unknown>;

const SITE = "https://nomadair.co";
const CONTEXT = "https://schema.org";

const hub = (lang: Lang) => (lang === "fr" ? `${SITE}/sejourner` : `${SITE}/en/stay`);
const url = (slug: string, lang: Lang) => `${hub(lang)}/${slug}`;

const MARQUE = {
  "@type": "Organization",
  name: "NomadAir",
  url: SITE,
  telephone: "+33756914143",
};

function region(l: Logement): string {
  return l.pays === "MA" ? "Marrakech-Safi" : "Île-de-France";
}

// FR : Accueil > Séjourner > logement. EN : le fil part de Stay, l'accueil du site est la page
// propriétaires en français (Ruling 25).
function filAriane(lang: Lang, fin?: { nom: string; url: string }): Objet {
  const elements = [
    ...(lang === "fr" ? [{ nom: "Accueil", url: SITE }] : []),
    { nom: lang === "fr" ? "Séjourner" : "Stay", url: hub(lang) },
    ...(fin ? [fin] : []),
  ];
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: elements.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: e.nom,
      item: e.url,
    })),
  };
}

export function jsonLdLogement(
  l: Logement,
  lang: Lang,
  avisDonnees?: Record<string, AvisLogement>,
  aujourdHui: Date = new Date(),
): object[] {
  // Prix périmé (plus de 21 jours) ou daté dans le futur : pas d'offre publiée (Ruling 22).
  const releve = prixDepuis(l.slug);
  const prix = releve && prixAJour(releve.releveLe, aujourdHui) ? releve : undefined;
  const note = noteAffichable(l.slug, avisDonnees);
  const cites = avisCites(l.slug, avisDonnees);

  const location: Objet = {
    "@context": CONTEXT,
    "@type": "VacationRental",
    name: l.titre[lang],
    description: l.description[lang],
    url: url(l.slug, lang),
    identifier: l.airbnbUrl.match(/\/rooms\/(\d+)/)?.[1],
    image: l.photos.map((p) => `${SITE}${p.src}`),
    address: {
      "@type": "PostalAddress",
      addressLocality: l.ville[lang],
      addressRegion: region(l),
      addressCountry: l.pays,
    },
    geo: { "@type": "GeoCoordinates", latitude: l.geo.lat, longitude: l.geo.lng },
    containsPlace: {
      "@type": "Accommodation",
      occupancy: { "@type": "QuantitativeValue", value: l.capacite.voyageurs },
      numberOfBedrooms: l.capacite.chambres,
      numberOfBathroomsTotal: l.capacite.sdb,
      bed: { "@type": "BedDetails", numberOfBeds: l.capacite.lits },
      amenityFeature: l.equipements.map((e) => ({
        "@type": "LocationFeatureSpecification",
        name: e[lang],
        value: true,
      })),
    },
    brand: MARQUE,
  };

  if (prix) {
    location.makesOffer = {
      "@type": "Offer",
      url: l.airbnbUrl,
      priceSpecification: {
        "@type": "PriceSpecification",
        minPrice: prix.montant,
        priceCurrency: prix.devise,
      },
    };
  }
  if (note) {
    location.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: note.note,
      reviewCount: note.avis,
      bestRating: 5,
    };
  }
  if (cites.length > 0) {
    location.review = cites.map((c) => ({
      "@type": "Review",
      author: { "@type": "Person", name: c.prenom },
      reviewBody: c.texte[lang],
      reviewRating: { "@type": "Rating", ratingValue: c.note, bestRating: 5 },
    }));
  }

  const faq: Objet = {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: l.faq.map((f) => ({
      "@type": "Question",
      name: f.q[lang],
      acceptedAnswer: { "@type": "Answer", text: f.r[lang] },
    })),
  };

  return [location, filAriane(lang, { nom: l.titre[lang], url: url(l.slug, lang) }), faq];
}

export function jsonLdSejourner(lang: Lang): object[] {
  const liste: Objet = {
    "@context": CONTEXT,
    "@type": "ItemList",
    itemListElement: LOGEMENTS.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: l.titre[lang],
      url: url(l.slug, lang),
    })),
  };
  // EN : le fil se réduirait à « Stay », sans intérêt pour Google.
  return lang === "fr" ? [liste, filAriane(lang)] : [liste];
}
