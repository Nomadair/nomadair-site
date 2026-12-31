// Écrit la section « Séjourner chez NomadAir » de public/llms.txt depuis les données du site
// (lib/logements.json et lib/prix.json). La section va de son titre au prochain titre « ## » (ou à la fin du
// fichier) ; le reste du fichier reste tel quel. Lancé avant chaque build (script npm « prebuild ») :
// un prix relevé il y a plus de 21 jours n'est pas publié.
// Les modules .ts sont importés sans compilation : cela demande Node 22.18 ou plus.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const NODE_MINIMUM = "22.18.0";

/** Vrai si `version` (ex. « 22.23.4 ») est au moins NODE_MINIMUM. */
export function versionSuffisante(version, minimum = NODE_MINIMUM) {
  const [a, b, c] = version.split(".").map(Number);
  const [x, y, z] = minimum.split(".").map(Number);
  if (a !== x) return a > x;
  if (b !== y) return b > y;
  return c >= z;
}

if (!versionSuffisante(process.versions.node)) {
  console.error(`Node ${process.versions.node} est trop ancien : il faut Node ${NODE_MINIMUM} ou plus (lancer « nvm use » dans ce dossier).`);
  process.exit(1);
}

const { LOGEMENTS } = await import("../lib/logements.ts");
const { prixDepuis, prixAJour } = await import("../lib/vitrine.ts");
const { GUIDES, guideChemin } = await import("../lib/guides.ts");
const { hubChemin, logementChemin } = await import("../components/sejour/textes.ts");

export const TITRE = "## Séjourner chez NomadAir";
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
    TITRE,
    `- Logements gérés par NomadAir, à réserver sur Airbnb : ${SITE}${hubChemin("fr")} (English: ${SITE}${hubChemin("en")})`,
    ...lignes,
    ...GUIDES.map((g) => `- Guide, [${g.titre.fr}](${SITE}${guideChemin(g.slug, "fr")}) : ${g.reponse.fr} English: ${SITE}${guideChemin(g.slug, "en")}`),
  ].join("\n");
}

export function appliquerSection(texte, aujourdHui = new Date()) {
  const a = texte.indexOf(`\n${TITRE}\n`) + 1 || (texte.startsWith(`${TITRE}\n`) ? 0 : -1);
  if (a === -1) throw new Error(`titre « ${TITRE} » introuvable dans llms.txt`);
  const reste = texte.slice(a);
  const suite = reste.indexOf("\n## ", 1);
  const apres = suite === -1 ? "" : `\n${reste.slice(suite + 1)}`;
  return `${texte.slice(0, a)}${sectionSejourner(aujourdHui)}\n${apres}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const chemin = fileURLToPath(new URL("../public/llms.txt", import.meta.url));
  const avant = readFileSync(chemin, "utf8");
  const apres = appliquerSection(avant);
  if (apres !== avant) writeFileSync(chemin, apres);
  console.log(`llms.txt : section Séjourner ${apres !== avant ? "mise à jour" : "déjà à jour"}`);
}
