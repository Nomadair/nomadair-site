import type { Metadata } from "next";
import AccueilSejour from "@/components/sejour/AccueilSejour";
import { TEXTES } from "@/components/sejour/textes";

const { titre, description } = TEXTES.fr.hub;

export const metadata: Metadata = {
  title: { absolute: titre },
  description,
  alternates: { canonical: "/sejourner", languages: { fr: "/sejourner", en: "/en/stay", "x-default": "/sejourner" } },
  openGraph: {
    title: titre,
    description,
    url: "/sejourner",
    type: "website",
    locale: "fr_FR",
    siteName: "NomadAir",
    images: ["/sejourner/la-casita-saint-ouen/01.jpg"],
  },
};

export default function Page() {
  return <AccueilSejour lang="fr" />;
}
