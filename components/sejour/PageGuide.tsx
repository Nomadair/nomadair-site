import Link from "next/link";
import Navbar from "../Navbar";
import Footer from "../Footer";
import WhatsAppButton from "../WhatsAppButton";
import { logement } from "@/lib/logements";
import { GUIDES, guideChemin, type Guide } from "@/lib/guides";
import { jsonLdGuide } from "@/lib/schema-guide";
import { prixDepuis, prixAJour } from "@/lib/vitrine";
import { TEXTES, hubChemin, logementChemin, jsonLdSur, dateLisible, type Lang } from "./textes";

const titreSection = "font-medium text-[1.75rem] md:text-4xl tracking-[-0.03em] leading-[1.05] text-nomad-black";

// Guide voyageur : la réponse d'abord, puis le tableau, les logements avec leur prix, le détail et les questions.
export default function PageGuide({ g, lang }: { g: Guide; lang: Lang }) {
  const t = TEXTES[lang];
  const maintenant = new Date();
  const autres = GUIDES.filter((x) => x.slug !== g.slug);

  return (
    <div className="min-h-svh bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSur(jsonLdGuide(g, lang)) }} />
      <Navbar lienAudit="/#simulateur" lang={lang} autreLangue={guideChemin(g.slug, lang === "fr" ? "en" : "fr")} />
      <main lang={lang}>
        <section className="bg-nomad-black text-white pt-[140px] pb-16 md:pb-24">
          <div className="container mx-auto px-6">
            <nav aria-label={t.filAriane} className="text-sm text-white/60">
              {lang === "fr" && (
                <>
                  <Link href="/" className="hover:text-white transition-colors">{TEXTES.fr.accueil}</Link>
                  <span aria-hidden="true"> / </span>
                </>
              )}
              <Link href={hubChemin(lang)} className="hover:text-white transition-colors">{t.sejourner}</Link>
              <span aria-hidden="true"> / </span>
              <span>{g.nom[lang]}</span>
            </nav>
            <h1 className="mt-8 text-white font-medium text-[2.25rem] md:text-6xl tracking-[-0.04em] leading-[1] max-w-4xl text-balance">
              {g.h1[lang]}
            </h1>
            <p className="mt-8 text-lg md:text-xl text-white/80 max-w-3xl leading-relaxed">{g.reponse[lang]}</p>
          </div>
        </section>

        <section className="py-14 md:py-20">
          <ul className={`container mx-auto px-6 grid gap-x-8 gap-y-12 ${g.logements.length > 1 ? "md:grid-cols-2" : "max-w-3xl"}`}>
            {g.logements.map((slug, i) => {
              const l = logement(slug)!;
              const prix = prixDepuis(slug);
              return (
                <li key={slug}>
                  <Link href={logementChemin(slug, lang)} className="group block">
                    <img
                      src={l.photos[0].src}
                      alt={l.photos[0].alt[lang]}
                      loading={i === 0 ? undefined : "lazy"}
                      fetchPriority={i === 0 ? "high" : undefined}
                      className="w-full aspect-[3/2] object-cover rounded-2xl"
                    />
                    <h2 className="mt-5 text-2xl md:text-3xl font-medium tracking-[-0.02em] leading-tight text-nomad-black group-hover:underline underline-offset-4">
                      {l.titre[lang]}
                    </h2>
                    <p className="mt-3 text-nomad-black/75">{t.capacite(l.capacite)}</p>
                    {prix && prixAJour(prix.releveLe, maintenant) && <p className="mt-1 text-nomad-black">{t.prix(prix)}</p>}
                    <span className="mt-4 inline-block text-nomad-black underline underline-offset-4">{t.hub.voir}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {g.tableau && (
          <section className="py-14 md:py-20 bg-[#F5F5F3]">
            <div className="container mx-auto px-6">
              <h2 className={titreSection}>{g.tableau.titre[lang]}</h2>
              <div className="mt-8 -mx-6 px-6 overflow-x-auto" tabIndex={0} role="region" aria-label={g.tableau.titre[lang]}>
                <table className="w-full min-w-[560px] text-left text-nomad-black/80">
                  <thead>
                    <tr>
                      {g.tableau.entetes.map((e) => (
                        <th key={e.fr} scope="col" className="py-4 pr-6 font-medium text-nomad-black align-bottom">{e[lang]}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.tableau.lignes.map((ligne) => (
                      <tr key={ligne[0].fr} className="border-t border-nomad-black/10">
                        <th scope="row" className="py-4 pr-6 font-medium text-nomad-black align-top">{ligne[0][lang]}</th>
                        {ligne.slice(1).map((c, i) => (
                          <td key={i} className="py-4 pr-6 align-top">{c[lang]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        <article className="py-14 md:py-20">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl space-y-14">
              {g.sections.map((s) => (
                <section key={s.titre.fr}>
                  <h2 className={titreSection}>{s.titre[lang]}</h2>
                  {s.textes.map((p) => (
                    <p key={p.fr} className="mt-5 text-lg text-nomad-black/75 leading-relaxed">{p[lang]}</p>
                  ))}
                </section>
              ))}
              <section>
                <h2 className={titreSection}>{t.faq}</h2>
                <dl className="mt-8 divide-y divide-nomad-black/10 border-y border-nomad-black/10">
                  {g.faq.map((f) => (
                    <div key={f.q.fr} className="py-6">
                      <dt className="text-lg font-medium text-nomad-black">{f.q[lang]}</dt>
                      <dd className="mt-3 text-nomad-black/75 leading-relaxed">{f.r[lang]}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <div className="text-sm text-nomad-black/60 leading-relaxed">
                <p>{t.guideMaj(dateLisible(g.majLe, lang))}</p>
                {g.sources.length > 0 && (
                  <p className="mt-2">
                    {t.sources}{" "}
                    {g.sources.map((s, i) => (
                      <span key={s.url}>
                        {i > 0 && ", "}
                        <a href={s.url} target="_blank" rel="noopener" className="underline underline-offset-4">{s.nom}</a>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </div>
          </div>
        </article>

        <section className="pb-20 md:pb-28">
          <div className="container mx-auto px-6">
            <h2 className="text-sm text-nomad-black/60">{t.guides}</h2>
            <ListeGuides guides={autres} lang={lang} />
          </div>
        </section>
      </main>
      <Footer lienAudit="/#simulateur" lang={lang} />
      <WhatsAppButton lang={lang} />
    </div>
  );
}

/** Liens vers des guides, en pastilles (accueil voyageurs, pages logement, bas de guide). */
export function ListeGuides({ guides, lang }: { guides: Guide[]; lang: Lang }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-3">
      {guides.map((g) => (
        <li key={g.slug}>
          <Link
            href={guideChemin(g.slug, lang)}
            className="inline-block px-5 py-2.5 rounded-full border border-nomad-black/15 text-nomad-black hover:border-nomad-black transition-colors"
          >
            {g.nom[lang]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
