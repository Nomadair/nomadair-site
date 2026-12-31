// Libellés de l'espace « Séjourner » (interface), en français et en anglais.
// Les textes propres à chaque logement vivent dans lib/logements.json.
import type { Logement } from "@/lib/logements";
import type { Prix } from "@/lib/vitrine";

export type Lang = "fr" | "en";

/** Adresse de l'accueil voyageurs et d'une page logement, dans chaque langue. */
export const hubChemin = (lang: Lang) => (lang === "fr" ? "/sejourner" : "/en/stay");
export const logementChemin = (slug: string, lang: Lang) => `${hubChemin(lang)}/${slug}`;

/** Nom court d'un logement (pied de page, liens entre logements). */
const NOMS: Record<string, { fr: string; en: string }> = {
  "blanc-mesnil": { fr: "Le Blanc-Mesnil", en: "Le Blanc-Mesnil" },
  "la-casita-saint-ouen": { fr: "La Casita, Saint-Ouen", en: "La Casita, Saint-Ouen" },
  "menara-garden-marrakech": { fr: "Menara Garden, Marrakech", en: "Menara Garden, Marrakech" },
  "studio-gueliz-marrakech": { fr: "Studio Guéliz, Marrakech", en: "Guéliz studio, Marrakech" },
};
export const nomCourt = (l: Logement, lang: Lang) => NOMS[l.slug]?.[lang] ?? l.ville[lang];

/** JSON-LD prêt pour une balise <script> : aucun « < » brut ne peut fermer la balise. */
export const jsonLdSur = (donnees: object[]) => JSON.stringify(donnees).replace(/</g, "\\u003c");

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;

/** « 20/12/2026 » en français, « 20 December 2026 » en anglais, sans passer par un fuseau. */
export function dateLisible(iso: string, lang: Lang): string {
  const [a, m, j] = iso.split("-");
  if (lang === "fr") return `${j}/${m}/${a}`;
  const mois = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${Number(j)} ${mois[Number(m) - 1]} ${a}`;
}

export const TEXTES = {
  fr: {
    accueil: "Accueil",
    sejourner: "Séjourner",
    filAriane: "Fil d'Ariane",
    hub: {
      titre: "Logements Airbnb près de Paris et à Marrakech · NomadAir",
      description:
        "Quatre logements gérés par NomadAir, à réserver sur Airbnb : Saint-Ouen et Le Blanc-Mesnil près de Paris, Guéliz et la Ménara à Marrakech.",
      h1: "Nos logements Airbnb, près de Paris et à Marrakech",
      intro:
        "Quatre logements que nous gérons, près de Paris et à Marrakech. Vous réservez sur Airbnb. Nous restons joignables pendant tout votre séjour.",
      voir: "Voir le logement",
      reserverTitre: "Comment réserver",
      reserver: [
        "Vous choisissez un logement ici, puis vous réservez sur Airbnb.",
        "Le paiement et les échanges passent par Airbnb.",
        "Les informations d'arrivée vous parviennent dans la messagerie Airbnb.",
      ],
    },
    prix: (p: Prix) =>
      p.devise === "EUR"
        ? `À partir de ${p.montant} € la nuit, frais compris`
        : `À partir de ${p.montant} DH la nuit (environ ${p.euros} €), frais compris`,
    releve: (iso: string) => `Prix relevé sur Airbnb le ${dateLisible(iso, "fr")}`,
    bouton: "Voir les disponibilités sur Airbnb",
    note: (n: { note: number; avis: number }) => `★ ${n.note.toFixed(1).replace(".", ",")} · ${n.avis} avis sur Airbnb`,
    nombreAvis: (n: number) => `${n} avis sur Airbnb`,
    capacite: (c: Logement["capacite"]) =>
      [
        pluriel(c.voyageurs, "voyageur", "voyageurs"),
        pluriel(c.chambres, "chambre", "chambres"),
        pluriel(c.lits, "lit", "lits"),
        pluriel(c.sdb, "salle de bain", "salles de bain"),
      ].join(" · "),
    photos: "Photos du logement",
    equipements: "Dans le logement",
    quartier: "Le quartier",
    restos: "Où manger",
    balades: "À voir autour",
    carte: "Voir sur la carte",
    avis: "Ce que disent les voyageurs",
    faq: "Vos questions",
    autres: "Nos autres logements",
    guides: "Où dormir, selon votre séjour",
    guideMaj: (date: string) => `Guide écrit par NomadAir, qui gère ces logements. Vérifié le ${date}.`,
    sources: "Sources :",
  },
  en: {
    sejourner: "Stay",
    filAriane: "Breadcrumb",
    hub: {
      titre: "Airbnb stays near Paris and in Marrakech · NomadAir",
      description:
        "Four homes run by NomadAir, to book on Airbnb: Saint-Ouen and Le Blanc-Mesnil near Paris, Guéliz and Menara in Marrakech.",
      h1: "Our Airbnb homes, near Paris and in Marrakech",
      intro:
        "Four homes we run, near Paris and in Marrakech. You book on Airbnb. We are on hand throughout your stay.",
      voir: "View this home",
      reserverTitre: "How to book",
      reserver: [
        "You pick a home here, then you book on Airbnb.",
        "Payment and messages go through Airbnb.",
        "Your arrival details reach you in the Airbnb inbox.",
      ],
    },
    prix: (p: Prix) =>
      p.devise === "EUR"
        ? `From €${p.montant} a night, fees included`
        : `From ${p.montant} MAD a night (about €${p.euros}), fees included`,
    releve: (iso: string) => `Price checked on Airbnb on ${dateLisible(iso, "en")}`,
    bouton: "Check availability on Airbnb",
    note: (n: { note: number; avis: number }) => `★ ${n.note.toFixed(1)} · ${pluriel(n.avis, "review", "reviews")} on Airbnb`,
    nombreAvis: (n: number) => `${pluriel(n, "review", "reviews")} on Airbnb`,
    capacite: (c: Logement["capacite"]) =>
      [
        pluriel(c.voyageurs, "guest", "guests"),
        pluriel(c.chambres, "bedroom", "bedrooms"),
        pluriel(c.lits, "bed", "beds"),
        pluriel(c.sdb, "bathroom", "bathrooms"),
      ].join(" · "),
    photos: "Photos of the home",
    equipements: "Amenities",
    quartier: "The neighbourhood",
    restos: "Where to eat",
    balades: "Things to see nearby",
    carte: "See on the map",
    avis: "What guests say",
    faq: "Your questions",
    autres: "Our other homes",
    guides: "Where to stay, depending on your trip",
    guideMaj: (date: string) => `Written by NomadAir, who run these homes. Checked on ${date}.`,
    sources: "Sources:",
  },
} as const;
