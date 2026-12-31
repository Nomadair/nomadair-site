import Link from "next/link";
import Navbar from "../Navbar";
import Footer from "../Footer";
import WhatsAppButton from "../WhatsAppButton";
import { LOGEMENTS } from "@/lib/logements";
import { prixDepuis, prixAJour, noteAffichable, nombreAvis } from "@/lib/vitrine";
import { jsonLdSejourner } from "@/lib/schema-logement";
import { GUIDES } from "@/lib/guides";
import { ListeGuides } from "./PageGuide";
import { TEXTES, hubChemin, logementChemin, jsonLdSur, type Lang } from "./textes";

// Accueil voyageurs : les 4 logements en cartes, chacune mène à sa page.
export default function AccueilSejour({ lang }: { lang: Lang }) {
  const t = TEXTES[lang];
  const maintenant = new Date();
  const autreLangue = hubChemin(lang === "fr" ? "en" : "fr");

  return (
    <div className="min-h-svh bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSur(jsonLdSejourner(lang)) }} />
      <Navbar lienAudit="/#simulateur" lang={lang} autreLangue={autreLangue} />
      <main lang={lang}>
        <section className="bg-nomad-black text-white pt-[140px] pb-20 md:pb-28">
          <div className="container mx-auto px-6">
            <nav aria-label={t.filAriane} className="text-sm text-white/60">
              {lang === "fr" && (
                <>
                  <Link href="/" className="hover:text-white transition-colors">{TEXTES.fr.accueil}</Link>
                  <span aria-hidden="true"> / </span>
                </>
              )}
              <span>{t.sejourner}</span>
            </nav>
            <h1 className="mt-6 text-white font-medium text-[2.5rem] md:text-7xl tracking-[-0.04em] leading-[0.95] max-w-4xl">
              {t.hub.h1}
            </h1>
            <p className="mt-8 text-lg md:text-xl text-white/75 max-w-2xl leading-relaxed">{t.hub.intro}</p>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <ul className="container mx-auto px-6 grid md:grid-cols-2 gap-x-8 gap-y-14">
            {LOGEMENTS.map((l, i) => {
              const prix = prixDepuis(l.slug);
              const photo = l.photos[0];
              const note = noteAffichable(l.slug);
              const nbAvis = note ? undefined : nombreAvis(l.slug);
              return (
                <li key={l.slug}>
                  <Link href={logementChemin(l.slug, lang)} className="group block">
                    <img
                      src={photo.src}
                      alt={photo.alt[lang]}
                      loading={i === 0 ? undefined : "lazy"}
                      fetchPriority={i === 0 ? "high" : undefined}
                      className="w-full aspect-[4/3] object-cover rounded-2xl"
                    />
                    <p className="mt-5 text-sm text-nomad-black/60">
                      {l.ville[lang]} · {l.quartier[lang]}
                    </p>
                    <h2 className="mt-2 text-2xl md:text-3xl font-medium tracking-[-0.02em] leading-tight text-nomad-black group-hover:underline underline-offset-4">
                      {l.titre[lang]}
                    </h2>
                    <p className="mt-3 text-nomad-black/75">{t.capacite(l.capacite)}</p>
                    {prix && prixAJour(prix.releveLe, maintenant) && (
                      <p className="mt-1 text-nomad-black">{t.prix(prix)}</p>
                    )}
                    {note && <p className="mt-1 text-nomad-black/75">{t.note(note)}</p>}
                    {nbAvis && <p className="mt-1 text-nomad-black/75">{t.nombreAvis(nbAvis)}</p>}
                    <span className="mt-4 inline-block text-nomad-black underline underline-offset-4">{t.hub.voir}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="pb-16 md:pb-24">
          <div className="container mx-auto px-6">
            <h2 className="font-medium text-[2rem] md:text-5xl tracking-[-0.035em] leading-[1] text-nomad-black">{t.guides}</h2>
            <div className="mt-8">
              <ListeGuides guides={GUIDES} lang={lang} />
            </div>
          </div>
        </section>

        <section className="pb-20 md:pb-28">
          <div className="container mx-auto px-6">
            <div className="rounded-2xl bg-[#F5F5F3] p-8 md:p-12">
              <h2 className="font-medium text-[2rem] md:text-5xl tracking-[-0.035em] leading-[1] text-nomad-black">
                {t.hub.reserverTitre}
              </h2>
              <ol className="mt-8 grid md:grid-cols-3 gap-6 text-lg text-nomad-black/80">
                {t.hub.reserver.map((etape, i) => (
                  <li key={etape}>
                    <span className="block text-nomad-blue font-medium">{i + 1}</span>
                    {etape}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>
      <Footer lienAudit="/#simulateur" lang={lang} />
      <WhatsAppButton lang={lang} />
    </div>
  );
}
