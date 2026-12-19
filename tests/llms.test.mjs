// llms.txt : la section « Séjourner chez NomadAir » est générée depuis les données du site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOGEMENTS } from "../lib/logements.ts";
import { prixDepuis } from "../lib/vitrine.ts";
import prixJson from "../lib/prix.json" with { type: "json" };
import { sectionSejourner, appliquerSection, versionSuffisante, TITRE } from "../scripts/generer-llms.mjs";

const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
const sectionPublique = () => {
  const a = llms.indexOf(TITRE);
  const b = llms.indexOf("\n## ", a + 1);
  return llms.slice(a, b === -1 ? undefined : b);
};
// Le lendemain du relevé le plus récent : les prix sont toujours « à jour », même après un rafraîchissement.
const dernierReleve = Object.values(prixJson).map((p) => p.releveLe).sort().at(-1);
const JOUR = new Date(new Date(`${dernierReleve}T00:00:00Z`).getTime() + 86_400_000);
const LOIN = new Date("2100-01-01T00:00:00Z");

test("la section publiée contient une ligne par logement, FR et EN, plus le hub", () => {
  const s = sectionPublique();
  assert.ok(s.includes("## Séjourner chez NomadAir"));
  assert.ok(s.includes("https://nomadair.co/sejourner") && s.includes("https://nomadair.co/en/stay"));
  for (const l of LOGEMENTS) {
    const ligne = s.split("\n").find((x) => x.includes(`https://nomadair.co/sejourner/${l.slug})`));
    assert.ok(ligne, `${l.slug} : ligne absente`);
    assert.ok(ligne.includes(`[${l.titre.fr}]`));
    assert.ok(ligne.includes(`jusqu'à ${l.capacite.voyageurs} voyageurs`));
    assert.ok(ligne.includes(`${l.ville.fr}, ${l.quartier.fr}`));
    assert.ok(ligne.endsWith(`English: https://nomadair.co/en/stay/${l.slug}`));
  }
});

test("les prix publiés sont ceux de lib/prix.json, avec la date du relevé", () => {
  const s = sectionPublique();
  for (const l of LOGEMENTS) {
    const p = prixDepuis(l.slug);
    const ligne = s.split("\n").find((x) => x.includes(`/sejourner/${l.slug})`));
    const [a, m, j] = p.releveLe.split("-");
    const attendu = p.devise === "EUR" ? `À partir de ${p.montant} € la nuit` : `À partir de ${p.montant} DH la nuit (environ ${p.euros} €)`;
    assert.ok(ligne.includes(attendu), `${l.slug} : prix`);
    assert.ok(ligne.includes(`relevé le ${j}/${m}/${a}`), `${l.slug} : date`);
  }
});

test("prix périmé : la phrase de prix disparaît", () => {
  const s = sectionSejourner(LOIN);
  assert.ok(!s.includes("À partir de"));
  assert.ok(sectionSejourner(JOUR).includes("À partir de"));
});

test("aucun mot interdit, aucun tiret long, aucune adresse de rue dans la section", () => {
  const s = sectionSejourner(JOUR).toLowerCase();
  for (const x of ["—", "–", "!", "problème", "alcool", "superhôte", "guestlucky", "digicode", "boîte à clés"]) {
    assert.ok(!s.includes(x), `« ${x} » publié`);
  }
  assert.ok(!/\b\d+\s*(bis\s+)?(rue|avenue|boulevard|chemin|allée|impasse)\b/.test(s), "adresse de rue publiée");
});

test("appliquerSection ne touche que la section, du titre au prochain titre ou à la fin", () => {
  const avant = `A\n\n${TITRE}\nvieux\n\n## Contact\nZ\n`;
  const apres = appliquerSection(avant, JOUR);
  assert.ok(apres.startsWith("A\n\n") && apres.endsWith("\n\n## Contact\nZ\n"));
  assert.ok(!apres.includes("vieux"));
  assert.equal(appliquerSection(apres, JOUR), apres, "pas idempotent");
  const enFin = appliquerSection(`A\n\n${TITRE}\nvieux\n`, JOUR);
  assert.ok(enFin.startsWith("A\n\n") && enFin.endsWith("\n") && !enFin.includes("vieux"));
  assert.equal(appliquerSection(enFin, JOUR), enFin);
  assert.throws(() => appliquerSection("sans la section", JOUR), /introuvable/);
});

test("le fichier publié est celui que la génération produit", () => {
  assert.equal(appliquerSection(llms, JOUR), llms);
  assert.ok(!llms.includes("<!--"), "repère HTML dans llms.txt");
});

test("versionSuffisante : Node 20 refusé, 22.18 et plus acceptés", () => {
  assert.equal(versionSuffisante("20.20.2"), false);
  assert.equal(versionSuffisante("22.17.9"), false);
  assert.equal(versionSuffisante("22.18.0"), true);
  assert.equal(versionSuffisante("22.23.4"), true);
  assert.equal(versionSuffisante("24.0.0"), true);
});
