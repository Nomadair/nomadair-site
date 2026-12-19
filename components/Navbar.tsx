"use client";

import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const navLinks = [
  { href: "/sejourner", label: "Séjourner" },
  { href: "/#annonces", label: "Nos annonces" },
  { href: "/#qg", label: "Le QG" },
  { href: "/#avis", label: "Avis" },
  { href: "/#services", label: "L'offre" },
  { href: "/#questions", label: "Questions" },
];

const TEL = "+33756914143";

// lienAudit : « #simulateur » quand la page a son formulaire, « /#simulateur » sinon.
// lang « en » : menu voyageur seul (Stay, Français, appel), sans lien propriétaire.
// autreLangue : adresse de la page jumelle, pour le lien « English » / « Français ».
const Navbar = ({
  lienAudit = "#simulateur",
  lang = "fr",
  autreLangue,
}: {
  lienAudit?: string;
  lang?: "fr" | "en";
  autreLangue?: string;
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (lang === "en") {
    return (
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-nomad-black transition-shadow duration-300 ${
          isScrolled ? "shadow-[0_1px_0_rgba(255,255,255,0.08)]" : "" // taste-skill-ignore : barre fixe
        }`}
      >
        <div className="container mx-auto px-6 h-[72px] flex items-center justify-between gap-4">
          <a href="/en/stay" aria-label="NomadAir, Stay">
            <Logo couleur="blanc" />
          </a>
          <div className="flex items-center gap-4 sm:gap-8">
            <a href="/en/stay" className="text-[15px] text-white/70 hover:text-white transition-colors">
              Stay
            </a>
            {autreLangue && (
              <a
                href={autreLangue}
                hrefLang="fr"
                lang="fr"
                className="text-[15px] text-white/70 hover:text-white transition-colors"
              >
                Français
              </a>
            )}
            <a
              href={`tel:${TEL}`}
              className="px-4 sm:px-5 py-2.5 bg-nomad-blue text-nomad-black text-[15px] font-medium rounded-full hover:bg-white hover:text-nomad-black transition-colors"
            >
              Call<span className="hidden sm:inline"> +33 7 56 91 41 43</span>
            </a>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 bg-nomad-black transition-shadow duration-300 ${
        isScrolled ? "shadow-[0_1px_0_rgba(255,255,255,0.08)]" : "" // taste-skill-ignore : barre fixe
      }`}
    >
      <div className="container mx-auto px-6 h-[72px] flex items-center justify-between">
        <a href="/" aria-label="NomadAir, retour en haut">
          <Logo couleur="blanc" />
        </a>

        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[15px] text-white/70 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
          {autreLangue && (
            <a
              href={autreLangue}
              hrefLang="en"
              lang="en"
              className="text-[15px] text-white/70 hover:text-white transition-colors"
            >
              English
            </a>
          )}
          <a
            href={lienAudit}
            className="px-5 py-2.5 bg-nomad-blue text-nomad-black text-[15px] font-medium rounded-full hover:bg-white hover:text-nomad-black transition-colors"
          >
            Audit gratuit
          </a>
        </div>

        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="lg:hidden p-2 text-white"
          aria-label={isMobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={isMobileOpen}
        >
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {isMobileOpen && (
        <div className="lg:hidden bg-nomad-black">
          <div className="container mx-auto px-6 py-6 flex flex-col gap-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileOpen(false)}
                className="text-white text-lg py-2"
              >
                {link.label}
              </a>
            ))}
            {autreLangue && (
              <a
                href={autreLangue}
                hrefLang="en"
                lang="en"
                onClick={() => setIsMobileOpen(false)}
                className="text-white text-lg py-2"
              >
                English
              </a>
            )}
            <a
              href={lienAudit}
              onClick={() => setIsMobileOpen(false)}
              className="mt-3 px-6 py-3.5 bg-nomad-blue text-nomad-black text-center font-medium rounded-full"
            >
              Audit gratuit
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
