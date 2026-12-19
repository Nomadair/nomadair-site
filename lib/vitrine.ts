// Prix « à partir de » et avis des logements de l'espace « Séjourner ».
// lib/prix.json : prix le plus bas par nuit (total Airbnb frais compris ÷ nuits, séjour minimum,
// meilleur de ~8 dates d'arrivée sur 60 jours), arrondi à l'unité inférieure, relevé sur l'annonce publique.
// lib/avis.json : note et nombre de commentaires lus sur l'annonce publique ; `cites` reste vide
// tant que Kenny n'a pas validé les citations.
import prix from "./prix.json" with { type: "json" };
import avis from "./avis.json" with { type: "json" };
import type { Texte } from "./logements";

export type Prix = { montant: number; devise: "EUR" | "MAD"; euros: number; releveLe: string };
export type AvisCite = { prenom: string; mois: Texte; texte: Texte; note: 5 };
type AvisCiteBrut = { prenom: string; mois: Texte; texte: Texte; note: number };
export type AvisLogement = { note: number | null; nbAvis: number; releveLe: string; cites: AvisCiteBrut[] };

const PRIX = prix as Record<string, Prix>;
const AVIS = avis as Record<string, AvisLogement>;

/** Seuil d'affichage de la note : jamais de note publique sous 4,8. */
export const NOTE_MINIMUM = 4.8;
/** Au-delà, le prix « à partir de » n'est plus affiché comme à jour. */
export const PRIX_VALIDE_JOURS = 21;

export function prixDepuis(slug: string): Prix | undefined {
  return PRIX[slug];
}

export function noteAffichable(
  slug: string,
  donnees: Record<string, AvisLogement> = AVIS,
): { note: number; avis: number } | undefined {
  const a = donnees[slug];
  if (!a || a.note === null || a.nbAvis <= 0 || a.note < NOTE_MINIMUM) return undefined;
  return { note: a.note, avis: a.nbAvis };
}

/** Nombre de commentaires lus sur l'annonce, s'il y en a : affiché seul quand la note est sous 4,8. */
export function nombreAvis(slug: string, donnees: Record<string, AvisLogement> = AVIS): number | undefined {
  const n = donnees[slug]?.nbAvis;
  return n && n > 0 ? n : undefined;
}

export function avisCites(slug: string, donnees: Record<string, AvisLogement> = AVIS): AvisCite[] {
  const a = donnees[slug];
  if (!a) return [];
  return a.cites.filter(
    (c): c is AvisCite => c.note === 5 && /^\p{L}+(?:-\p{L}+)?$/u.test(c.prenom.trim()),
  );
}

/** Vrai si le relevé date d'au plus 21 jours calendaires (UTC) : le 21e jour compte en entier. */
export function prixAJour(releveLe: string, aujourdHui: Date): boolean {
  const releve = new Date(`${releveLe}T00:00:00Z`).getTime();
  const jour = Date.UTC(aujourdHui.getUTCFullYear(), aujourdHui.getUTCMonth(), aujourdHui.getUTCDate());
  const jours = Math.round((jour - releve) / 86_400_000);
  return Number.isFinite(jours) && jours <= PRIX_VALIDE_JOURS;
}
