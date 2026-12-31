// Données structurées schema.org (JSON-LD) des logements de l'espace « Séjourner ».
// Module pur : les pages l'intègrent dans une balise <script type="application/ld+json">.
import { LOGEMENTS, type Logement } from "./logements.ts";
import { prixDepuis, prixAJour, type Prix } from "./vitrine.ts";
import { FICHES_GOOGLE, type FicheGoogle } from "./fiches-google.ts";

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

const equipement = (name: string, value: boolean | string): Objet => ({
  "@type": "LocationFeatureSpecification",
  name,
  value,
});

function equipementsGoogle(f: FicheGoogle): Objet[] {
  return [
    ...f.equipements.map((nom) => equipement(nom, true)),
    equipement("internetType", "Free"),
    equipement("parkingType", f.parking),
    ...(f.piscine ? [equipement("poolType", f.piscine)] : []),
    equipement("petsAllowed", false),
  ];
}

function prixEnClair(p: Prix, lang: Lang): string {
  if (p.devise === "EUR") return lang === "fr" ? `À partir de ${p.montant} € la nuit` : `From €${p.montant} a night`;
  return lang === "fr"
    ? `À partir de ${p.montant} DH la nuit (environ ${p.euros} €)`
    : `From ${p.montant} MAD a night (about €${p.euros})`;
}

// Ni offre ni avis ici, exprès. Google refuse une offre sans dates de séjour (Search Console, 30/12/2026),
// et interdit de baliser des avis ou des notes repris d'un autre site : ils restent lisibles dans la page.
export function jsonLdLogement(l: Logement, lang: Lang, aujourdHui: Date = new Date()): object[] {
  const f = FICHES_GOOGLE[l.slug];
  if (!f) throw new Error(`${l.slug} : fiche absente de lib/fiches-google.ts`);
  // Prix périmé (plus de 21 jours) ou daté dans le futur : pas de prix publié (Ruling 22).
  const releve = prixDepuis(l.slug);
  const prix = releve && prixAJour(releve.releveLe, aujourdHui) ? releve : undefined;

  const location: Objet = {
    "@context": CONTEXT,
    "@type": "VacationRental",
    additionalType: "Apartment",
    name: l.titre[lang],
    description: l.description[lang],
    url: url(l.slug, lang),
    sameAs: [l.airbnbUrl],
    identifier: l.airbnbUrl.match(/\/rooms\/(\d+)/)?.[1],
    image: l.photos.map((p) => `${SITE}${p.src}`),
    address: {
      "@type": "PostalAddress",
      addressLocality: l.ville[lang],
      addressRegion: region(l),
      postalCode: f.codePostal,
      addressCountry: l.pays,
    },
    geo: { "@type": "GeoCoordinates", latitude: l.geo.lat, longitude: l.geo.lng },
    checkinTime: f.arrivee,
    checkoutTime: f.depart,
    containsPlace: {
      "@type": "Accommodation",
      additionalType: "EntirePlace",
      occupancy: { "@type": "QuantitativeValue", value: l.capacite.voyageurs },
      numberOfBedrooms: l.capacite.chambres,
      numberOfBathroomsTotal: l.capacite.sdb,
      ...(f.surface ? { floorSize: { "@type": "QuantitativeValue", value: f.surface, unitCode: "MTK" } } : {}),
      bed: f.lits.map((b) => ({ "@type": "BedDetails", numberOfBeds: b.nombre, typeOfBed: b.type })),
      amenityFeature: equipementsGoogle(f),
    },
    brand: MARQUE,
  };
  if (prix) location.priceRange = prixEnClair(prix, lang);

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
