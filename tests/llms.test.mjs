// llms.txt : la section « Séjourner chez NomadAir » est générée depuis les données du site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOGEMENTS } from "../lib/logements.ts";
import { prixDepuis } from "../lib/vitrine.ts";
import { sectionSejourner, appliquerSection, DEBUT, FIN } from "../scripts/generer-llms.mjs";

const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
const sectionPublique = () => llms.slice(llms.indexOf(DEBUT), llms.indexOf(FIN) + FIN.length);
const JOUR = new Date("2026-12-22T10:00:00Z");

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
  const s = sectionSejourner(new Date("2027-03-01T00:00:00Z"));
  assert.ok(!s.includes("À partir de"));
  assert.ok(sectionSejourner(JOUR).includes("À partir de"));
});

test("aucun mot interdit, aucun tiret long, aucune adresse de rue dans la section", () => {
  const s = sectionSejourner(JOUR).replace(/<!--.*?-->/g, "").toLowerCase();
  for (const x of ["—", "–", "!", "problème", "alcool", "superhôte", "guestlucky", "digicode", "boîte à clés"]) {
    assert.ok(!s.includes(x), `« ${x} » publié`);
  }
  assert.ok(!/\b\d+\s*(bis\s+)?(rue|avenue|boulevard|chemin|allée|impasse)\b/.test(s), "adresse de rue publiée");
});

test("appliquerSection ne touche que l'espace entre les repères", () => {
  const avant = `A\n${DEBUT}\nvieux\n${FIN}\nZ\n`;
  const apres = appliquerSection(avant, JOUR);
  assert.ok(apres.startsWith("A\n") && apres.endsWith("\nZ\n"));
  assert.ok(!apres.includes("vieux"));
  assert.equal(appliquerSection(apres, JOUR), apres, "pas idempotent");
  assert.throws(() => appliquerSection("sans repères", JOUR));
});
