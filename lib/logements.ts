// Logements de l'espace « Séjourner » : une page publique par logement, réservation sur Airbnb.
// Les données viennent de lib/logements.json, produit par scripts/importer-logements.py
// (livrets et quartiers des biens, sans rien qui mène à la porte, plus scripts/logements-editorial.json).
import donnees from "./logements.json" with { type: "json" };

export type Texte = { fr: string; en: string };

export type Logement = {
  slug: string;
  ville: Texte;
  pays: "FR" | "MA";
  quartier: Texte;
  titre: Texte;
  description: Texte;
  h1: Texte;
  angle: Texte;
  intro: Texte;
  airbnbUrl: string;
  capacite: { voyageurs: number; chambres: number; lits: number; sdb: number };
  equipements: Texte[];
  photos: { src: string; alt: Texte }[];
  restos: { nom: string; type: Texte; texte: Texte; carte: string }[];
  balades: { nom: Texte; texte: Texte; temps: Texte; carte: string }[];
  faq: { q: Texte; r: Texte }[];
  geo: { lat: number; lng: number };
};

export const LOGEMENTS: Logement[] = donnees as Logement[];

export function logement(slug: string): Logement | undefined {
  return LOGEMENTS.find((l) => l.slug === slug);
}
