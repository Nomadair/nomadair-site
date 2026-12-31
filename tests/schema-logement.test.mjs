// JSON-LD schema.org des logements de l'espace « Séjourner ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { LOGEMENTS, logement } from "../lib/logements.ts";
import { prixDepuis } from "../lib/vitrine.ts";
import { jsonLdLogement, jsonLdSejourner } from "../lib/schema-logement.ts";

const casita = logement("la-casita-saint-ouen");
const menara = logement("menara-garden-marrakech");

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
  assert.ok(!("streetAddress" in r.address) );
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

// Search Console, 30/12/2026 : « makesOffer » sans dates de séjour rend les 4 fiches non valides.
test("prix : en toutes lettres dans priceRange, jamais dans une offre sans dates", () => {
  for (const l of LOGEMENTS) {
    const p = prixDepuis(l.slug);
    const r = jsonLdLogement(l, "fr", lendemain(l))[0];
    for (const absent of ["makesOffer", "offers"]) assert.ok(!(absent in r), `${l.slug} : ${absent}`);
    assert.ok(r.priceRange.includes(String(p.montant)), `${l.slug} : montant`);
    assert.ok(jsonLdLogement(l, "en", lendemain(l))[0].priceRange.startsWith("From "), `${l.slug} : anglais`);
  }
});

test("prix : absent quand le relevé est périmé ou daté dans le futur (Ruling 22)", () => {
  for (const l of LOGEMENTS) {
    for (const lang of ["fr", "en"]) {
      assert.ok(!("priceRange" in jsonLdLogement(l, lang, LOIN)[0]), `${l.slug} ${lang} : prix périmé publié`);
      assert.ok(!("priceRange" in jsonLdLogement(l, lang, new Date("2000-01-01"))[0]), `${l.slug} ${lang} : relevé futur`);
    }
  }
});

test("champs attendus par Google : horaires, type, lits, code postal, équipements en anglais", () => {
  const r = jsonLdLogement(casita, "fr")[0];
  assert.equal(r.additionalType, "Apartment");
  assert.equal(r.checkinTime, "15:00:00");
  assert.equal(r.checkoutTime, "11:00:00");
  assert.equal(r.address.postalCode, "93400");
  assert.deepEqual(r.sameAs, [casita.airbnbUrl]);
  assert.equal(r.containsPlace.additionalType, "EntirePlace");
  assert.deepEqual(r.containsPlace.floorSize, { "@type": "QuantitativeValue", value: 65, unitCode: "MTK" });
  assert.equal(jsonLdLogement(logement("studio-gueliz-marrakech"), "fr")[0].checkinTime, "16:00:00");
  for (const l of LOGEMENTS) {
    const p = jsonLdLogement(l, "fr")[0].containsPlace;
    assert.equal(p.bed.reduce((n, b) => n + b.numberOfBeds, 0), l.capacite.lits, `${l.slug} : nombre de lits`);
    for (const b of p.bed) assert.ok(b.typeOfBed, `${l.slug} : type de lit`);
    assert.ok(p.amenityFeature.some((a) => a.name === "wifi" && a.value === true), `${l.slug} : wifi`);
    assert.deepEqual(p.amenityFeature, jsonLdLogement(l, "en")[0].containsPlace.amenityFeature, `${l.slug} : mêmes équipements dans les deux langues`);
  }
  const equip = (slug) => jsonLdLogement(logement(slug), "fr")[0].containsPlace.amenityFeature;
  for (const slug of ["blanc-mesnil", "la-casita-saint-ouen", "menara-garden-marrakech"])
    assert.ok(equip(slug).some((a) => a.name === "parkingType" && a.value === "Free"), `${slug} : parking gratuit`);
  assert.ok(!equip("studio-gueliz-marrakech").some((a) => a.name === "parkingType" && a.value === "Free"), "Guéliz n'a pas de parking gratuit");
  assert.ok(equip("menara-garden-marrakech").some((a) => a.name === "pool" && a.value === true));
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

// Règle Google : ne pas baliser des avis ou des notes repris d'un autre site. Ils restent lisibles dans la page.
test("ni note ni avis Airbnb dans les données Google", () => {
  for (const l of LOGEMENTS) for (const lang of ["fr", "en"]) {
    const r = jsonLdLogement(l, lang)[0];
    assert.ok(!("aggregateRating" in r) && !("review" in r), `${l.slug} ${lang}`);
  }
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
