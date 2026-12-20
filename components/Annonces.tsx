// Les annonces Airbnb gérées par NomadAir (mêmes liens que lib/logements.json, vérifié par tests/fumee). Pas de note affichée tant qu'elle est sous 4,8 (règle de Kenny).
const annonces = [
  {
    ville: "Saint-Ouen",
    titre: "La Casita, Paris à 5 min à pied",
    detail: "65 m² · 1 chambre · 4 voyageurs",
    image: "/annonces/saint-ouen.jpg",
    url: "https://www.airbnb.fr/rooms/1699064180176532481",
  },
  {
    ville: "Le Blanc-Mesnil",
    titre: "Verrière atelier, terrasse, parking",
    detail: "2 chambres · 4 voyageurs",
    image: "/annonces/blanc-mesnil.jpg",
    url: "https://www.airbnb.fr/rooms/1665087588292045763",
  },
  {
    ville: "Marrakech, Ménara",
    titre: "Piscine et parking, Menara Garden",
    detail: "2 chambres · 4 voyageurs",
    image: "/sejourner/menara-garden-marrakech/01.jpg",
    url: "https://www.airbnb.fr/rooms/1814758787267880430",
  },
  {
    ville: "Marrakech, Guéliz",
    titre: "Studio au cœur de Guéliz",
    detail: "1 chambre · 3 voyageurs",
    image: "/sejourner/studio-gueliz-marrakech/01.jpg",
    url: "https://www.airbnb.fr/rooms/1763110562056679873",
  },
];

const Annonces = () => {
  return (
    <section id="annonces" className="bg-white py-24 md:py-32">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2 className="font-medium text-[2rem] md:text-6xl tracking-[-0.035em] text-nomad-black max-w-2xl leading-[1]">
            Nos annonces Airbnb.
          </h2>
          <p className="text-lg text-nomad-black/60 max-w-sm">
            Des logements qu'on fait tourner au quotidien. Allez voir les annonces vous-même.
          </p>
        </div>

        <div className="mt-14 grid md:grid-cols-2 gap-6">
          {annonces.map((a) => (
            <a
              key={a.url}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 md:gap-6 rounded-3xl bg-nomad-blue text-nomad-black p-4 md:p-5 hover:bg-nomad-black hover:text-white transition-colors duration-300"
            >
              <div className="h-28 w-28 md:h-36 md:w-36 shrink-0 overflow-hidden rounded-2xl">
                <img
                  src={a.image}
                  alt={`Annonce Airbnb ${a.titre}, ${a.ville}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                  width={720}
                  height={480}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-nomad-black/70 group-hover:text-white/60">{a.ville}</p>
                <h3 className="mt-1 text-xl md:text-2xl font-medium tracking-[-0.02em] leading-tight group-hover:text-white">
                  {a.titre}
                </h3>
                <p className="mt-1.5 text-sm md:text-base text-nomad-black/70 group-hover:text-white/60">{a.detail}</p>
                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-nomad-black text-white px-4 py-2 text-sm font-medium group-hover:bg-white group-hover:text-nomad-black transition-colors duration-300">
                  <img src="/logos/outils/airbnb.svg" alt="" className="h-4 w-4 brightness-0 invert group-hover:invert-0" />
                  Voir sur Airbnb
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Annonces;
