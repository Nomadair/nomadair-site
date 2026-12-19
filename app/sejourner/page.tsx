import type { Metadata } from "next";
import AccueilSejour from "@/components/sejour/AccueilSejour";
import { TEXTES } from "@/components/sejour/textes";
import { logement } from "@/lib/logements";

const { titre, description } = TEXTES.fr.hub;
const PHOTO = logement("la-casita-saint-ouen")!.photos[0];
const IMAGE = PHOTO.src;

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
    images: [{ url: IMAGE, alt: PHOTO.alt.fr }],
  },
  twitter: { card: "summary_large_image", title: titre, description, images: [IMAGE] },
};

export default function Page() {
  return <AccueilSejour lang="fr" />;
}
