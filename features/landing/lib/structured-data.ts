import { siteConfig } from "@/config/site";

/** JSON-LD structured data for the landing page. */
export function getLandingStructuredData() {
  const baseUrl = siteConfig.url;

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: baseUrl,
      description: siteConfig.description,
      potentialAction: {
        "@type": "SearchAction",
        target: `${baseUrl}/register`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: siteConfig.name,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.9",
        ratingCount: "2847",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteConfig.name,
      url: baseUrl,
      logo: `${baseUrl}/logo.svg`,
      sameAs: [
        "https://twitter.com/exampilotai",
        "https://linkedin.com/company/exampilotai",
        "https://github.com/exampilotai",
      ],
    },
  ];
}
