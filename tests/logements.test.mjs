// Données publiques des 4 logements (espace « Séjourner ») : complètes en FR et EN, et rien qui mène à la porte.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { LOGEMENTS, logement } from "../lib/logements.ts";

const BIENS = join(homedir(), "Desktop", "Bureau - MacBook Air de Salem", "NOMADAIR", "01_Biens");
const LIVRETS = ["blanc-mesnil", "saint-ouen", "marrakech-menara-garden-2", "marrakech-studio-gueliz-zellaqa"];

// Champs URL écartés des contrôles de caractères (Ruling 1 : les URL Maps peuvent contenir « ! »).
const CHAMPS_URL = new Set(["carte", "airbnbUrl", "src"]);
const texteSansUrl = (v) => JSON.stringify(v, (k, x) => (CHAMPS_URL.has(k) ? undefined : x));

// Un « Texte » est un objet dont les seules clés sont fr et en.
const estTexte = (x) => x && typeof x === "object" && !Array.isArray(x) && "fr" in x && "en" in x;
function textes(v, chemin = "", acc = []) {
  if (Array.isArray(v)) v.forEach((x, i) => textes(x, `${chemin}[${i}]`, acc));
  else if (v && typeof v === "object") {
    if (estTexte(v)) acc.push({ chemin, t: v });
    else for (const [k, x] of Object.entries(v)) textes(x, `${chemin}.${k}`, acc);
  }
  return acc;
}

test("les 4 logements, dans l'ordre, et logement() les retrouve", () => {
  assert.deepEqual(
    LOGEMENTS.map((l) => l.slug),
    ["blanc-mesnil", "la-casita-saint-ouen", "menara-garden-marrakech", "studio-gueliz-marrakech"],
  );
  assert.equal(logement("menara-garden-marrakech").pays, "MA");
  assert.equal(logement("tanger"), undefined);
});

test("chaque texte existe en français et en anglais", () => {
  const tous = textes(LOGEMENTS);
  assert.ok(tous.length > 100, `trop peu de textes trouvés (${tous.length})`);
  for (const { chemin, t } of tous) {
    assert.equal(typeof t.fr, "string", `${chemin}.fr`);
    assert.equal(typeof t.en, "string", `${chemin}.en`);
    assert.ok(t.fr.trim().length > 0, `${chemin}.fr vide`);
    assert.ok(t.en.trim().length > 0, `${chemin}.en vide`);
  }
});

test("titres et descriptions taillés pour Google, et uniques", () => {
  const vus = new Set();
  for (const l of LOGEMENTS) {
    for (const lang of ["fr", "en"]) {
      assert.ok(l.titre[lang].length <= 60, `${l.slug} titre.${lang} trop long (${l.titre[lang].length})`);
      assert.ok(l.description[lang].length <= 155, `${l.slug} description.${lang} trop longue (${l.description[lang].length})`);
      for (const v of [l.titre[lang], l.description[lang]]) {
        assert.ok(!vus.has(v), `en double : ${v}`);
        vus.add(v);
      }
    }
  }
});

test("aucune info d'accès ni mot interdit", () => {
  const brut = texteSansUrl(LOGEMENTS);
  const bas = brut.toLowerCase();
  const interdits = ["—", "–", "!", "problème", "alcool", "alcohol", "superh", "guestlucky", "wifi_mdp",
    "boîte à clés", "key box", "lockbox", "#k=", "/livret/", "digicode", "code"];
  for (const mot of interdits) assert.ok(!bas.includes(mot), `contient « ${mot} »`);
  // Les URL aussi : jamais de lien de livret ni de clé de livret.
  const complet = JSON.stringify(LOGEMENTS);
  for (const mot of ["#k=", "/livret/"]) assert.ok(!complet.includes(mot), `URL contient « ${mot} »`);
  assert.doesNotMatch(brut, /\b(bâtiment|building|porte|door|étage|floor)\s+[A-Z]?\d/i);
  assert.doesNotMatch(brut, /\b\d{1,3},? (avenue|rue|boulevard)/i);
});

test("aucun mot de passe wifi des livrets", () => {
  const complet = JSON.stringify(LOGEMENTS);
  for (const bien of LIVRETS) {
    const f = join(BIENS, bien, "livret", "livret.json");
    if (!existsSync(f)) continue;
    const mdp = JSON.parse(readFileSync(f, "utf8")).essentiel?.wifi_mdp;
    if (mdp) assert.ok(!complet.includes(mdp), `${bien} : mot de passe wifi présent`);
  }
});

test("position au quartier, FAQ fournie, lien Airbnb", () => {
  const decimales = (n) => (String(n).split(".")[1] || "").length;
  for (const l of LOGEMENTS) {
    assert.ok(decimales(l.geo.lat) <= 2 && decimales(l.geo.lng) <= 2, `${l.slug} : geo trop précis`);
    assert.ok(l.faq.length >= 5, `${l.slug} : FAQ trop courte`);
    assert.ok(l.airbnbUrl.startsWith("https://www.airbnb.fr/rooms/"), `${l.slug} : airbnbUrl`);
  }
});

test("6 photos par logement, servies depuis public/sejourner", () => {
  for (const l of LOGEMENTS) {
    assert.equal(l.photos.length, 6, `${l.slug} : ${l.photos.length} photos`);
    l.photos.forEach((p, i) => {
      const attendu = `/sejourner/${l.slug}/0${i + 1}.jpg`;
      assert.equal(p.src, attendu);
      assert.ok(existsSync(new URL(`../public${attendu}`, import.meta.url)), `${attendu} absente`);
    });
  }
});

test("règles et faits vérifiés : animaux refusés à Paris, aucun halal non sourcé", () => {
  const faq = (slug) => JSON.stringify(logement(slug).faq);
  for (const slug of ["blanc-mesnil", "la-casita-saint-ouen"]) {
    assert.ok(faq(slug).includes("Les animaux ne sont pas acceptés."), `${slug} : FAQ animaux (fr)`);
    assert.ok(faq(slug).includes("Pets are not allowed."), `${slug} : FAQ animaux (en)`);
    assert.ok(!/annonce Airbnb ou écrivez-nous/.test(faq(slug)), `${slug} : renvoi à la règle de l'annonce`);
  }
  // Aucune source marocaine ne dit « halal » : pas d'affirmation halal sur les logements de Marrakech.
  for (const l of LOGEMENTS.filter((l) => l.pays === "MA")) {
    assert.ok(!/halal/i.test(JSON.stringify(l.faq)), `${l.slug} : halal non sourcé dans la FAQ`);
  }
  // Un restaurant cité comme exemple halal doit être dit halal dans sa propre fiche.
  for (const l of LOGEMENTS) {
    const q = l.faq.find((f) => /halal/i.test(f.q.fr));
    if (!q) continue;
    for (const r of l.restos) {
      if (q.r.fr.includes(r.nom)) assert.match(r.texte.fr, /halal/i, `${l.slug} : ${r.nom} cité halal sans source`);
    }
  }
});

// Ruling 25 : anglais relu. « apartment » (pas « flat »), « Guéliz » partout, apostrophes droites,
// « petit taxi (small beige taxi) » à la première mention seulement.
test("textes anglais harmonisés : apartment, Guéliz, apostrophes droites, petit taxi", () => {
  for (const l of LOGEMENTS) {
    const en = textes(l).map((x) => x.t.en);
    for (const t of en) {
      assert.ok(!/\bflats?\b/i.test(t), `${l.slug} : « flat » dans « ${t} »`);
      assert.ok(!t.includes("Gueliz"), `${l.slug} : « Gueliz » sans accent dans « ${t} »`);
      assert.ok(!t.includes("’"), `${l.slug} : apostrophe typographique dans « ${t} »`);
      assert.ok(!/small beige taxis? (can|wait)/i.test(t), `${l.slug} : ancienne formule taxi dans « ${t} »`);
    }
  }
  assert.equal(logement("la-casita-saint-ouen").titre.en, "La Casita: Saint-Ouen apartment, 5 min walk to Paris");
  assert.ok(logement("studio-gueliz-marrakech").description.en.endsWith("For a couple or a solo traveller."));
  const bm = logement("blanc-mesnil");
  // 9 min mesurées sur Google Maps le 01/12/2026, 10 écrites sur l'annonce Airbnb : le site dit pareil.
  assert.ok(bm.angle.en.includes("the Le Bourget exhibition centre 10"), "Le Bourget");
  assert.ok(bm.faq.some((f) => f.r.en.includes("Drive in and forget about parking.")), "FAQ parking");
  for (const slug of ["menara-garden-marrakech", "studio-gueliz-marrakech"]) {
    assert.ok(logement(slug).intro.en.includes("petit taxi (small beige taxi)"), `${slug} : première mention du petit taxi`);
  }
  // Les textes français ne bougent pas.
  assert.ok(logement("menara-garden-marrakech").intro.fr.includes("petits taxis beiges"));
});
