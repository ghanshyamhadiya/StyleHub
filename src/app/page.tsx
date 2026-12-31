import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import Drop from "@/components/home/Drop";
import {
  generateOrganizationStructuredData,
  generateWebsiteStructuredData,
} from "@/lib/seo/structured-data";
import { absoluteUrl, getSiteUrl } from "@/lib/seo/site";

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "StyleHub — Premium Streetwear Online India",
  description:
    "Shop the latest streetwear drops at StyleHub. Oversized hoodies, premium jackets, joggers and accessories. Explore the new collection.",
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    type: "website",
    title: "StyleHub — Premium Streetwear Online India",
    description:
      "Shop the latest streetwear drops at StyleHub. Oversized hoodies, premium jackets, joggers and accessories. Explore the new collection.",
    url: baseUrl,
    images: [
      {
        url: absoluteUrl("/drop/hero.webp"),
        width: 1536,
        height: 1024,
        alt: "StyleHub Premium Streetwear India",
      },
    ],
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={generateOrganizationStructuredData(baseUrl)} />
      <JsonLd data={generateWebsiteStructuredData(baseUrl)} />
      <Drop />
    </>
  );
}
