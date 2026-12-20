import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Annonces from "@/components/Annonces";
import Expertise from "@/components/Expertise";
import Douleurs from "@/components/Douleurs";
import Avis from "@/components/Avis";
import Offres from "@/components/Offres";
import Destinations from "@/components/Destinations";
import Process from "@/components/Process";
import Questions from "@/components/Questions";
import Simulateur from "@/components/Simulateur";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import Apparitions from "@/components/Apparitions";
import { donneesAccueil } from "@/lib/donnees-accueil";
import { LOGEMENTS } from "@/lib/logements";

// Les logements gérés par NomadAir, pour Google et les IA : chacun renvoie à sa fiche VacationRental.
const logementsGeres = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Logements gérés par NomadAir",
  itemListElement: LOGEMENTS.map((l, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: l.titre.fr,
    url: `https://nomadair.co/sejourner/${l.slug}`,
  })),
};

export default function Accueil() {
  return (
    <div className="min-h-svh bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesAccueil) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(logementsGeres).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main>
        <Hero />
        <Annonces />
        <Expertise />
        <Douleurs />
        <Avis />
        <Offres />
        <Destinations />
        <Process />
        <Questions />
        <Simulateur />
      </main>
      <Footer />
      <WhatsAppButton />
      <Apparitions />
    </div>
  );
}
