import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageGuide from "@/components/sejour/PageGuide";
import { GUIDES, guide, guideChemin } from "@/lib/guides";
import { logement } from "@/lib/logements";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ guide: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ guide: string }> }): Promise<Metadata> {
  const g = guide((await params).guide);
  if (!g) return {};
  const fr = guideChemin(g.slug, "fr");
  const en = guideChemin(g.slug, "en");
  const photo = logement(g.logements[0])!.photos[0];
  return {
    title: { absolute: g.titre.fr },
    description: g.description.fr,
    alternates: { canonical: fr, languages: { fr, en, "x-default": fr } },
    openGraph: {
      title: g.titre.fr,
      description: g.description.fr,
      url: fr,
      type: "article",
      locale: "fr_FR",
      siteName: "NomadAir",
      images: [{ url: photo.src, alt: photo.alt.fr }],
    },
    twitter: { card: "summary_large_image", title: g.titre.fr, description: g.description.fr, images: [photo.src] },
  };
}

export default async function Page({ params }: { params: Promise<{ guide: string }> }) {
  const g = guide((await params).guide);
  if (!g) notFound();
  return <PageGuide g={g} lang="fr" />;
}
