"use client";

import { useEffect, useState } from "react";
import { LOGEMENTS, type Logement } from "@/lib/logements";
import { prixDepuis, prixAJour } from "@/lib/vitrine";

// Les zones où NomadAir gère des biens, avec les biens réels de chaque zone (pages /sejourner).
// Tout est rendu dans le HTML (lisible par Google et les IA) ; le sélecteur ne fait que masquer
// les autres zones une fois le script chargé. Photos de Tanger et de Corse : Wikimedia Commons,
// crédits dans le pied de page.
type Zone = {
  id: string;
  nom: string;
  etat: string;
  ouvert: boolean;
  couverture: string;
  equipe: string;
  biens: Logement[];
  image?: { src: string; alt: string };
  texte?: string;
  action?: { libelle: string; href: string };
};

const ZONES: Zone[] = [
  {
    id: "ile-de-france",
    nom: "Paris et Île-de-France",
    etat: "",
    ouvert: true,
    couverture: "Paris, Hauts-de-Seine, Seine-Saint-Denis, Val-d'Oise",
    equipe: "Ménage contrôlé à chaque départ, voyageurs suivis 7 j/7",
    biens: LOGEMENTS.filter((l) => l.pays === "FR"),
  },
  {
    id: "marrakech",
    nom: "Marrakech",
    etat: "",
    ouvert: true,
    couverture: "Guéliz et Ménara",
    equipe: "Équipe sur place pour l'accueil, le ménage et l'entretien",
    biens: LOGEMENTS.filter((l) => l.ville.fr === "Marrakech"),
  },
  {
    id: "tanger",
    nom: "Tanger",
    etat: "1 bien géré",
    ouvert: true,
    couverture: "Appartements en ville",
    equipe: "Géré avec notre associé sur place",
    biens: [],
    image: { src: "/destinations/tanger.jpg", alt: "Une ruelle blanche de la Kasbah de Tanger" },
    texte: "Un appartement en ville, géré avec notre associé sur place. Vous avez un bien à Tanger ? Mêmes standards, même suivi qu'à Paris et à Marrakech.",
    action: { libelle: "Audit gratuit de mon bien", href: "#simulateur" },
  },
  {
    id: "corse",
    nom: "Corse",
    etat: "Ouverture 2027",
    ouvert: false,
    couverture: "Villas et appartements de bord de mer",
    equipe: "",
    biens: [],
    image: { src: "/destinations/corse.jpg", alt: "La ville haute de Bonifacio sur ses falaises, en Corse" },
    texte: "Vous avez une villa ou un appartement en Corse ? Parlez-nous de votre bien dès maintenant, l'audit est gratuit.",
    action: { libelle: "Parler de mon bien", href: "#simulateur" },
  },
];

// Tanger compte 1 bien sans page publique.
const TOTAL_BIENS = ZONES.reduce((n, z) => n + (z.biens.length || (z.id === "tanger" ? 1 : 0)), 0);

const etatDe = (z: Zone) => z.etat || `${z.biens.length} biens gérés`;

function prixLisible(slug: string): string | undefined {
  const p = prixDepuis(slug);
  if (!p || !prixAJour(p.releveLe, new Date())) return undefined;
  return p.devise === "EUR" ? `${p.montant} €` : `${p.montant} DH`;
}

function CarteBien({ l }: { l: Logement }) {
  const prix = prixLisible(l.slug);
  const c = l.capacite;
  return (
    <a
      href={`/sejourner/${l.slug}`}
      className="group block rounded-2xl bg-white/[0.06] p-3 hover:bg-white/[0.11] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nomad-blue"
    >
      <div className="aspect-[4/3] overflow-hidden rounded-xl">
        <img
          src={l.photos[0]?.src ?? `/sejourner/${l.slug}/01.jpg`}
          alt={l.photos[0]?.alt.fr ?? l.titre.fr}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="px-1 pt-4 pb-1">
        <p className="text-sm text-white/60">{l.quartier.fr}</p>
        <h4 className="mt-1 text-lg md:text-xl font-medium leading-snug tracking-[-0.02em] !text-white">{l.titre.fr}</h4>
        <p className="mt-2 text-sm text-white/60">
          {c.voyageurs} voyageurs · {c.chambres} {c.chambres > 1 ? "chambres" : "chambre"} · {c.sdb}{" "}
          {c.sdb > 1 ? "salles de bain" : "salle de bain"}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          {prix ? (
            <p className="text-nomad-blue font-medium">À partir de {prix} la nuit</p>
          ) : (
            <span />
          )}
          <span className="shrink-0 inline-flex items-center gap-1.5 text-sm font-medium text-white group-hover:text-nomad-blue transition-colors">
            Voir le logement
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </a>
  );
}

const Destinations = () => {
  const [actif, setActif] = useState(ZONES[0].id);
  const [pret, setPret] = useState(false);
  useEffect(() => setPret(true), []);

  return (
    <section id="destinations" className="bg-nomad-black text-white py-24 md:py-36">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2 className="font-medium text-[2rem] md:text-6xl tracking-[-0.035em] leading-[1] !text-white max-w-3xl">
            En France et au Maroc.
          </h2>
          <p className="text-lg text-white/70 max-w-md">
            Une seule équipe, les mêmes standards, partout où votre bien se trouve. Voici les biens que nous gérons aujourd'hui.
          </p>
        </div>

        <div data-ui className="mt-14 grid lg:grid-cols-[300px_1fr] gap-4 lg:gap-6">
          <div
            role="tablist"
            aria-label="Zones gérées par NomadAir"
            className="flex lg:flex-col gap-2 overflow-x-auto snap-x snap-proximity -mx-6 px-6 lg:mx-0 lg:px-0 pb-1 lg:pb-0"
          >
            {ZONES.map((z) => {
              const choisi = actif === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  role="tab"
                  id={`onglet-${z.id}`}
                  aria-selected={choisi}
                  aria-controls={`zone-${z.id}`}
                  onClick={() => setActif(z.id)}
                  className={`snap-start shrink-0 text-left rounded-2xl px-5 py-4 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nomad-blue ${
                    choisi ? "bg-nomad-blue text-nomad-black" : "bg-white/[0.06] text-white hover:bg-white/[0.11]"
                  }`}
                >
                  <span className="block text-base md:text-lg font-medium tracking-[-0.01em] whitespace-nowrap">{z.nom}</span>
                  <span className={`mt-1 flex items-center gap-2 text-sm whitespace-nowrap ${choisi ? "text-nomad-black/70" : "text-white/60"}`}>
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${choisi ? "bg-nomad-black" : z.ouvert ? "bg-[#3DDC84]" : "bg-nomad-blue"}`}
                    />
                    {etatDe(z)}
                  </span>
                </button>
              );
            })}
            <div className="hidden lg:block mt-auto rounded-2xl bg-white/[0.04] px-5 py-5">
              <p className="text-5xl font-medium tracking-[-0.04em] text-white">{TOTAL_BIENS}</p>
              <p className="mt-1 text-white/70">biens gérés aujourd'hui, à Paris, Marrakech et Tanger</p>
            </div>
          </div>

          <div className="rounded-3xl bg-white/[0.04] p-4 md:p-6">
            {ZONES.map((z) => (
              <article
                key={z.id}
                id={`zone-${z.id}`}
                role="tabpanel"
                aria-labelledby={`onglet-${z.id}`}
                hidden={pret && actif !== z.id}
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 px-1">
                  <div>
                    <h3 className="text-2xl md:text-3xl font-medium tracking-[-0.03em] !text-white">{z.nom}</h3>
                    <p className="mt-1 text-white/70">{z.couverture}</p>
                  </div>
                  {z.equipe && <p className="text-sm text-white/60 md:text-right md:max-w-sm">{z.equipe}</p>}
                </div>

                {z.biens.length > 0 ? (
                  <ul className="mt-6 grid sm:grid-cols-2 gap-4">
                    {z.biens.map((l) => (
                      <li key={l.slug}>
                        <CarteBien l={l} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-6 grid md:grid-cols-2 gap-4 md:gap-6 items-stretch">
                    {z.image && (
                      <div className="aspect-[4/3] overflow-hidden rounded-xl">
                        <img src={z.image.src} alt={z.image.alt} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                      </div>
                    )}
                    <div className="flex flex-col justify-between gap-6 rounded-2xl bg-white/[0.06] p-5 md:p-6">
                      <div>
                        <p className={`text-sm font-medium ${z.ouvert ? "text-[#3DDC84]" : "text-nomad-blue"}`}>{etatDe(z)}</p>
                        <p className="mt-3 text-lg leading-relaxed text-white/85">{z.texte}</p>
                      </div>
                      {z.action && (
                        <a
                          href={z.action.href}
                          className="self-start inline-flex items-center justify-center px-6 py-3.5 bg-nomad-blue text-nomad-black font-medium rounded-full hover:bg-white transition-colors"
                        >
                          {z.action.libelle}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Destinations;
