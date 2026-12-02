import type { Metadata } from "next";
import AltstadtPage from "@/components/altstadt/AltstadtPage";
import { altstadtLive } from "@/lib/altstadt";
import { SITE_NAME } from "@/lib/metadata";

const title = `Altstadt-Guide: 12 Tagesrouten als PDF | ${SITE_NAME}`;
const description =
  "Jeden Monat eine Altstadt: 12 fertige Tagesrouten durch Deutschlands Altstädte, mit Google Maps für jede Route und der Geschichte zu jedem Stopp. PDF.";

/**
 * „Altstädte Deutschland · Band 1“, the PDF guide. German only, as the guide
 * is (see src/lib/altstadt.ts). Until the Tentary link is set there, the page
 * asks not to be indexed and is left out of the sitemap.
 */
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/altstadt" },
  ...(altstadtLive ? {} : { robots: { index: false } }),
  openGraph: {
    title,
    description,
    url: "/altstadt",
    siteName: SITE_NAME,
    locale: "de_DE",
    type: "website",
    images: [
      {
        url: "/altstadt/og.jpg",
        width: 1200,
        height: 630,
        alt: "Altstädte Deutschland, Band 1: der Guide von Atilla Barbarossa",
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function Altstadt() {
  return <AltstadtPage />;
}
