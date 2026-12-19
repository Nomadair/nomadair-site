// Écrit la section « Séjourner chez NomadAir » de public/llms.txt depuis les données du site
// (lib/logements.json et lib/prix.json), entre deux repères. Le reste du fichier reste tel quel.
// Lancé avant chaque build (script npm « prebuild ») : un prix relevé il y a plus de 21 jours n'est pas publié.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { LOGEMENTS } from "../lib/logements.ts";
import { prixDepuis, prixAJour } from "../lib/vitrine.ts";
import { hubChemin, logementChemin } from "../components/sejour/textes.ts";

export const DEBUT = "<!-- sejourner:debut -->";
export const FIN = "<!-- sejourner:fin -->";
const SITE = "https://nomadair.co";

const dateFr = (iso) => iso.split("-").reverse().join("/");
const phrasePrix = (p) =>
  p.devise === "EUR"
    ? `À partir de ${p.montant} € la nuit (relevé le ${dateFr(p.releveLe)}).`
    : `À partir de ${p.montant} DH la nuit (environ ${p.euros} €), relevé le ${dateFr(p.releveLe)}.`;

export function sectionSejourner(aujourdHui = new Date()) {
  const lignes = LOGEMENTS.map((l) => {
    const p = prixDepuis(l.slug);
    const prix = p && prixAJour(p.releveLe, aujourdHui) ? ` ${phrasePrix(p)}` : "";
    const angle = l.angle.fr.trim();
    const description = `${l.ville.fr}, ${l.quartier.fr}, jusqu'à ${l.capacite.voyageurs} voyageurs. ${angle}${/[.]$/.test(angle) ? "" : "."}`;
    return `- [${l.titre.fr}](${SITE}${logementChemin(l.slug, "fr")}) : ${description}${prix} English: ${SITE}${logementChemin(l.slug, "en")}`;
  });
  return [
    DEBUT,
    "## Séjourner chez NomadAir",
    `- Logements gérés par NomadAir, à réserver sur Airbnb : ${SITE}${hubChemin("fr")} (English: ${SITE}${hubChemin("en")})`,
    ...lignes,
    FIN,
  ].join("\n");
}

export function appliquerSection(texte, aujourdHui = new Date()) {
  const a = texte.indexOf(DEBUT);
  const b = texte.indexOf(FIN);
  if (a === -1 || b === -1 || b < a) throw new Error("repères sejourner:debut / sejourner:fin introuvables dans llms.txt");
  return texte.slice(0, a) + sectionSejourner(aujourdHui) + texte.slice(b + FIN.length);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const chemin = fileURLToPath(new URL("../public/llms.txt", import.meta.url));
  const avant = readFileSync(chemin, "utf8");
  const apres = appliquerSection(avant);
  if (apres !== avant) writeFileSync(chemin, apres);
  console.log(`llms.txt : section Séjourner ${apres !== avant ? "mise à jour" : "déjà à jour"}`);
}
