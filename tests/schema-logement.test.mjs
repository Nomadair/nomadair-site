// JSON-LD schema.org des logements de l'espace « Séjourner ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { LOGEMENTS, logement } from "../lib/logements.ts";
import { prixDepuis, noteAffichable } from "../lib/vitrine.ts";
import { jsonLdLogement, jsonLdSejourner } from "../lib/schema-logement.ts";

const casita = logement("la-casita-saint-ouen");
const menara = logement("menara-garden-marrakech");
const avisDonnees = (note, nbAvis, cites = []) => ({
  [casita.slug]: { note, nbAvis, releveLe: "2026-12-20", cites },
});
const cite = { prenom: "Claire", mois: { fr: "novembre 2026", en: "November 2026" }, texte: { fr: "Très bien", en: "Great" }, note: 5 };

test("jsonLdLogement renvoie VacationRental, BreadcrumbList, FAQPage", () => {
  const [a, b, c] = jsonLdLogement(casita, "fr");
  assert.equal(a["@type"], "VacationRental");
  assert.equal(b["@type"], "BreadcrumbList");
  assert.equal(c["@type"], "FAQPage");
  for (const o of [a, b, c]) assert.equal(o["@context"], "https://schema.org");
});

test("VacationRental : url canonique FR et EN", () => {
  assert.equal(jsonLdLogement(casita, "fr")[0].url, "https://nomadair.co/sejourner/la-casita-saint-ouen");
  assert.equal(jsonLdLogement(casita, "en")[0].url, "https://nomadair.co/en/stay/la-casita-saint-ouen");
});

test("VacationRental : nom, description, images absolues, adresse sans rue, geo", () => {
  const r = jsonLdLogement(casita, "en")[0];
  assert.equal(r.name, casita.titre.en);
  assert.equal(r.description, casita.description.en);
  assert.ok(r.image.length >= 3);
  for (const u of r.image) assert.match(u, /^https:\/\/nomadair\.co\/sejourner\//);
  assert.equal(r.address["@type"], "PostalAddress");
  assert.equal(r.address.addressLocality, casita.ville.en);
  assert.equal(r.address.addressCountry, "FR");
  assert.equal(r.address.addressRegion, "Île-de-France");
  assert.ok(!("streetAddress" in r.address) && !("postalCode" in r.address));
  assert.deepEqual(r.geo, { "@type": "GeoCoordinates", latitude: casita.geo.lat, longitude: casita.geo.lng });
  assert.equal(jsonLdLogement(menara, "fr")[0].address.addressRegion, "Marrakech-Safi");
  assert.equal(jsonLdLogement(menara, "fr")[0].address.addressCountry, "MA");
});

test("containsPlace : Accommodation avec capacité, chambres, équipements", () => {
  const p = jsonLdLogement(casita, "fr")[0].containsPlace;
  assert.equal(p["@type"], "Accommodation");
  assert.equal(p.occupancy.value, casita.capacite.voyageurs);
  assert.equal(p.numberOfBedrooms, casita.capacite.chambres);
  assert.ok(p.amenityFeature.length > 0);
  assert.equal(p.amenityFeature[0]["@type"], "LocationFeatureSpecification");
  assert.equal(p.amenityFeature[0].value, true);
});

// Dates injectées : le lendemain du relevé (prix à jour) et bien plus tard (prix périmé).
const lendemain = (l) => new Date(new Date(`${prixDepuis(l.slug).releveLe}T00:00:00Z`).getTime() + 86_400_000);
const LOIN = new Date("2100-01-01T00:00:00Z");

test("offre : prix et devise réels, url Airbnb (prix à jour)", () => {
  for (const l of LOGEMENTS) {
    const r = jsonLdLogement(l, "fr", undefined, lendemain(l))[0];
    assert.ok(!("offers" in r) && !("provider" in r));
    assert.equal(r.makesOffer.url, l.airbnbUrl);
    assert.equal(r.makesOffer.priceSpecification.minPrice, prixDepuis(l.slug).montant);
    assert.equal(r.makesOffer.priceSpecification.priceCurrency, prixDepuis(l.slug).devise);
  }
  assert.ok(["EUR", "MAD"].includes(jsonLdLogement(menara, "fr", undefined, lendemain(menara))[0].makesOffer.priceSpecification.priceCurrency));
});

test("offre : absente quand le prix est périmé ou daté dans le futur (Ruling 22)", () => {
  for (const l of LOGEMENTS) {
    for (const lang of ["fr", "en"]) {
      assert.ok(!("makesOffer" in jsonLdLogement(l, lang, undefined, LOIN)[0]), `${l.slug} ${lang} : offre périmée publiée`);
      assert.ok(!("makesOffer" in jsonLdLogement(l, lang, undefined, new Date("2000-01-01"))[0]), `${l.slug} ${lang} : relevé futur`);
    }
  }
});

test("identifier = identifiant de l'annonce Airbnb", () => {
  for (const l of LOGEMENTS) {
    const id = jsonLdLogement(l, "fr")[0].identifier;
    assert.match(id, /^\d+$/);
    assert.ok(l.airbnbUrl.includes(`/rooms/${id}`));
  }
});

test("brand NomadAir avec téléphone", () => {
  assert.deepEqual(jsonLdLogement(casita, "fr")[0].brand, {
    "@type": "Organization", name: "NomadAir", url: "https://nomadair.co", telephone: "+33756914143",
  });
});

test("aggregateRating absent sous 4,8, présent à partir de 4,8", () => {
  assert.ok(!("aggregateRating" in jsonLdLogement(casita, "fr", avisDonnees(4.79, 30))[0]));
  assert.ok(!("aggregateRating" in jsonLdLogement(casita, "fr", avisDonnees(null, 0))[0]));
  const r = jsonLdLogement(casita, "fr", avisDonnees(4.9, 30))[0];
  assert.deepEqual(r.aggregateRating, { "@type": "AggregateRating", ratingValue: 4.9, reviewCount: 30, bestRating: 5 });
  // Avec les vraies données : présent si et seulement si noteAffichable le permet.
  for (const l of LOGEMENTS) {
    assert.equal("aggregateRating" in jsonLdLogement(l, "fr")[0], noteAffichable(l.slug) !== undefined);
  }
});

test("review = avis cités, absent quand il n'y en a pas", () => {
  assert.ok(!("review" in jsonLdLogement(casita, "fr", avisDonnees(4.9, 30, []))[0]));
  const r = jsonLdLogement(casita, "en", avisDonnees(4.9, 30, [cite]))[0];
  assert.equal(r.review.length, 1);
  assert.equal(r.review[0]["@type"], "Review");
  assert.equal(r.review[0].author.name, "Claire");
  assert.equal(r.review[0].reviewBody, "Great");
  assert.equal(r.review[0].reviewRating.ratingValue, 5);
});

test("FAQPage : questions dans la langue demandée", () => {
  for (const lang of ["fr", "en"]) {
    const f = jsonLdLogement(casita, lang)[2];
    assert.equal(f.mainEntity.length, casita.faq.length);
    assert.equal(f.mainEntity[0]["@type"], "Question");
    assert.equal(f.mainEntity[0].name, casita.faq[0].q[lang]);
    assert.equal(f.mainEntity[0].acceptedAnswer["@type"], "Answer");
    assert.equal(f.mainEntity[0].acceptedAnswer.text, casita.faq[0].r[lang]);
  }
});

test("BreadcrumbList : FR accueil > Séjourner > logement ; EN part de Stay (pas d'accueil propriétaires français)", () => {
  const fr = jsonLdLogement(casita, "fr")[1].itemListElement;
  assert.deepEqual(fr.map((x) => x.position), [1, 2, 3]);
  assert.deepEqual(fr.map((x) => x.name), ["Accueil", "Séjourner", casita.titre.fr]);
  assert.equal(fr[0].item, "https://nomadair.co");
  assert.equal(fr[1].item, "https://nomadair.co/sejourner");
  const en = jsonLdLogement(casita, "en")[1].itemListElement;
  assert.deepEqual(en.map((x) => x.position), [1, 2]);
  assert.deepEqual(en.map((x) => x.name), ["Stay", casita.titre.en]);
  assert.equal(en[0].item, "https://nomadair.co/en/stay");
  assert.equal(en[1].item, "https://nomadair.co/en/stay/la-casita-saint-ouen");
  assert.ok(!JSON.stringify(en).includes('"Home"'));
});

test("jsonLdSejourner : ItemList de 4 logements + BreadcrumbList", () => {
  const [liste, fil] = jsonLdSejourner("fr");
  assert.equal(liste["@type"], "ItemList");
  assert.equal(liste.itemListElement.length, LOGEMENTS.length);
  assert.equal(liste.itemListElement.length, 4);
  assert.equal(liste.itemListElement[0].position, 1);
  assert.equal(liste.itemListElement[0].url, `https://nomadair.co/sejourner/${LOGEMENTS[0].slug}`);
  assert.equal(jsonLdSejourner("en")[0].itemListElement[0].url, `https://nomadair.co/en/stay/${LOGEMENTS[0].slug}`);
  assert.equal(fil["@type"], "BreadcrumbList");
  assert.deepEqual(fil.itemListElement.map((x) => x.name), ["Accueil", "Séjourner"]);
  // EN : le hub est le début du fil, une liste d'un seul élément n'apporte rien à Google.
  const en = jsonLdSejourner("en");
  assert.equal(en.length, 1);
  assert.equal(en[0]["@type"], "ItemList");
});
