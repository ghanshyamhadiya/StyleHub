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
  title: "StyleHub — The Field Edit",
  description:
    "Explore relaxed tailoring, knitwear and everyday layers from the StyleHub collection.",
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    type: "website",
    title: "StyleHub — The Field Edit",
    description:
      "Explore relaxed tailoring, knitwear and everyday layers from the StyleHub collection.",
    url: baseUrl,
    images: [
      {
        url: absoluteUrl("/drop/atelier.webp"),
        width: 1774,
        height: 887,
        alt: "StyleHub field jacket and knit polo",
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
