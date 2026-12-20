// Prix « à partir de » et note des 4 logements (espace « Séjourner ») : relevés sur les annonces Airbnb publiques.
import { test } from "node:test";
import assert from "node:assert/strict";
import { LOGEMENTS } from "../lib/logements.ts";
import { prixDepuis, noteAffichable, avisCites, prixAJour, nombreAvis } from "../lib/vitrine.ts";
import AVIS from "../lib/avis.json" with { type: "json" };

const avis = (note, nbAvis, cites = []) => ({ x: { note, nbAvis, releveLe: "2026-12-20", cites } });

test("noteAffichable : rien sous 4,8, la note à partir de 4,8 inclus", () => {
  assert.equal(noteAffichable("x", avis(4.79, 12)), undefined);
  assert.deepEqual(noteAffichable("x", avis(4.8, 12)), { note: 4.8, avis: 12 });
  assert.deepEqual(noteAffichable("x", avis(5, 3)), { note: 5, avis: 3 });
});

test("noteAffichable : annonce sans note ou slug inconnu, rien", () => {
  assert.equal(noteAffichable("x", avis(null, 0)), undefined);
  assert.equal(noteAffichable("inconnu", avis(5, 3)), undefined);
  assert.equal(noteAffichable("inconnu"), undefined);
});

test("prixAJour : relevé de 21 jours au plus", () => {
  assert.equal(prixAJour("2026-12-01", new Date("2026-12-23")), false);
  assert.equal(prixAJour("2026-12-10", new Date("2026-12-23")), true);
  assert.equal(prixAJour("2026-12-02", new Date("2026-12-23")), true);
  // Jours calendaires : le 21e jour reste à jour toute la journée, le 22e non.
  assert.equal(prixAJour("2026-12-02", new Date("2026-12-23T15:00:00Z")), true);
  assert.equal(prixAJour("2026-12-02", new Date("2026-12-23T23:59:59Z")), true);
  assert.equal(prixAJour("2026-12-02", new Date("2026-12-24T00:00:01Z")), false);
  // Date de relevé illisible : jamais à jour.
  assert.equal(prixAJour("pas-une-date", new Date("2026-12-23")), false);
  assert.equal(prixAJour("2026-12-02", new Date("invalide")), false);
});

// Ruling 27 : le relevé est daté à l'heure de Paris, le calcul en UTC ; un jour d'avance est toléré.
test("prixAJour : relevé du lendemain (UTC) toléré, deux jours d'avance ou plus refusés", () => {
  assert.equal(prixAJour("2026-12-23", new Date("2026-12-23T08:00:00Z")), true, "relevé du jour");
  assert.equal(prixAJour("2026-12-24", new Date("2026-12-23T23:30:00Z")), true, "Paris déjà le 24, UTC encore le 23");
  assert.equal(prixAJour("2026-12-24", new Date("2026-12-23T00:00:00Z")), true, "demain (UTC)");
  assert.equal(prixAJour("2026-12-25", new Date("2026-12-23T23:59:59Z")), false, "dans 2 jours");
  assert.equal(prixAJour("2027-06-01", new Date("2026-12-23")), false);
});

test("chaque logement a un prix « à partir de » cohérent et une note relevée", () => {
  for (const l of LOGEMENTS) {
    const p = prixDepuis(l.slug);
    assert.ok(p, `prix manquant : ${l.slug}`);
    assert.ok(Number.isInteger(p.montant) && p.montant > 0, `montant : ${l.slug}`);
    assert.ok(Number.isInteger(p.euros) && p.euros > 0, `euros : ${l.slug}`);
    assert.match(p.releveLe, /^\d{4}-\d{2}-\d{2}$/);
    // Ruling 11 : la devise suit celle de l'annonce Airbnb.
    if (l.pays === "FR") assert.equal(p.devise, "EUR", l.slug);
    else assert.ok(["EUR", "MAD"].includes(p.devise), l.slug);
    if (p.devise === "EUR") assert.equal(p.euros, p.montant, l.slug);
    else assert.ok(p.euros >= p.montant / 12 && p.euros <= p.montant / 9, `conversion MAD : ${l.slug}`);
    const a = AVIS[l.slug];
    assert.ok(a, `avis non relevés : ${l.slug}`);
    assert.ok(a.note === null ? a.nbAvis === 0 : a.note > 0 && a.note <= 5 && a.nbAvis > 0, l.slug);
    const n = noteAffichable(l.slug);
    if (n) assert.ok(n.note >= 4.8 && n.avis > 0, l.slug);
  }
  assert.equal(prixDepuis("inconnu"), undefined);
  assert.equal(prixDepuis("studio-gueliz-marrakech").devise, "EUR", "le studio Guéliz est tarifé en euros sur Airbnb");
  assert.equal(prixDepuis("menara-garden-marrakech").devise, "MAD", "Menara Garden est tarifé en dirhams sur Airbnb");
});

test("avisCites : seulement les avis à 5 signés d'un prénom seul", () => {
  const t = { fr: "Super", en: "Great" };
  const m = { fr: "novembre 2026", en: "November 2026" };
  const donnees = avis(4.9, 10, [
    { prenom: "Sarah", mois: m, texte: t, note: 5 },
    { prenom: "Jean Pierre Paul", mois: m, texte: t, note: 5 },
    { prenom: "Leïla", mois: m, texte: t, note: 4 },
    { prenom: "Anne-Sophie", mois: m, texte: t, note: 5 },
    { prenom: "", mois: m, texte: t, note: 5 },
  ]);
  assert.deepEqual(avisCites("x", donnees).map((a) => a.prenom), ["Sarah", "Anne-Sophie"]);
  assert.deepEqual(avisCites("inconnu", donnees), []);
});

// Ruling 21 : un prénom = des lettres (accents compris, même décomposés), reliées par un trait d'union,
// une apostrophe ou une seule espace intérieure. Rendu nettoyé (NFC, sans espaces autour).
test("avisCites : prénoms composés, accentués (NFC et NFD) ou à apostrophe acceptés, nom rendu propre", () => {
  const t = { fr: "Super", en: "Great" };
  const m = { fr: "novembre 2026", en: "November 2026" };
  const garde = (prenom) => avisCites("x", avis(5, 3, [{ prenom, mois: m, texte: t, note: 5 }])).map((a) => a.prenom);
  assert.deepEqual(garde("Chris-Ann"), ["Chris-Ann"]);
  assert.deepEqual(garde("Valérie"), ["Valérie"]);
  assert.deepEqual(garde("Vale\u0301rie"), ["Valérie"], "NFD : rendu en NFC");
  assert.equal(garde("Vale\u0301rie")[0], "Val\u00e9rie");
  assert.deepEqual(garde("Anne Marie"), ["Anne Marie"]);
  assert.deepEqual(garde("  Zoé  "), ["Zoé"], "espaces autour retirés");
  assert.deepEqual(garde("D'Arcy"), ["D'Arcy"]);
  assert.deepEqual(garde("N’Golo"), ["N’Golo"]);
  for (const refuse of ["", "   ", "J.", "J", "Jean Pierre Paul", "Anne  Marie", "Anne--Marie", "-Anne", "Anne-", "Sarah1", "Sarah 🙂"]) {
    assert.deepEqual(garde(refuse), [], `« ${refuse} » aurait dû être refusé`);
  }
});

test("aucune citation de lib/avis.json n'est perdue en route", () => {
  for (const l of LOGEMENTS) assert.equal(avisCites(l.slug).length, AVIS[l.slug].cites.length, l.slug);
});

// Avis validés par Kenny le 20/12/2026 (NOMADAIR/08_Strategie/seo/2026-12-20-avis-cites-proposition.md).
// Toute nouvelle citation passe par son oui avant d'entrer ici.
test("avis cités : seulement des 5 étoiles validés, au plus 3 par logement, rien sans avis Airbnb", () => {
  for (const l of LOGEMENTS) {
    const { cites, nbAvis } = AVIS[l.slug];
    assert.ok(cites.length <= 3, `${l.slug} : plus de 3 citations`);
    if (nbAvis === 0) assert.deepEqual(cites, [], `${l.slug} : citation sans avis Airbnb`);
    for (const c of cites) {
      assert.equal(c.note, 5, `${l.slug} : ${c.prenom}`);
      assert.ok(c.mois.fr && c.mois.en && c.texte.fr && c.texte.en, `${l.slug} : ${c.prenom} incomplet`);
    }
  }
});

test("nombreAvis : le nombre de commentaires quand il y en a, sinon rien", () => {
  assert.equal(nombreAvis("x", avis(4.68, 47)), 47);
  assert.equal(nombreAvis("x", avis(5, 7)), 7);
  assert.equal(nombreAvis("x", avis(null, 0)), undefined);
  assert.equal(nombreAvis("inconnu", avis(5, 3)), undefined);
  for (const l of LOGEMENTS) {
    const a = AVIS[l.slug];
    assert.equal(nombreAvis(l.slug), a.nbAvis > 0 ? a.nbAvis : undefined, l.slug);
  }
});
