import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageLogement from "@/components/sejour/PageLogement";
import { LOGEMENTS, logement } from "@/lib/logements";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOGEMENTS.map((l) => ({ logement: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ logement: string }> }): Promise<Metadata> {
  const l = logement((await params).logement);
  if (!l) return {};
  const fr = `/sejourner/${l.slug}`;
  const photo = l.photos[0];
  return {
    title: { absolute: l.titre.fr },
    description: l.description.fr,
    alternates: { canonical: fr, languages: { fr, en: `/en/stay/${l.slug}`, "x-default": fr } },
    openGraph: {
      title: l.titre.fr,
      description: l.description.fr,
      url: fr,
      type: "website",
      locale: "fr_FR",
      siteName: "NomadAir",
      images: [{ url: photo.src, alt: photo.alt.fr }],
    },
    twitter: { card: "summary_large_image", title: l.titre.fr, description: l.description.fr, images: [photo.src] },
  };
}

export default async function Page({ params }: { params: Promise<{ logement: string }> }) {
  const l = logement((await params).logement);
  if (!l) notFound();
  return <PageLogement l={l} lang="fr" />;
}
