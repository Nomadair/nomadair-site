import Link from "next/link";
import Navbar from "../Navbar";
import Footer from "../Footer";
import WhatsAppButton from "../WhatsAppButton";
import { LOGEMENTS, type Logement } from "@/lib/logements";
import { prixDepuis, prixAJour, noteAffichable, nombreAvis, avisCites } from "@/lib/vitrine";
import { jsonLdLogement } from "@/lib/schema-logement";
import { guidesDuLogement } from "@/lib/guides";
import { ListeGuides } from "./PageGuide";
import { TEXTES, hubChemin, logementChemin, nomCourt, jsonLdSur, type Lang } from "./textes";

const titreSection = "font-medium text-[2rem] md:text-5xl tracking-[-0.035em] leading-[1] text-nomad-black";
// Sur téléphone, les adresses défilent de côté (la carte suivante dépasse) ; en grille à partir de md.
const listeCartes =
  "mt-8 -mx-6 px-6 scroll-px-6 flex gap-3 overflow-x-auto snap-x snap-proximity pb-2 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4 md:overflow-visible";
const carte = "shrink-0 w-[82%] snap-start md:w-auto rounded-2xl bg-white p-6 flex flex-col";

// Page publique d'un logement : envie d'abord (photos, angle), puis le prix et le bouton Airbnb,
// puis ce que le voyageur cherche (capacité, équipements, quartier, adresses, FAQ).
export default function PageLogement({ l, lang }: { l: Logement; lang: Lang }) {
  const t = TEXTES[lang];
  const maintenant = new Date();
  const prix = prixDepuis(l.slug);
  // Prix périmé : ni phrase de prix ni offre dans les données Google (Ruling 22).
  const prixVisible = prix && prixAJour(prix.releveLe, maintenant) ? prix : undefined;
  const note = noteAffichable(l.slug);
  // Sous 4,8 : le nombre d'avis seul, jamais la note.
  const nbAvis = note ? undefined : nombreAvis(l.slug);
  const avis = avisCites(l.slug);
  const autreLangue = logementChemin(l.slug, lang === "fr" ? "en" : "fr");
  const autres = LOGEMENTS.filter((x) => x.slug !== l.slug);

  return (
    <div className="min-h-svh bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSur(jsonLdLogement(l, lang, maintenant)) }} />
      <Navbar lienAudit="/#simulateur" lang={lang} autreLangue={autreLangue} />
      <main lang={lang}>
        <section className="bg-nomad-black text-white pt-[140px] pb-16 md:pb-24">
          <div className="container mx-auto px-6">
            <nav aria-label={t.filAriane} className="text-sm text-white/60">
              {/* EN : le fil part de Stay, l'accueil du site est la page propriétaires en français. */}
              {lang === "fr" && (
                <>
                  <Link href="/" className="hover:text-white transition-colors">{TEXTES.fr.accueil}</Link>
                  <span aria-hidden="true"> / </span>
                </>
              )}
              <Link href={hubChemin(lang)} className="hover:text-white transition-colors">{t.sejourner}</Link>
              <span aria-hidden="true"> / </span>
              <span>{nomCourt(l, lang)}</span>
            </nav>
            <p className="mt-8 text-sm uppercase tracking-[0.12em] text-nomad-blue">
              {l.ville[lang]} · {l.quartier[lang]}
            </p>
            <h1 className="mt-4 text-white font-medium text-[2.5rem] md:text-7xl tracking-[-0.04em] leading-[0.95] max-w-4xl">
              {l.h1[lang]}
            </h1>
            <p className="mt-8 text-lg md:text-xl text-white/75 max-w-2xl leading-relaxed">{l.angle[lang]}</p>
          </div>
        </section>

        <section aria-label={t.photos} className="pt-6 md:pt-10">
          <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3">
            {l.photos.map((p, i) => (
              <img
                key={p.src}
                src={p.src}
                alt={p.alt[lang]}
                loading={i === 0 ? undefined : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                className={
                  i === 0
                    ? "col-span-2 md:row-span-2 w-full h-full aspect-[4/3] md:aspect-auto object-cover rounded-2xl"
                    : `w-full aspect-[4/3] md:aspect-[3/2] object-cover rounded-2xl ${i === l.photos.length - 1 ? "col-span-2 md:col-span-1" : ""}`
                }
              />
            ))}
          </div>
        </section>

        <section className="py-14 md:py-20">
          <div className="container mx-auto px-6 grid lg:grid-cols-[1fr_1.3fr] gap-10 lg:gap-16 items-start">
            <div className="rounded-2xl bg-[#F5F5F3] p-6 md:p-8">
              {prixVisible && (
                <>
                  <p className="text-2xl md:text-3xl font-medium tracking-[-0.02em] text-nomad-black leading-tight text-balance">
                    {t.prix(prixVisible)}
                  </p>
                  <p className="mt-2 text-sm text-nomad-black/60">{t.releve(prixVisible.releveLe)}</p>
                </>
              )}
              {note && <p className={`${prixVisible ? "mt-4" : ""} text-nomad-black`}>{t.note(note)}</p>}
              {nbAvis && <p className={`${prixVisible ? "mt-4" : ""} text-nomad-black`}>{t.nombreAvis(nbAvis)}</p>}
              <a
                href={l.airbnbUrl}
                target="_blank"
                rel="noopener"
                className={`${prixVisible || note || nbAvis ? "mt-6" : ""} inline-block w-full text-center px-4 py-4 bg-nomad-blue text-nomad-black font-medium rounded-full hover:bg-nomad-black hover:text-white transition-colors`}
              >
                {t.bouton}
              </a>
            </div>
            <div>
              <p className="text-lg text-nomad-black">{t.capacite(l.capacite)}</p>
              <h2 className="mt-10 text-sm text-nomad-black/60">{t.equipements}</h2>
              <ul className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-3 text-nomad-black/80">
                {l.equipements.map((e) => (
                  <li
                    key={e.fr}
                    className="pl-5 relative before:absolute before:left-0 before:top-[0.6em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-nomad-blue"
                  >
                    {e[lang]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-28 bg-[#F5F5F3]">
          <div className="container mx-auto px-6">
            <h2 className={titreSection}>{t.quartier}</h2>
            <p className="mt-8 text-lg md:text-xl text-nomad-black/75 max-w-3xl leading-relaxed">{l.intro[lang]}</p>

            <h3 className="mt-16 text-2xl md:text-3xl font-medium tracking-[-0.02em] text-nomad-black">{t.restos}</h3>
            <ul aria-label={t.restos} className={listeCartes}>
              {l.restos.map((r) => (
                <li key={r.nom} className={carte}>
                  <p className="text-sm text-nomad-black/60">{r.type[lang]}</p>
                  <p className="mt-1 text-lg font-medium text-nomad-black">{r.nom}</p>
                  <p className="mt-3 text-nomad-black/75 leading-relaxed">{r.texte[lang]}</p>
                  <a
                    href={r.carte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto pt-4 text-sm text-nomad-black underline underline-offset-4"
                  >
                    {t.carte}
                  </a>
                </li>
              ))}
            </ul>

            <h3 className="mt-16 text-2xl md:text-3xl font-medium tracking-[-0.02em] text-nomad-black">{t.balades}</h3>
            <ul aria-label={t.balades} className={listeCartes}>
              {l.balades.map((b) => (
                <li key={b.nom.fr} className={carte}>
                  <p className="text-sm text-nomad-black/60">{b.temps[lang]}</p>
                  <p className="mt-1 text-lg font-medium text-nomad-black">{b.nom[lang]}</p>
                  <p className="mt-3 text-nomad-black/75 leading-relaxed">{b.texte[lang]}</p>
                  <a
                    href={b.carte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto pt-4 text-sm text-nomad-black underline underline-offset-4"
                  >
                    {t.carte}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {avis.length > 0 && (
          <section data-avis-voyageurs className="py-20 md:py-28">
            <div className="container mx-auto px-6">
              <h2 className={titreSection}>{t.avis}</h2>
              <ul className="mt-10 grid md:grid-cols-3 gap-4">
                {avis.map((a) => (
                  <li key={`${a.prenom}-${a.mois.fr}`} className="rounded-2xl bg-[#F5F5F3] p-6">
                    <p className="text-nomad-black/80 leading-relaxed">{lang === "fr" ? `« ${a.texte.fr} »` : `“${a.texte.en}”`}</p>
                    <p className="mt-4 text-sm text-nomad-black/60">
                      {a.prenom} · {a.mois[lang]}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="py-20 md:py-28">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className={titreSection}>{t.faq}</h2>
            <div className="mt-10 divide-y divide-nomad-black/10 border-y border-nomad-black/10">
              {l.faq.map((f) => (
                <details key={f.q.fr} className="group py-6">
                  <summary className="cursor-pointer list-none text-lg font-medium text-nomad-black flex justify-between gap-6">
                    {f.q[lang]}
                    <span aria-hidden="true" className="text-nomad-black/40 group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-4 text-nomad-black/75 leading-relaxed">{f.r[lang]}</p>
                </details>
              ))}
            </div>
            <a
              href={l.airbnbUrl}
              target="_blank"
              rel="noopener"
              className="mt-10 inline-block px-6 py-3.5 bg-nomad-blue text-nomad-black font-medium rounded-full hover:bg-nomad-black hover:text-white transition-colors"
            >
              {t.bouton}
            </a>
          </div>
        </section>

        <section className="pb-20 md:pb-28">
          <div className="container mx-auto px-6">
            <h2 className="text-sm text-nomad-black/60">{t.guides}</h2>
            <ListeGuides guides={guidesDuLogement(l.slug)} lang={lang} />
            <h2 className="mt-12 text-sm text-nomad-black/60">{t.autres}</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {autres.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={logementChemin(a.slug, lang)}
                    className="inline-block px-5 py-2.5 rounded-full border border-nomad-black/15 text-nomad-black hover:border-nomad-black transition-colors"
                  >
                    {nomCourt(a, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer lienAudit="/#simulateur" lang={lang} />
      <WhatsAppButton lang={lang} />
    </div>
  );
}
