import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { RestaurantPlatformPage } from "@/components/restaurant/RestaurantPlatformPage";
import { restaurantFaqs } from "@/lib/restaurant-platform-content";

const manrope = Manrope({ subsets: ["latin"] });

const URL = "https://thesocialnexus.co.uk/restaurant-platform";
const TITLE = "Restaurant Management Platform | Social Nexus";
const DESCRIPTION =
  "Branded ordering website, mobile app and restaurant POS sharing one menu and one set of reports. Plans from £49 a month. Book a free call.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/restaurant-platform" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    type: "website",
    images: [{ url: "/restaurant-platform/restaurant-service.webp", width: 1672, height: 940 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/restaurant-platform/restaurant-service.webp"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: "Restaurant Management Platform",
      description: DESCRIPTION,
      url: URL,
      provider: { "@type": "Organization", name: "Social Nexus", url: "https://thesocialnexus.co.uk" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://thesocialnexus.co.uk" },
        { "@type": "ListItem", position: 2, name: "Restaurant Management Platform", item: URL },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: restaurantFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export default function Page() {
  return (
    <div className={`${manrope.className} [&_h1]:[font-family:inherit] [&_h2]:[font-family:inherit] [&_h3]:[font-family:inherit]`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <RestaurantPlatformPage />
    </div>
  );
}
