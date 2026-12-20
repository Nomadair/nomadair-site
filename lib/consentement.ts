// Choix du visiteur sur les cookies de mesure d'audience (Google Analytics).
export type Choix = "accepte" | "refuse";

type Stockage = Pick<Storage, "getItem" | "setItem">;

export const CLE_CONSENTEMENT = "nomadair-consentement";
export const DUREE_MOIS = 6;

export function lireConsentement(stockage: Stockage, maintenant: Date): Choix | null {
  const brut = stockage.getItem(CLE_CONSENTEMENT);
  if (!brut) return null;
  let lu: { choix?: unknown; date?: unknown };
  try {
    lu = JSON.parse(brut);
  } catch {
    return null;
  }
  const { choix, date } = lu;
  if (choix !== "accepte" && choix !== "refuse") return null;
  const expiration = new Date(String(date));
  if (Number.isNaN(expiration.getTime())) return null;
  expiration.setMonth(expiration.getMonth() + DUREE_MOIS);
  if (maintenant >= expiration) return null;
  return choix;
}

export function enregistrerConsentement(stockage: Stockage, choix: Choix, maintenant: Date): void {
  stockage.setItem(CLE_CONSENTEMENT, JSON.stringify({ choix, date: maintenant.toISOString() }));
}

// Textes du bandeau : en anglais sur les pages /en (voyageurs étrangers), en français ailleurs (Ruling 24).
export type TextesBandeau = { titre: string; texte: string; refuser: string; accepter: string; gerer: string };

const BANDEAU: Record<"fr" | "en", TextesBandeau> = {
  fr: {
    titre: "Mesure d'audience",
    texte:
      "Avec votre accord, nous utilisons Google Analytics pour savoir combien de personnes visitent ce site. Rien d'autre. Vous pouvez changer d'avis à tout moment en bas de page.",
    refuser: "Tout refuser",
    accepter: "Tout accepter",
    gerer: "Gérer les cookies",
  },
  en: {
    titre: "Visitor statistics",
    texte:
      "With your consent, we use Google Analytics to count how many people visit this site. Nothing else. You can change your mind at any time at the bottom of the page.",
    refuser: "Reject all",
    accepter: "Accept all",
    gerer: "Manage cookies",
  },
};

export const estPageAnglaise = (chemin: string | null | undefined) => /^\/en(\/|$)/.test(chemin ?? "");

export function textesBandeau(chemin: string | null | undefined): TextesBandeau {
  return BANDEAU[estPageAnglaise(chemin) ? "en" : "fr"];
}
