// Guides voyageurs (« où dormir près de… ») : données, données Google et outils de mise en ligne.
import { test } from "node:test";
import assert from "node:assert/strict";
import { GUIDES, guide, guideChemin, guidesDuLogement } from "../lib/guides.ts";
import { LOGEMENTS } from "../lib/logements.ts";
import { jsonLdGuide } from "../lib/schema-guide.ts";
import { passerEnAnglais } from "../scripts/langue-anglaise.mjs";
import { corpsIndexNow } from "../scripts/indexnow.mjs";

const textes = (v) =>
  typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(textes) : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => (k === "url" ? [] : textes(x))) : [];

test("guides : titres et descriptions aux longueurs lues par Google, dans les deux langues", () => {
  assert.ok(GUIDES.length >= 4);
  for (const g of GUIDES) for (const lang of ["fr", "en"]) {
    assert.ok(g.titre[lang].length <= 60, `${g.slug} ${lang} : titre ${g.titre[lang].length}`);
    assert.ok(g.description[lang].length <= 155, `${g.slug} ${lang} : description ${g.description[lang].length}`);
    assert.ok(g.reponse[lang].length >= 150, `${g.slug} ${lang} : la réponse courte ne répond pas`);
  }
});

test("guides : chaque logement cité existe, et chaque logement a au moins un guide", () => {
  for (const g of GUIDES) for (const s of g.logements) assert.ok(LOGEMENTS.some((l) => l.slug === s), `${g.slug} → ${s}`);
  for (const l of LOGEMENTS) assert.ok(guidesDuLogement(l.slug).length >= 1, `${l.slug} sans guide`);
});

test("guides : ni tiret long, ni point d'exclamation, ni mot interdit, ni détail d'accès", () => {
  for (const g of GUIDES) for (const t of textes(g))
    for (const interdit of ["—", "–", "!", "problème", "alcool", "superhôte", "superhost", "digicode", "boîte à clés"])
      assert.ok(!t.toLowerCase().includes(interdit), `${g.slug} : « ${interdit} » dans « ${t.slice(0, 60)} »`);
});

test("guides : tableaux réguliers et sources en https", () => {
  for (const g of GUIDES) {
    if (g.tableau) for (const ligne of g.tableau.lignes) assert.equal(ligne.length, g.tableau.entetes.length, g.slug);
    for (const s of g.sources) assert.match(s.url, /^https:\/\//);
  }
});

test("données Google d'un guide : Article daté, fil d'Ariane, FAQ, dans la bonne langue", () => {
  const g = guide("stade-de-france-parking");
  const [article, fil, faq] = jsonLdGuide(g, "en");
  assert.equal(article["@type"], "Article");
  assert.equal(article.inLanguage, "en");
  assert.equal(article.datePublished, "2026-12-31");
  assert.equal(article.mainEntityOfPage, "https://nomadair.co/en/stay/guide/stade-de-france-parking");
  assert.equal(fil.itemListElement.at(-1).item, "https://nomadair.co/en/stay/guide/stade-de-france-parking");
  assert.equal(faq.mainEntity.length, g.faq.length);
  assert.equal(guideChemin(g.slug, "fr"), "/sejourner/guide/stade-de-france-parking");
});

test("langue : seule la balise html passe en anglais, une page inattendue est refusée", () => {
  assert.equal(passerEnAnglais('<html lang="fr" class="x"><a lang="fr">Français</a>'), '<html lang="en" class="x"><a lang="fr">Français</a>');
  assert.equal(passerEnAnglais('<html lang="en" class="x">'), '<html lang="en" class="x">');
  assert.throws(() => passerEnAnglais("<html><body>"));
});

test("IndexNow : hôte, clé, adresse de la clé et liste du plan du site", () => {
  const c = corpsIndexNow("<url><loc>https://nomadair.co</loc></url><url><loc>https://nomadair.co/tarifs</loc></url>", "abcdef12");
  assert.deepEqual(c, {
    host: "nomadair.co",
    key: "abcdef12",
    keyLocation: "https://nomadair.co/abcdef12.txt",
    urlList: ["https://nomadair.co", "https://nomadair.co/tarifs"],
  });
});
