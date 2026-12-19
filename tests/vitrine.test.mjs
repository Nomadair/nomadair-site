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
    { prenom: "Jean Dupont", mois: m, texte: t, note: 5 },
    { prenom: "Leïla", mois: m, texte: t, note: 4 },
    { prenom: "Anne-Sophie", mois: m, texte: t, note: 5 },
    { prenom: "", mois: m, texte: t, note: 5 },
  ]);
  assert.deepEqual(avisCites("x", donnees).map((a) => a.prenom), ["Sarah", "Anne-Sophie"]);
  assert.deepEqual(avisCites("inconnu", donnees), []);
});

test("les citations restent vides tant que Kenny ne les a pas validées", () => {
  for (const l of LOGEMENTS) assert.deepEqual(avisCites(l.slug), [], l.slug);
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
