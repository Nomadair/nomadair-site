// Test de fumée sur le site exporté (dossier out/) : la page publiée contient l'essentiel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const page = () => readFileSync(join(OUT, "index.html"), "utf8");

test("la page d'accueil est en français et porte la signature", () => {
  const html = page();
  assert.match(html, /<html lang="fr"/);
  assert.match(html, /Vous possédez\./);
});

test("les balises de partage sont présentes", () => {
  const html = page();
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:image"/);
});

test("la FAQ structurée est publiée pour Google", () => {
  assert.match(page(), /"@type":"FAQPage"/);
});

test("les fichiers racine sont publiés", () => {
  for (const f of ["404.html", "CNAME", "robots.txt", "sitemap.xml", "llms.txt"]) {
    assert.ok(existsSync(join(OUT, f)), `${f} manquant`);
  }
  assert.equal(readFileSync(join(OUT, "CNAME"), "utf8").trim(), "nomadair.co");
});

export { OUT, page, readdirSync };

test("toutes les sections du site sont présentes", () => {
  const html = page().replace(/&#x27;|&#39;/g, "'");
  for (const titre of [
    "Nos annonces Airbnb.",
    "Le QG NomadAir, tout en clair.",
    "Les galères ? Réglées.",
    "Ce que disent nos voyageurs.",
    "En France et au Maroc.",
    "Trois étapes, sans surprise.",
    "Demandez l'audit gratuit de votre bien.",
  ]) {
    assert.ok(html.includes(titre), `section manquante : ${titre}`);
  }
});

test("sans clé mail, le formulaire bascule sur WhatsApp", () => {
  const dossier = join(OUT, "_next", "static", "chunks");
  const fichiers = readdirSync(dossier, { recursive: true }).filter((f) => String(f).endsWith(".js"));
  const trouve = fichiers.some((f) => {
    const code = readFileSync(join(dossier, String(f)), "utf8");
    return code.includes("33756914143") && code.includes("wa.me/") && code.includes("noopener,noreferrer");
  });
  assert.ok(trouve, "le formulaire n'ouvre pas WhatsApp en repli");
});

test("le QG est montré comme une conversation Telegram", () => {
  const html = page().replace(/&#x27;|&#39;/g, "'");
  assert.ok(html.includes("Combien j'ai gagné ce mois-ci ?"), "question du propriétaire absente");
  assert.ok(html.includes("Exemple de conversation"), "mention d'exemple absente");
});

test("en repli WhatsApp, l'écran demande d'envoyer le message au lieu d'annoncer un envoi", () => {
  const dossier = join(OUT, "_next", "static", "chunks");
  const code = readdirSync(dossier, { recursive: true })
    .filter((f) => String(f).endsWith(".js"))
    .map((f) => readFileSync(join(dossier, String(f)), "utf8"))
    .join("\n");
  assert.ok(code.includes("Envoyez le message WhatsApp pour finaliser"), "texte de repli absent");
});

test("un seul numéro de contact : le 07 56 91 41 43", () => {
  const legales = readFileSync(join(OUT, "mentions-legales.html"), "utf8");
  const publie = [page(), legales, readFileSync(join(OUT, "llms.txt"), "utf8")].join("\n");
  assert.ok(!publie.includes("767211909") && !publie.includes("67 21 19 09"), "l'ancien numéro est encore publié");
  assert.ok(!publie.includes("619741903") && !publie.includes("19 74 19 03"), "le 06 est encore publié");
  assert.ok(publie.includes("+33756914143"), "le 07 manque dans les données Google");
  assert.ok(publie.includes("tel:+33756914143"), "le lien d'appel ne pointe pas vers le 07");
});

test("Google Analytics n'est pas chargé avant le consentement", () => {
  assert.ok(!page().includes("googletagmanager.com"), "le script Google est dans la page avant tout choix");
});

test("le bandeau propose Refuser et Accepter, et le pied de page « Gérer les cookies »", () => {
  const dossier = join(OUT, "_next", "static", "chunks");
  const code = readdirSync(dossier, { recursive: true })
    .filter((f) => String(f).endsWith(".js"))
    .map((f) => readFileSync(join(dossier, String(f)), "utf8"))
    .join("\n");
  assert.ok(code.includes("Tout refuser") && code.includes("Tout accepter"), "boutons du bandeau absents");
  assert.ok(page().includes("Gérer les cookies"), "lien du pied de page absent");
});

test("les mentions légales identifient l'éditeur et l'hébergeur", () => {
  const html = readFileSync(join(OUT, "mentions-legales.html"), "utf8").replace(/&#x27;|&#39;/g, "'");
  for (const attendu of ["Altaïs Capital", "995 305 133 RCS Caen", "5 Chemin de la Baulue, 14760 Bretteville-sur-Odon", "743 995", "Kenny Salem", "GitHub, Inc."]) {
    assert.ok(html.includes(attendu), `mentions légales : manque ${attendu}`);
  }
});

test("la politique de confidentialité couvre le formulaire, les cookies et les droits", () => {
  const html = readFileSync(join(OUT, "confidentialite.html"), "utf8").replace(/&#x27;|&#39;/g, "'");
  for (const attendu of ["Web3Forms", "WhatsApp", "Google Analytics", "6 mois", "CNIL", "contact@nomadair.co"]) {
    assert.ok(html.includes(attendu), `confidentialité : manque ${attendu}`);
  }
});

test("le pied de page mène aux deux pages légales", () => {
  const html = page();
  assert.ok(html.includes('href="/mentions-legales"'), "lien mentions légales absent");
  assert.ok(html.includes('href="/confidentialite"'), "lien confidentialité absent");
});

test("le formulaire a deux étapes et propose d'envoyer les photos sur WhatsApp", () => {
  const dossier = join(OUT, "_next", "static", "chunks");
  const code = readdirSync(dossier, { recursive: true })
    .filter((f) => String(f).endsWith(".js"))
    .map((f) => readFileSync(join(dossier, String(f)), "utf8"))
    .join("\n")
    .replace(/\\u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})/g, (_, u, x) => String.fromCharCode(parseInt(u ?? x, 16)));
  assert.ok(page().includes("Adresse du bien"), "étape 1 : champ adresse absent de la page");
  assert.ok(code.includes("Envoyer mes photos sur WhatsApp"), "bouton photos absent");
  assert.ok(code.includes("Vos coordonnées"), "étape 2 absente");
});

const LOCALES = ["saint-ouen", "le-blanc-mesnil", "seine-saint-denis"];
const pageDe = (chemin) => readFileSync(join(OUT, `${chemin}.html`), "utf8");

test("les pages locales sont publiées, et seulement celles-là", () => {
  for (const s of LOCALES) assert.ok(existsSync(join(OUT, "conciergerie-airbnb", `${s}.html`)), `${s} manquante`);
  assert.ok(!existsSync(join(OUT, "conciergerie-airbnb", "paris.html")), "page-porte Paris générée");
});

test("chaque page locale porte le mot-clé, son canonical, le fil d'Ariane, le 07 et l'audit", () => {
  for (const s of LOCALES) {
    const html = pageDe(`conciergerie-airbnb/${s}`);
    assert.match(html, /<h1[^>]*>[^<]*Conciergerie Airbnb/, `${s} : H1`);
    assert.ok(html.includes(`<link rel="canonical" href="https://nomadair.co/conciergerie-airbnb/${s}"`), `${s} : canonical`);
    assert.ok(html.includes('"@type":"BreadcrumbList"'), `${s} : fil d'Ariane`);
    assert.ok(html.includes('"@type":"Service"'), `${s} : Service`);
    assert.ok(html.includes("tel:+33756914143"), `${s} : téléphone`);
    assert.ok(html.includes('id="simulateur"'), `${s} : formulaire d'audit`);
  }
});

test("aucun lien interne vers une page locale absente", () => {
  const pages = ["index", ...LOCALES.map((s) => `conciergerie-airbnb/${s}`)];
  for (const p of pages) {
    for (const [, cible] of pageDe(p).matchAll(/href="\/(conciergerie-airbnb\/[a-z-]+)"/g)) {
      assert.ok(existsSync(join(OUT, `${cible}.html`)), `${p} → /${cible} cassé`);
    }
  }
});

test("la page Tarifs explique les 20 % avec un exemple chiffré", () => {
  assert.ok(existsSync(join(OUT, "tarifs.html")), "tarifs.html manquante");
  const html = pageDe("tarifs").replace(/&nbsp;| | /g, " ");
  const titre = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.match(titre, /tarif/i);
  assert.match(titre, /conciergerie airbnb/i);
  assert.ok(html.includes("20 %"), "20 % absent");
  for (const montant of ["2 000 €", "400 €", "1 600 €"]) assert.ok(html.includes(montant), `${montant} absent`);
  for (const s of LOCALES) assert.ok(html.includes(`href="/conciergerie-airbnb/${s}"`), `lien ${s} absent`);
  assert.ok(html.includes("tel:+33756914143"));
});

const pagesPubliees = () =>
  [
    "index",
    "mentions-legales",
    "confidentialite",
    "tarifs",
    ...(existsSync(join(OUT, "blog.html")) ? ["blog"] : []),
    ...(existsSync(join(OUT, "blog")) ? readdirSync(join(OUT, "blog")).filter((f) => f.endsWith(".html")).map((f) => `blog/${f.replace(".html", "")}`) : []),
    ...readdirSync(join(OUT, "conciergerie-airbnb")).filter((f) => f.endsWith(".html")).map((f) => `conciergerie-airbnb/${f.replace(".html", "")}`),
  ];
const titreDe = (html) => html.match(/<title>([^<]*)<\/title>/)[1].replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

test("l'accueil vise « Conciergerie Airbnb », sans balise keywords ni adresse Paris", () => {
  const html = page();
  const titre = titreDe(html);
  assert.ok(titre.length <= 60, `titre trop long (${titre.length})`);
  assert.ok(titre.includes("Conciergerie Airbnb"), "titre sans le mot-clé");
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1].replace(/&#x27;/g, "'");
  assert.ok(desc.length <= 155, `description trop longue (${desc.length})`);
  assert.ok(!html.includes('name="keywords"'), "balise keywords encore là");
  assert.ok(!html.includes('"addressLocality":"Paris"'), "adresse Paris dans les données Google");
  assert.ok(html.includes("Conciergerie Airbnb en Seine-Saint-Denis"), "accroche locale absente de l'accueil");
});

test("le pied de page lie les pages locales et les tarifs", () => {
  const html = page();
  for (const s of LOCALES) assert.ok(html.includes(`href="/conciergerie-airbnb/${s}"`), `lien ${s} absent`);
  assert.ok(html.includes('href="/tarifs"'), "lien tarifs absent");
});

test("une seule FAQ structurée par page locale (pas celle de l'accueil en plus)", () => {
  for (const s of LOCALES) {
    const n = pageDe(`conciergerie-airbnb/${s}`).split('"@type":"FAQPage"').length - 1;
    assert.equal(n, 1, `${s} : ${n} FAQPage`);
  }
});

test("le sitemap liste exactement les pages publiées", () => {
  const xml = readFileSync(join(OUT, "sitemap.xml"), "utf8");
  const urls = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]).sort();
  const sejourner = ["sejourner", "en/stay", ...LOGEMENTS.flatMap((l) => [`sejourner/${l.slug}`, `en/stay/${l.slug}`])];
  const guides = GUIDES.flatMap((g) => [`sejourner/guide/${g.slug}`, `en/stay/guide/${g.slug}`]);
  const attendu = [...pagesPubliees(), ...sejourner, ...guides].map((p) => (p === "index" ? "https://nomadair.co" : `https://nomadair.co/${p}`)).sort();
  assert.deepEqual(urls, attendu);
});

test("chaque page a un titre unique", () => {
  const titres = pagesPubliees().map((p) => titreDe(pageDe(p)));
  assert.equal(new Set(titres).size, titres.length, titres.join(" | "));
});

test("Tarifs : le ménage est payé par le voyageur, et le versement ne promet rien que le contrat ne dit", () => {
  const html = pageDe("tarifs").replace(/&#x27;/g, "'");
  assert.ok(html.includes("frais de ménage sont payés par le voyageur"), "qui paie le ménage n'est pas dit");
  assert.ok(!html.includes("Nos 20 % couvrent tout"), "promesse « couvrent tout » encore là");
  assert.ok(!html.includes("Airbnb verse les revenus après chaque arrivée"), "mode de versement affirmé");
  assert.ok(html.includes("selon votre contrat"), "versement non renvoyé au contrat");
});

test("aucune note Airbnb publiée tant qu'on est sous 4,8", () => {
  const publie = [...pagesPubliees().map(pageDe), readFileSync(join(OUT, "llms.txt"), "utf8")].join("\n");
  for (const note of ["4,76", "4,65", "4,69", "4,7/5", "4,6/5", "/ 5 sur Airbnb", "note moyenne"]) {
    assert.ok(!publie.includes(note), `« ${note} » encore publié`);
  }
});

test("l'article prix conciergerie Airbnb est publié, distinct de la page Tarifs", () => {
  const chemin = "blog/prix-conciergerie-airbnb";
  assert.ok(existsSync(join(OUT, `${chemin}.html`)), "article manquant");
  const html = pageDe(chemin).replace(/&#x27;/g, "'");
  const titre = titreDe(html);
  assert.match(titre, /prix d'une conciergerie Airbnb/i);
  assert.notEqual(titre, titreDe(pageDe("tarifs")));
  assert.match(html, /<h1[^>]*>[^<]*conciergerie Airbnb/i);
  assert.ok(html.includes('"@type":"Article"'), "Article JSON-LD absent");
  assert.ok(html.includes('"@type":"FAQPage"'), "FAQ absente");
  assert.ok(html.includes('href="/tarifs"'), "lien vers Tarifs absent");
  assert.ok(html.includes('href="/conciergerie-airbnb/seine-saint-denis"'), "lien vers le 93 absent");
  assert.ok(html.includes("tel:+33756914143"));
  assert.ok(html.split(" ").length > 1200, "article trop court");
});

test("le blog liste ses articles et le pied de page y mène", () => {
  assert.ok(existsSync(join(OUT, "blog.html")), "page blog manquante");
  assert.ok(pageDe("blog").includes('href="/blog/prix-conciergerie-airbnb"'));
  assert.ok(page().includes('href="/blog"'), "lien blog absent du pied de page");
});

// ---- Espace « Séjourner » (pages françaises) ----
import { LOGEMENTS } from "../lib/logements.ts";

const texteVisible = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
// Les avis cités sont la parole des voyageurs : les règles de style ne s'y appliquent pas (Ruling 28).
const sansAvis = (html) => html.replace(/<section[^>]*data-avis-voyageurs[\s\S]*?<\/section>/, " ");
const attribut = (html, motif) => html.match(motif)?.[1]?.replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

// Ruling 22 : le prix suit prixAJour à la date du build (heure d'écriture de out/), il ne bloque jamais le déploiement.
import { prixAJour } from "../lib/vitrine.ts";
const PRIX_JSON = JSON.parse(readFileSync(new URL("../lib/prix.json", import.meta.url), "utf8"));
const DATE_BUILD = statSync(join(OUT, "sejourner.html")).mtime;
const prixFrais = (slug) => prixAJour(PRIX_JSON[slug].releveLe, DATE_BUILD);
const phrasePrixFr = (p) =>
  p.devise === "EUR" ? `À partir de ${p.montant} € la nuit, frais compris` : `À partir de ${p.montant} DH la nuit (environ ${p.euros} €), frais compris`;
const phrasePrixEn = (p) =>
  p.devise === "EUR" ? `From €${p.montant} a night, fees included` : `From ${p.montant} MAD a night (about €${p.euros}), fees included`;

test("Séjourner : l'accueil voyageurs et les 4 pages logement sont publiés", () => {
  assert.ok(existsSync(join(OUT, "sejourner.html")), "sejourner.html manquant");
  for (const l of LOGEMENTS) assert.ok(existsSync(join(OUT, "sejourner", `${l.slug}.html`)), `${l.slug} manquant`);
});

test("Séjourner : chaque page logement a ses données Google, son lien Airbnb, son hreflang et un seul h1", () => {
  // Le prix est vérifié à la phrase exacte dans le test « prix en euros, en dirhams… ».
  for (const l of LOGEMENTS) {
    const html = pageDe(`sejourner/${l.slug}`);
    assert.ok(html.includes('"@type":"VacationRental"'), `${l.slug} : VacationRental absent`);
    assert.ok(html.includes(`href="${l.airbnbUrl}"`), `${l.slug} : lien Airbnb absent`);
    // Next écrit « hrefLang » : les noms d'attributs HTML ne tiennent pas compte de la casse.
    assert.match(html, /<link rel="alternate" hreflang="en"/i, `${l.slug} : hreflang en absent`);
    assert.equal(html.split("<h1").length - 1, 1, `${l.slug} : pas exactement un h1`);
  }
});

test("Séjourner : canonical, hreflang fr et x-default, titre et description aux bonnes longueurs", () => {
  const titres = [];
  for (const chemin of ["sejourner", ...LOGEMENTS.map((l) => `sejourner/${l.slug}`)]) {
    const html = pageDe(chemin);
    assert.ok(html.includes(`<link rel="canonical" href="https://nomadair.co/${chemin}"`), `${chemin} : canonical`);
    if (chemin !== "sejourner") {
      const slug = chemin.split("/")[1];
      const h = html.replace(/hrefLang=/g, "hreflang=");
      assert.ok(h.includes(`hreflang="en" href="https://nomadair.co/en/stay/${slug}"`), `${chemin} : hreflang en`);
      assert.ok(h.includes(`hreflang="fr" href="https://nomadair.co/${chemin}"`), `${chemin} : hreflang fr`);
      assert.ok(h.includes(`hreflang="x-default" href="https://nomadair.co/${chemin}"`), `${chemin} : x-default`);
      assert.ok(html.includes(`property="og:image" content="https://nomadair.co/sejourner/${slug}/01.jpg"`), `${chemin} : og:image`);
    }
    const titre = titreDe(html);
    const desc = attribut(html, /<meta name="description" content="([^"]*)"/);
    assert.ok(titre.length <= 60, `${chemin} : titre trop long (${titre.length})`);
    assert.ok(desc && desc.length <= 155, `${chemin} : description absente ou trop longue`);
    titres.push(titre);
  }
  titres.push(...pagesPubliees().map((p) => titreDe(pageDe(p))));
  assert.equal(new Set(titres).size, titres.length, "titres en double");
});

test("Séjourner : prix en euros, en dirhams avec l'équivalent, date du relevé et bouton Airbnb (prix périmé : bloc retiré)", () => {
  const accueil = texteVisible(pageDe("sejourner"));
  for (const l of LOGEMENTS) {
    const html = pageDe(`sejourner/${l.slug}`);
    const texte = texteVisible(html);
    const p = PRIX_JSON[l.slug];
    const [a, m, j] = p.releveLe.split("-");
    if (prixFrais(l.slug)) {
      assert.ok(texte.includes(phrasePrixFr(p)), `${l.slug} : prix ${p.devise}`);
      assert.ok(texte.includes(`Prix relevé sur Airbnb le ${j}/${m}/${a}`), `${l.slug} : date du relevé`);
      assert.ok(html.includes('"priceRange":"À partir de'), `${l.slug} : offre absente des données Google`);
      assert.ok(accueil.includes(phrasePrixFr(p)), `accueil : prix de ${l.slug} absent`);
    } else {
      assert.ok(!texte.includes("À partir de"), `${l.slug} : prix périmé affiché`);
      assert.ok(!texte.includes("Prix relevé sur Airbnb"), `${l.slug} : date d'un prix périmé affichée`);
      assert.ok(!html.includes('"priceRange":"À partir de'), `${l.slug} : offre périmée dans les données Google`);
      assert.ok(!accueil.includes(phrasePrixFr(p)), `accueil : prix périmé de ${l.slug} affiché`);
    }
    assert.ok(texte.includes("Voir les disponibilités sur Airbnb"), `${l.slug} : bouton`);
    assert.match(html, new RegExp(`href="${l.airbnbUrl}" target="_blank" rel="noopener`), `${l.slug} : bouton sans nouvel onglet`);
  }
});

test("Séjourner : la note n'apparaît qu'à 4,8 ou plus, la section avis est masquée sans avis cités", () => {
  const avis = JSON.parse(readFileSync(new URL("../lib/avis.json", import.meta.url), "utf8"));
  for (const l of LOGEMENTS) {
    const texte = texteVisible(pageDe(`sejourner/${l.slug}`));
    const a = avis[l.slug];
    if (a.note !== null && a.note >= 4.8 && a.nbAvis > 0) {
      assert.ok(texte.includes(`★ ${a.note.toFixed(1).replace(".", ",")} · ${a.nbAvis} avis sur Airbnb`), `${l.slug} : note absente`);
      const en = texteVisible(pageDe(`en/stay/${l.slug}`));
      assert.ok(en.includes(`★ ${a.note.toFixed(1)} · ${a.nbAvis} review${a.nbAvis > 1 ? "s" : ""} on Airbnb`), `${l.slug} EN : note absente`);
    } else {
      assert.ok(!texte.includes("★"), `${l.slug} : note affichée sous 4,8`);
      if (a.note !== null) assert.ok(!texte.includes(String(a.note).replace(".", ",")), `${l.slug} : ${a.note} publié`);
    }
    if (a.cites.length === 0) assert.ok(!texte.includes("Ce que disent les voyageurs"), `${l.slug} : section avis vide affichée`);
  }
});

test("Séjourner : les images ont un texte alternatif et seule la première se charge tout de suite", () => {
  for (const l of LOGEMENTS) {
    const html = pageDe(`sejourner/${l.slug}`);
    const imgs = [...html.matchAll(/<img [^>]*>/g)].map((m) => m[0]).filter((i) => i.includes(`/sejourner/${l.slug}/`));
    assert.equal(imgs.length, l.photos.length, `${l.slug} : ${imgs.length} photos`);
    imgs.forEach((img, i) => {
      assert.match(img, /alt="[^"]+"/, `${l.slug} : photo ${i + 1} sans alt`);
      assert.equal(img.includes('loading="lazy"'), i > 0, `${l.slug} : photo ${i + 1} chargement`);
    });
  }
});

test("Séjourner : l'accueil voyageurs liste les 4 logements avec ses données Google", () => {
  const html = pageDe("sejourner");
  assert.equal(html.split("<h1").length - 1, 1, "pas exactement un h1");
  assert.ok(html.includes('"@type":"ItemList"'), "ItemList absent");
  for (const l of LOGEMENTS) assert.ok(html.includes(`href="/sejourner/${l.slug}"`), `lien ${l.slug} absent`);
});

test("Séjourner : chaque page logement mène aux trois autres", () => {
  for (const l of LOGEMENTS) {
    const html = pageDe(`sejourner/${l.slug}`);
    for (const autre of LOGEMENTS.filter((x) => x.slug !== l.slug)) {
      assert.ok(html.includes(`href="/sejourner/${autre.slug}"`), `${l.slug} → ${autre.slug} absent`);
    }
  }
});

test("Séjourner : le menu mène à l'espace voyageurs et le pied de page aux 4 logements", () => {
  const html = page();
  assert.ok(html.includes('href="/sejourner"'), "lien Séjourner absent du menu");
  for (const l of LOGEMENTS) assert.ok(html.includes(`href="/sejourner/${l.slug}"`), `pied de page : ${l.slug} absent`);
});

test("Séjourner : textes publiés sans tiret long, sans point d'exclamation ni mot interdit", () => {
  for (const chemin of ["sejourner", ...LOGEMENTS.map((l) => `sejourner/${l.slug}`)]) {
    const texte = texteVisible(pageDe(chemin));
    for (const interdit of ["—", "–", "!", "problème", "alcool", "Superhôte", "GuestLucky"]) {
      assert.ok(!texte.toLowerCase().includes(interdit.toLowerCase()), `${chemin} : « ${interdit} » publié`);
    }
  }
});

// ---- Séjourner, correction 1 ----
const AVIS_JSON = JSON.parse(readFileSync(new URL("../lib/avis.json", import.meta.url), "utf8"));
const nbAvisAttendu = (slug) => {
  const a = AVIS_JSON[slug];
  const noteOk = a.note !== null && a.note >= 4.8 && a.nbAvis > 0;
  return !noteOk && a.nbAvis > 0 ? a.nbAvis : undefined;
};

test("Séjourner : « Audit gratuit » mène au formulaire de l'accueil, pas à une ancre absente", () => {
  const html = pageDe("sejourner");
  assert.ok(!html.includes('href="#simulateur"'), "lien #simulateur mort encore présent");
  assert.ok(html.includes('href="/#simulateur"'), "lien /#simulateur absent");
});

test("Séjourner : sous 4,8, le nombre d'avis s'affiche sans la note (page logement et carte de l'accueil)", () => {
  const accueil = texteVisible(pageDe("sejourner"));
  for (const l of LOGEMENTS) {
    const texte = texteVisible(pageDe(`sejourner/${l.slug}`));
    const n = nbAvisAttendu(l.slug);
    if (n !== undefined) {
      assert.ok(texte.includes(`${n} avis sur Airbnb`), `${l.slug} : « ${n} avis sur Airbnb » absent`);
      assert.ok(!texte.includes("★"), `${l.slug} : note affichée sous 4,8`);
      assert.ok(accueil.includes(`${n} avis sur Airbnb`), `accueil : nombre d'avis de ${l.slug} absent`);
    } else {
      // Avec la note (4,8 et plus), « avis sur Airbnb » suit l'étoile ; sans avis, rien.
      const horsNote = texte.replace(/★ \d,\d · \d+ avis sur Airbnb/g, "");
      assert.ok(!horsNote.includes("avis sur Airbnb"), `${l.slug} : nombre d'avis affiché à tort`);
    }
  }
  assert.ok(nbAvisAttendu("blanc-mesnil") !== undefined, "Blanc-Mesnil doit être couvert par ce test");
});

test("Séjourner : l'accueil a sa propre carte de partage et une seule image chargée tout de suite", () => {
  const html = pageDe("sejourner");
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'), "twitter:card absent");
  assert.ok(html.includes('name="twitter:image" content="https://nomadair.co/sejourner/'), "twitter:image absente");
  assert.ok(!html.includes('name="twitter:image" content="https://nomadair.co/og-image.png"'), "carte de l'accueil propriétaires héritée");
  assert.ok(html.includes('property="og:image:alt"'), "alt de l'image Open Graph absent");
  const imgs = [...html.matchAll(/<img [^>]*>/g)].map((m) => m[0]).filter((i) => i.includes('src="/sejourner/'));
  assert.equal(imgs.length, LOGEMENTS.length);
  imgs.forEach((img, i) => assert.equal(img.includes('loading="lazy"'), i > 0, `carte ${i + 1} : chargement`));
  assert.ok(imgs[0].includes('fetchPriority="high"') || imgs[0].includes('fetchpriority="high"'), "première image sans priorité");
});

test("Séjourner : listes défilantes nommées, données JSON-LD sans « < » brut", () => {
  for (const chemin of ["sejourner", ...LOGEMENTS.map((l) => `sejourner/${l.slug}`)]) {
    const html = pageDe(chemin);
    for (const [, corps] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.ok(!corps.includes("<"), `${chemin} : « < » brut dans le JSON-LD`);
    }
  }
  for (const l of LOGEMENTS) {
    const html = pageDe(`sejourner/${l.slug}`).replace(/&#x27;/g, "'");
    assert.ok(html.includes('<ul aria-label="Où manger"'), `${l.slug} : liste restaurants sans nom`);
    assert.ok(html.includes('<ul aria-label="À voir autour"'), `${l.slug} : liste balades sans nom`);
    assert.ok(!html.includes("snap-mandatory"), `${l.slug} : défilement encore forcé`);
  }
});

test("« Audit gratuit » : ancre locale là où la page a son formulaire, accueil sinon", () => {
  for (const chemin of ["index", "tarifs", "blog/prix-conciergerie-airbnb", ...LOCALES.map((s) => `conciergerie-airbnb/${s}`)]) {
    const html = pageDe(chemin);
    assert.ok(html.includes('id="simulateur"'), `${chemin} : formulaire absent`);
    assert.ok(html.includes('href="#simulateur"'), `${chemin} : ancre locale absente`);
    assert.ok(!html.includes('href="/#simulateur"'), `${chemin} : renvoie vers l'accueil au lieu du formulaire de la page`);
  }
  for (const chemin of ["sejourner", "blog", ...LOGEMENTS.map((l) => `sejourner/${l.slug}`)]) {
    const html = pageDe(chemin);
    assert.ok(!html.includes('id="simulateur"'), `${chemin} : a un formulaire, revoir la règle`);
    assert.ok(html.includes('href="/#simulateur"'), `${chemin} : lien vers l'accueil absent`);
    assert.ok(!html.includes('href="#simulateur"'), `${chemin} : ancre morte`);
  }
});

// ---- Séjourner : pages anglaises (/en/stay) ----
const hreflangs = (html) => html.replace(/hrefLang=/g, "hreflang=");

test("Stay (EN) : le hub et les 4 pages logement sont publiés", () => {
  assert.ok(existsSync(join(OUT, "en", "stay.html")), "en/stay.html manquant");
  for (const l of LOGEMENTS) assert.ok(existsSync(join(OUT, "en", "stay", `${l.slug}.html`)), `${l.slug} EN manquant`);
});

test("Stay (EN) : contenu anglais, <main lang=\"en\">, canonical, hreflang fr/en/x-default et un seul h1", () => {
  for (const l of LOGEMENTS) {
    const chemin = `en/stay/${l.slug}`;
    const html = pageDe(chemin);
    const h = hreflangs(html);
    const texte = texteVisible(html);
    assert.ok(html.includes('<main lang="en"'), `${chemin} : <main lang="en"> absent`);
    if (prixFrais(l.slug)) assert.ok(texte.includes(phrasePrixEn(PRIX_JSON[l.slug])), `${chemin} : prix absent`);
    else {
      assert.ok(!texte.includes("a night"), `${chemin} : prix périmé affiché`);
      assert.ok(!texte.includes("Price checked on Airbnb"), `${chemin} : date d'un prix périmé affichée`);
      assert.ok(!html.includes('"priceRange"'), `${chemin} : offre périmée dans les données Google`);
    }
    assert.ok(html.includes(`<link rel="canonical" href="https://nomadair.co/${chemin}"`), `${chemin} : canonical`);
    assert.ok(h.includes(`hreflang="fr" href="https://nomadair.co/sejourner/${l.slug}"`), `${chemin} : hreflang fr`);
    assert.ok(h.includes(`hreflang="en" href="https://nomadair.co/${chemin}"`), `${chemin} : hreflang en`);
    assert.ok(h.includes(`hreflang="x-default" href="https://nomadair.co/sejourner/${l.slug}"`), `${chemin} : x-default`);
    assert.ok(html.includes('property="og:locale" content="en_GB"'), `${chemin} : og:locale en_GB`);
    assert.ok(html.includes('property="og:locale:alternate" content="fr_FR"'), `${chemin} : og:locale:alternate`);
    assert.equal(html.split("<h1").length - 1, 1, `${chemin} : pas exactement un h1`);
    assert.ok(html.includes('"@type":"VacationRental"'), `${chemin} : VacationRental absent`);
    assert.ok(html.includes(`https://nomadair.co/en/stay/${l.slug}`), `${chemin} : URL EN dans le JSON-LD`);
    assert.ok(html.includes(`href="${l.airbnbUrl}"`), `${chemin} : lien Airbnb absent`);
    assert.ok(titreDe(html).length <= 60, `${chemin} : titre trop long`);
  }
});

test("Stay (EN) : le hub est en anglais, lié aux 4 logements, avec canonical et hreflang", () => {
  const html = pageDe("en/stay");
  const h = hreflangs(html);
  assert.ok(html.includes('<main lang="en"'), "hub : <main lang=\"en\"> absent");
  assert.ok(html.includes('<link rel="canonical" href="https://nomadair.co/en/stay"'), "hub : canonical");
  assert.ok(h.includes('hreflang="fr" href="https://nomadair.co/sejourner"'), "hub : hreflang fr");
  assert.ok(h.includes('hreflang="en" href="https://nomadair.co/en/stay"'), "hub : hreflang en");
  assert.ok(h.includes('hreflang="x-default" href="https://nomadair.co/sejourner"'), "hub : x-default");
  assert.equal(html.split("<h1").length - 1, 1, "hub : pas exactement un h1");
  assert.match(texteVisible(html), /Our Airbnb homes, near Paris and in Marrakech/);
  for (const l of LOGEMENTS) assert.ok(html.includes(`href="/en/stay/${l.slug}"`), `hub : lien ${l.slug}`);
  assert.ok(html.includes("https://nomadair.co/en/stay"), "hub : JSON-LD EN");
});

test("Stay (EN) : menu et pied de page en anglais, lien vers le français, aucun lien propriétaire", () => {
  for (const chemin of ["en/stay", ...LOGEMENTS.map((l) => `en/stay/${l.slug}`)]) {
    const html = pageDe(chemin);
    const texte = texteVisible(html);
    assert.ok(/<a [^>]*href="\/en\/stay"[^>]*>\s*(<[^>]*>)*\s*Stay/.test(html) || texte.includes("Stay"), `${chemin} : menu Stay`);
    assert.ok(/hrefLang="fr"|hreflang="fr"/i.test(html.match(/<a [^>]*>[^<]*Français/)?.[0] ?? ""), `${chemin} : lien Français avec hreflang`);
    assert.ok(html.includes('href="tel:+33756914143"'), `${chemin} : téléphone`);
    for (const l of LOGEMENTS) assert.ok(html.includes(`href="/en/stay/${l.slug}"`), `${chemin} : pied de page ${l.slug}`);
    for (const absent of ["Audit gratuit", 'href="#simulateur"', 'href="/#simulateur"', "/tarifs", "/blog", "/conciergerie-airbnb"]) {
      assert.ok(!html.includes(absent), `${chemin} : « ${absent} » ne doit pas apparaître en anglais`);
    }
  }
});

test("Stay (EN) : textes sans tiret long, sans point d'exclamation ni mot interdit", () => {
  for (const chemin of ["en/stay", ...LOGEMENTS.map((l) => `en/stay/${l.slug}`)]) {
    const texte = texteVisible(pageDe(chemin));
    for (const interdit of ["—", "–", "!", "problem", "alcohol", "Superhost", "GuestLucky", "Superhôte"]) {
      assert.ok(!texte.toLowerCase().includes(interdit.toLowerCase()), `${chemin} : « ${interdit} » publié`);
    }
  }
});

test("Séjourner : lien « English » entre les pages françaises et anglaises, et pas dans le menu de l'accueil du site", () => {
  const accueil = page();
  assert.ok(!accueil.includes('href="/en/stay'), "l'accueil du site ne doit pas lier /en/stay");
  assert.ok(!/>Stay</.test(accueil), "l'accueil du site ne doit pas montrer « Stay »");
  const hub = pageDe("sejourner");
  assert.ok(/<a [^>]*href="\/en\/stay"[^>]*>English<\/a>/.test(hub), "hub FR : lien English absent");
  for (const l of LOGEMENTS) {
    const html = pageDe(`sejourner/${l.slug}`);
    assert.ok(new RegExp(`<a [^>]*href="/en/stay/${l.slug}"[^>]*>English</a>`).test(html), `${l.slug} : lien English absent`);
    assert.ok(/<a [^>]*>English<\/a>/.test(html) && /hrefLang="en"|hreflang="en"/i.test(html.match(/<a [^>]*>English<\/a>/)[0]), `${l.slug} : hreflang du lien`);
  }
  const en = pageDe("en/stay/la-casita-saint-ouen");
  assert.ok(/<a [^>]*href="\/sejourner\/la-casita-saint-ouen"[^>]*>Français<\/a>/.test(en), "EN : lien Français vers la page jumelle");
});

// ---- Séjourner, tâche 6 : plan du site, robots, llms.txt, fiche entreprise ----
const SITE = "https://nomadair.co";
const urlsSejourner = () => [
  `${SITE}/sejourner`,
  `${SITE}/en/stay`,
  ...LOGEMENTS.flatMap((l) => [`${SITE}/sejourner/${l.slug}`, `${SITE}/en/stay/${l.slug}`]),
];

test("plan du site : les 10 URL Séjourner, sans barre finale, avec hreflang fr, en et x-default", () => {
  const xml = readFileSync(join(OUT, "sitemap.xml"), "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  for (const u of urlsSejourner()) assert.ok(locs.includes(u), `${u} absent du plan du site`);
  const blocs = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  const paires = [["/sejourner", "/en/stay"], ...LOGEMENTS.map((l) => [`/sejourner/${l.slug}`, `/en/stay/${l.slug}`])];
  for (const [fr, en] of paires) {
    for (const chemin of [fr, en]) {
      const bloc = blocs.find((b) => b.includes(`<loc>${SITE}${chemin}</loc>`));
      assert.ok(bloc, `${chemin} : bloc absent`);
      assert.ok(bloc.includes(`hreflang="fr" href="${SITE}${fr}"`), `${chemin} : hreflang fr`);
      assert.ok(bloc.includes(`hreflang="en" href="${SITE}${en}"`), `${chemin} : hreflang en`);
      assert.ok(bloc.includes(`hreflang="x-default" href="${SITE}${fr}"`), `${chemin} : x-default`);
    }
  }
});

test("robots.txt : un seul bloc User-agent, avec Allow, les deux Disallow et le plan du site", () => {
  const txt = readFileSync(join(OUT, "robots.txt"), "utf8");
  assert.equal(txt.split(/user-agent:/i).length - 1, 1, "plus d'un bloc User-agent");
  for (const ligne of ["User-agent: *", "Allow: /", "Disallow: /ig/", "Disallow: /livret/", "Sitemap: https://nomadair.co/sitemap.xml"]) {
    assert.ok(txt.split("\n").includes(ligne), `« ${ligne} » absent`);
  }
});

test("llms.txt : section Séjourner chez NomadAir avec les 4 logements en français et en anglais", () => {
  const txt = readFileSync(join(OUT, "llms.txt"), "utf8");
  assert.ok(txt.includes("## Séjourner chez NomadAir"), "section absente");
  for (const u of urlsSejourner()) assert.ok(txt.includes(u), `${u} absent de llms.txt`);
});

test("accueil : le LocalBusiness porte l'adresse du siège, reprise des mentions légales", () => {
  const html = page();
  const m = html.match(/"address":(\{[^}]*\})/);
  assert.ok(m, "address absente");
  const a = JSON.parse(m[1]);
  assert.deepEqual(a, {
    "@type": "PostalAddress",
    streetAddress: "5 Chemin de la Baulue",
    postalCode: "14760",
    addressLocality: "Bretteville-sur-Odon",
    addressCountry: "FR",
  });
  assert.ok(texteVisible(pageDe("mentions-legales")).includes("5 Chemin de la Baulue, 14760 Bretteville-sur-Odon"));
});

test("Tarifs : fil d'Ariane structuré Accueil puis Tarifs", () => {
  const html = pageDe("tarifs");
  assert.ok(html.includes('"@type":"BreadcrumbList"'), "BreadcrumbList absent");
  assert.ok(html.includes('"name":"Accueil","item":"https://nomadair.co/"'));
  assert.ok(html.includes('"name":"Tarifs","item":"https://nomadair.co/tarifs"'));
});

// ---- Garde-fous de publication : livrets voyageurs (Séjourner) ----
const BIENS_LIVRET = ["blanc-mesnil", "la-casita", "menara-garden", "studio-gueliz"];
const LIVRET = (bien, dossier = OUT) => join(dossier, "livret", bien, "index.html");

function listerFichiers(dossier) {
  if (!existsSync(dossier)) return [];
  return readdirSync(dossier, { recursive: true }).map((f) => join(dossier, String(f)));
}

// Verdict noindex d'une page (balise robots) : fonction pure, testable sur une fixture.
function porteNoindex(html) {
  return /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html);
}

// Verdict « coffre chiffré, aucun mot de passe wifi en clair » : fonction pure.
// Renvoie la liste des problèmes (jamais de valeur).
function problemesCoffre(html) {
  const problemes = [];
  const m = html.match(/<script type="application\/json" id="coffre">([\s\S]*?)<\/script>/);
  if (!m) problemes.push("bloc coffre chiffré absent");
  else {
    try {
      const j = JSON.parse(m[1]);
      if (typeof j.iv !== "string" || typeof j.ct !== "string" || !j.iv || !j.ct) problemes.push("coffre sans iv/ct");
    } catch {
      problemes.push("coffre illisible");
    }
  }
  const verrou =
    '<span class="verrou"><span class="l-fr">Dans votre message d’arrivée</span><span class="l-en">In your arrival message</span></span>';
  const emplacements = [...html.matchAll(/<div class="mdp">([\s\S]*?)<\/div>(?!<\/span>)/g)].map((x) => x[0]);
  if (emplacements.length === 0) problemes.push("emplacement du mot de passe absent");
  for (const e of emplacements) {
    if (e !== `<div class="mdp">${verrou}</div>`) problemes.push("l'emplacement du mot de passe n'est pas le cadenas exact");
  }
  // Règle structurelle : hors du bloc coffre, aucune clé wifi_mdp, et tout data-copie reste vide.
  const horsCoffre = html.replace(/<script type="application\/json" id="coffre">[\s\S]*?<\/script>/, "");
  if (/wifi_mdp/i.test(horsCoffre)) problemes.push("clé wifi_mdp présente hors du coffre");
  for (const x of horsCoffre.matchAll(/data-copie="([^"]*)"/g)) {
    if (x[1] !== "") problemes.push("data-copie pré-rempli");
  }
  if (!/class="carte wifi" data-copie=""/.test(horsCoffre)) problemes.push("carte wifi absente");
  return problemes;
}

test("livrets : les 4 pages existent et portent noindex", () => {
  for (const bien of BIENS_LIVRET) {
    const f = LIVRET(bien);
    assert.ok(existsSync(f), `livret/${bien}/index.html manquant`);
    assert.ok(porteNoindex(readFileSync(f, "utf8")), `livret/${bien} sans noindex`);
  }
});

test("garde-fou noindex : une page sans noindex est détectée", () => {
  assert.equal(porteNoindex('<meta name="robots" content="index, follow">'), false);
  assert.equal(porteNoindex('<meta name="robots" content="noindex, nofollow">'), true);
});

test("livrets : aucun .mp4 publié sous out/livret", () => {
  const mp4 = listerFichiers(join(OUT, "livret")).filter((f) => /\.mp4$/i.test(f));
  assert.deepEqual(mp4, [], "mp4 sous out/livret");
});

test("livrets : coffre chiffré présent et aucun mot de passe wifi en clair (CI)", () => {
  for (const bien of BIENS_LIVRET) {
    const p = problemesCoffre(readFileSync(LIVRET(bien), "utf8"));
    assert.deepEqual(p, [], `livret/${bien} : ${p.join(" ; ")}`);
  }
});

test("garde-fou coffre : un mot de passe en clair est détecté", () => {
  const faux =
    '<script type="application/json" id="coffre">{"iv":"a","ct":"b"}</script>' +
    '<button class="carte wifi" data-copie=""><div class="mdp">motdepasse</div></button>';
  assert.ok(problemesCoffre(faux).length > 0);
  const base =
    '<script type="application/json" id="coffre">{"iv":"a","ct":"b"}</script>' +
    '<button class="carte wifi" data-copie=""><div class="mdp"><span class="verrou"><span class="l-fr">Dans votre message d’arrivée</span><span class="l-en">In your arrival message</span></span></div></button>';
  assert.deepEqual(problemesCoffre(base), []);
  // texte quelconque dans le cadenas, wifi_mdp hors coffre, data-copie rempli : détectés
  assert.ok(problemesCoffre(base.replace("In your arrival message", "abcd1234")).length > 0);
  assert.ok(problemesCoffre(base + '<i data-x="wifi_mdp"></i>').length > 0);
  assert.ok(problemesCoffre(base.replace('data-copie=""', 'data-copie="x"')).length > 0);
  assert.ok(problemesCoffre(base.replace("</button>", '<div class="mdp">secret</div></button>')).length > 0);
});

test("livrets : les vidéos d'accès chiffrées sont publiées, sans menara-garden", () => {
  for (const bien of ["blanc-mesnil", "la-casita", "studio-gueliz"]) {
    assert.ok(existsSync(join(OUT, "livret", bien, "video-acces.bin")), `${bien} : video-acces.bin manquant`);
  }
  assert.ok(!existsSync(join(OUT, "livret", "menara-garden", "video-acces.bin")));
});

test("aucun fichier publié ne contient un mot de passe wifi des livrets, hors coffre chiffré (local, LIVRETS_SOURCES)", (t) => {
  const src = process.env.LIVRETS_SOURCES;
  if (!src) {
    t.skip("LIVRETS_SOURCES absente (CI) : vérification locale des mots de passe wifi ignorée");
    return;
  }
  assert.ok(existsSync(src), "LIVRETS_SOURCES pointe vers un dossier introuvable");
  const dossiers = ["blanc-mesnil", "saint-ouen", "marrakech-menara-garden-2", "marrakech-studio-gueliz-zellaqa"];
  const secrets = [];
  const manquants = [];
  for (const slug of dossiers) {
    let mdp;
    try {
      mdp = JSON.parse(readFileSync(join(src, slug, "livret", "livret.json"), "utf8"))?.essentiel?.wifi_mdp;
    } catch {
      throw new Error(`livret.json illisible pour ${slug}`);
    }
    if (typeof mdp !== "string" || mdp.trim().length < 4) {
      manquants.push(slug);
      continue;
    }
    const v = mdp.trim();
    const formes = new Set([
      v,
      v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;"),
      v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"),
      encodeURIComponent(v),
      encodeURI(v),
      escape(v),
    ]);
    secrets.push({ slug, formes: [...formes] });
  }
  assert.deepEqual(manquants, [], "mot de passe wifi introuvable ou trop court pour ces biens (valeurs non affichées)");
  const BINAIRES = /\.(bin|jpe?g|png|webp|avif|gif|ico|woff2?|ttf|otf|mp4|mov|webm|mp3|pdf)$/i;
  const fichiers = listerFichiers(OUT).filter((f) => statSync(f).isFile() && !BINAIRES.test(f));
  const touches = [];
  for (const f of fichiers) {
    const contenu = readFileSync(f, "utf8");
    for (const s of secrets) if (s.formes.some((forme) => contenu.includes(forme))) touches.push(`${f.replace(OUT, "out/")} (bien ${s.slug})`);
  }
  assert.deepEqual(touches, [], "mot de passe wifi présent en clair dans out/ (valeur non affichée)");
});

// ---- Revue finale (Rulings 23 à 25) ----
import vm from "node:vm";
import { SCRIPT_BARRE_FINALE } from "../lib/barre-finale.ts";

// Exécute le script de la page 404 avec une fausse adresse ; renvoie l'adresse de redirection (ou null).
function redirection(pathname, search = "", hash = "") {
  let cible = null;
  const location = { pathname, search, hash, replace: (u) => (cible = u) };
  vm.runInNewContext(SCRIPT_BARRE_FINALE, { location });
  return cible;
}

test("404 : une adresse à barre finale renvoie vers la même sans barre (Ruling 23)", () => {
  assert.equal(redirection("/blog/"), "/blog");
  assert.equal(redirection("/sejourner/la-casita-saint-ouen/", "?a=1", "#faq"), "/sejourner/la-casita-saint-ouen?a=1#faq");
  assert.equal(redirection("/en/stay//"), "/en/stay");
  assert.equal(redirection("/"), null, "la racine ne bouge pas");
  assert.equal(redirection("//"), null, "pas de redirection vers une adresse vide");
  assert.equal(redirection("/page-inconnue"), null, "une vraie 404 reste une 404");
});

test("404 : la page publiée porte le script de redirection et garde son message", () => {
  const html = readFileSync(join(OUT, "404.html"), "utf8");
  assert.ok(html.includes(SCRIPT_BARRE_FINALE), "script de redirection absent de out/404.html");
  assert.ok(html.includes("location.replace"));
  assert.ok(texteVisible(html).includes("Cette page n'existe pas."), "message 404 absent");
});

const filAriane = (html) => html.match(/<nav aria-label="(?:Breadcrumb|Fil d&#x27;Ariane|Fil d'Ariane)"[^>]*>([\s\S]*?)<\/nav>/)?.[1];

test("fil d'Ariane : FR part de l'accueil, EN part de Stay sans lien vers l'accueil propriétaires (Ruling 25)", () => {
  for (const l of LOGEMENTS) {
    const fr = filAriane(pageDe(`sejourner/${l.slug}`));
    assert.ok(fr && fr.includes('href="/"') && texteVisible(fr).trim().startsWith("Accueil"), `${l.slug} : fil FR`);
    const en = filAriane(pageDe(`en/stay/${l.slug}`));
    assert.ok(en, `${l.slug} : fil EN absent`);
    assert.ok(!en.includes('href="/"'), `${l.slug} : fil EN mène à l'accueil français`);
    assert.ok(texteVisible(en).trim().startsWith("Stay"), `${l.slug} : fil EN ne part pas de Stay`);
    assert.ok(!texteVisible(en).includes("Home"), `${l.slug} : « Home » dans le fil EN`);
  }
  const hub = filAriane(pageDe("en/stay"));
  assert.ok(hub && !hub.includes('href="/"') && texteVisible(hub).trim() === "Stay", "hub EN : fil");
  assert.ok(filAriane(pageDe("sejourner")).includes('href="/"'), "hub FR : fil sans accueil");
  for (const chemin of ["en/stay", ...LOGEMENTS.map((l) => `en/stay/${l.slug}`)]) {
    assert.ok(!pageDe(chemin).includes('"name":"Home"'), `${chemin} : « Home » dans le JSON-LD`);
  }
});

test("Stay (EN) : libellés relus, « apartment », Guéliz et petit taxi harmonisés (Ruling 25)", () => {
  const hub = texteVisible(pageDe("en/stay"));
  assert.ok(hub.includes("We are on hand throughout your stay."), "intro du hub");
  assert.ok(hub.includes("View this home"), "lien des cartes");
  assert.ok(!hub.includes("See the home"));
  for (const l of LOGEMENTS) {
    const html = pageDe(`en/stay/${l.slug}`);
    const texte = texteVisible(sansAvis(html));
    assert.ok(texte.includes("Amenities") && !texte.includes("In the home"), `${l.slug} : titre équipements`);
    assert.ok(texte.includes("Things to see nearby") && !texte.includes("Around you"), `${l.slug} : titre balades`);
    for (const t of [texte, titreDe(html)]) {
      assert.ok(!/\bflats?\b/i.test(t), `${l.slug} : « flat » publié`);
      assert.ok(!/Gueliz/.test(t), `${l.slug} : « Gueliz » sans accent`);
      assert.ok(!t.includes("’"), `${l.slug} : apostrophe typographique en anglais`);
      assert.ok(!/small beige taxis? (can|wait)/i.test(t), `${l.slug} : « small beige taxi » hors première mention`);
    }
    const petit = texte.indexOf("petit taxi");
    if (petit !== -1) {
      assert.ok(texte.slice(petit).startsWith("petit taxi (small beige taxi)"), `${l.slug} : la première mention de « petit taxi » n'est pas expliquée`);
      assert.equal(texte.split("(small beige taxi)").length - 1, 1, `${l.slug} : explication répétée`);
    }
  }
  assert.equal(titreDe(pageDe("en/stay/la-casita-saint-ouen")), "La Casita: Saint-Ouen apartment, 5 min walk to Paris");
  const gueliz = attribut(pageDe("en/stay/studio-gueliz-marrakech"), /<meta name="description" content="([^"]*)"/);
  assert.ok(gueliz.endsWith("For a couple or a solo traveller."), "description Guéliz");
  for (const l of LOGEMENTS) {
    const d = attribut(pageDe(`en/stay/${l.slug}`), /<meta name="description" content="([^"]*)"/);
    assert.ok(!/\bflats?\b|Gueliz/.test(d), `${l.slug} : description EN`);
  }
  const bm = texteVisible(pageDe("en/stay/blanc-mesnil"));
  assert.ok(bm.includes("the Le Bourget exhibition centre") && !bm.includes("trade shows 5"), "Le Bourget");
  assert.ok(bm.includes("Drive in and forget about parking."), "FAQ parking");
});

test("bandeau cookies : textes anglais sur /en, français ailleurs, et lien pour changer d'avis en anglais (Ruling 24)", async () => {
  const { textesBandeau } = await import("../lib/consentement.ts");
  const en = textesBandeau("/en/stay/blanc-mesnil");
  assert.deepEqual(textesBandeau("/en/stay"), en);
  assert.deepEqual(textesBandeau("/en"), en);
  const fr = textesBandeau("/sejourner");
  assert.deepEqual(textesBandeau("/"), fr);
  assert.deepEqual(textesBandeau(null), fr);
  assert.deepEqual(textesBandeau("/enfants"), fr, "/enfants n'est pas une page anglaise");
  assert.equal(fr.accepter, "Tout accepter");
  assert.equal(fr.refuser, "Tout refuser");
  assert.equal(en.accepter, "Accept all");
  assert.equal(en.refuser, "Reject all");
  assert.match(en.texte, /Google Analytics/);
  for (const t of Object.values(en)) {
    assert.ok(!/[—–!]/.test(t), `« ${t} » : ponctuation interdite`);
    assert.ok(!/[àâçéèêëîïôûù]/i.test(t), `« ${t} » : texte anglais attendu`);
  }
  const source = readFileSync(new URL("../components/Cookies.tsx", import.meta.url), "utf8");
  assert.ok(source.includes("usePathname") && source.includes("textesBandeau"), "le bandeau ne suit pas la langue de la page");
  for (const l of LOGEMENTS) assert.ok(texteVisible(pageDe(`en/stay/${l.slug}`)).includes("Manage cookies"), `${l.slug} : lien cookies EN absent`);
});

test("avis cités : chaque avis validé est publié en FR et en EN, rien pour un logement sans avis", async () => {
  const { avisCites } = await import("../lib/vitrine.ts");
  for (const l of LOGEMENTS) {
    const cites = avisCites(l.slug);
    for (const [chemin, lang] of [[`sejourner/${l.slug}`, "fr"], [`en/stay/${l.slug}`, "en"]]) {
      const html = pageDe(chemin);
      const section = html.match(/<section[^>]*data-avis-voyageurs[\s\S]*?<\/section>/)?.[0];
      if (cites.length === 0) {
        assert.equal(section, undefined, `${chemin} : section avis sans avis`);
        continue;
      }
      assert.ok(section, `${chemin} : section avis absente`);
      const texte = texteVisible(section);
      for (const a of cites) {
        assert.ok(texte.includes(a.prenom) && texte.includes(a.mois[lang]), `${chemin} : ${a.prenom} manquant`);
        assert.ok(texte.includes(a.texte[lang].slice(0, 30)), `${chemin} : texte de ${a.prenom} manquant`);
      }
    }
  }
});

test("accueil : la section « Nos annonces » montre les 4 logements, chacun avec son lien Airbnb", () => {
  const html = page();
  const section = html.match(/<section[^>]*id="annonces"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section, "section annonces absente");
  for (const l of LOGEMENTS) {
    assert.ok(section.includes(`href="${l.airbnbUrl}"`), `${l.slug} : lien Airbnb absent de l'accueil`);
  }
  assert.equal((section.match(/airbnb\.fr\/rooms\//g) || []).length, LOGEMENTS.length, "nombre de cartes");
});

test("accueil : « En France et au Maroc » lie chaque logement géré à sa page, et la fiche JSON-LD les liste", () => {
  const html = page();
  const section = html.match(/<section[^>]*id="destinations"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section, "section destinations absente");
  for (const l of LOGEMENTS) assert.ok(section.includes(`href="/sejourner/${l.slug}"`), `${l.slug} : pas de lien vers sa page`);
  for (const zone of ["Paris et Île-de-France", "Marrakech", "Tanger", "Corse"]) assert.ok(section.includes(zone), zone);
  const blocs = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => [JSON.parse(m[1])].flat());
  const liste = blocs.find((b) => b["@type"] === "ItemList");
  assert.ok(liste, "ItemList des logements gérés absente de l'accueil");
  const urls = liste.itemListElement.map((e) => e.url);
  for (const l of LOGEMENTS) assert.ok(urls.includes(`https://nomadair.co/sejourner/${l.slug}`), `${l.slug} absent de l'ItemList`);
});

// ---- Audit SEO et IA du 31/12/2026 ----
import { GUIDES } from "../lib/guides.ts";

test("langue : les pages anglaises se déclarent en anglais dès la balise html, les françaises en français", () => {
  for (const c of ["en/stay", ...LOGEMENTS.map((l) => `en/stay/${l.slug}`), ...GUIDES.map((g) => `en/stay/guide/${g.slug}`)])
    assert.match(pageDe(c), /<html lang="en"/, c);
  for (const c of ["index", "sejourner", "tarifs", ...GUIDES.map((g) => `sejourner/guide/${g.slug}`)])
    assert.match(pageDe(c), /<html lang="fr"/, c);
});

test("guides : publiés dans les deux langues, avec canonical, hreflang, réponse en tête et logement relié", () => {
  for (const g of GUIDES) for (const [lang, base] of [["fr", "sejourner"], ["en", "en/stay"]]) {
    const chemin = `${base}/guide/${g.slug}`;
    const html = pageDe(chemin);
    const h = html.replace(/hrefLang=/g, "hreflang=");
    assert.ok(html.includes(`<link rel="canonical" href="https://nomadair.co/${chemin}"`), `${chemin} : canonical`);
    assert.ok(h.includes(`hreflang="fr" href="https://nomadair.co/sejourner/guide/${g.slug}"`), `${chemin} : hreflang fr`);
    assert.ok(h.includes(`hreflang="en" href="https://nomadair.co/en/stay/guide/${g.slug}"`), `${chemin} : hreflang en`);
    assert.equal(html.split("<h1").length - 1, 1, `${chemin} : h1`);
    assert.ok(texteVisible(html).includes(g.reponse[lang]), `${chemin} : réponse courte absente`);
    for (const s of g.logements) assert.ok(html.includes(`href="/${base}/${s}"`), `${chemin} → ${s}`);
  }
});

test("maillage : l'accueil voyageurs et les pages logement mènent aux guides, les pages conciergerie au logement", () => {
  for (const g of GUIDES) {
    assert.ok(pageDe("sejourner").includes(`href="/sejourner/guide/${g.slug}"`), `hub → ${g.slug}`);
    assert.ok(pageDe("en/stay").includes(`href="/en/stay/guide/${g.slug}"`), `hub EN → ${g.slug}`);
    for (const s of g.logements) assert.ok(pageDe(`sejourner/${s}`).includes(`href="/sejourner/guide/${g.slug}"`), `${s} → ${g.slug}`);
  }
  assert.ok(pageDe("conciergerie-airbnb/le-blanc-mesnil").includes('Voir la page du logement'), "Blanc-Mesnil : lien voyageur");
  assert.ok(pageDe("conciergerie-airbnb/saint-ouen").includes('Voir la page du logement'), "Saint-Ouen : lien voyageur");
});

test("plan du site : guides présents, et des dates de mise à jour vraies plutôt que la date du build", () => {
  const xml = readFileSync(join(OUT, "sitemap.xml"), "utf8");
  const date = (chemin) => xml.split("<url>").find((b) => b.includes(`<loc>https://nomadair.co${chemin}</loc>`))?.match(/<lastmod>([^<]*)/)?.[1];
  for (const g of GUIDES) assert.equal(date(`/sejourner/guide/${g.slug}`), g.majLe);
  assert.equal(date("/blog/prix-conciergerie-airbnb"), "2026-11-02");
  assert.equal(date("/mentions-legales"), "2026-10-29");
});

test("l'entreprise se présente sans ambiguïté : gestion pour les propriétaires et logements pour les voyageurs", () => {
  const html = page();
  assert.ok(html.includes('"sameAs":["https://www.instagram.com/nomadair.co/"]'), "sameAs absent");
  assert.ok(html.includes('"@type":"WebSite"'), "WebSite absent");
  const llms = readFileSync(join(OUT, "llms.txt"), "utf8");
  for (const g of GUIDES) assert.ok(llms.includes(`https://nomadair.co/sejourner/guide/${g.slug}`), `llms.txt : ${g.slug}`);
});

test("IndexNow : la clé publiée est celle du script", async () => {
  const { CLE } = await import("../scripts/indexnow.mjs");
  assert.equal(readFileSync(join(OUT, `${CLE}.txt`), "utf8").trim(), CLE);
});
