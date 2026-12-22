import { studio } from "@/config/studio";
import { absoluteUrl, SITE_NAME } from "./seo";

/**
 * schema.org builders. They only ever use confirmed company facts: no ratings, reviews, awards or
 * service areas that the company has not confirmed. The local business type (GeneralContractor, a
 * kind of LocalBusiness) is emitted only once a real address exists, because Google requires one.
 */

export const ORG_ID = absoluteUrl("/#organization");
const WEBSITE_ID = absoluteUrl("/#website");

function confirmedAreas() {
  return studio.serviceAreas
    .filter((a) => a.confirmed)
    .map((a) => ({ "@type": "AdministrativeArea", name: a.name }));
}

/** SSM and CIDB registration numbers, as schema.org identifiers. */
function identifiers() {
  const ids: [string, string | null][] = [
    ["SSM registration number", studio.registrationNo],
    ["CIDB registration number", studio.cidbRegistrationNo],
  ];
  return ids.flatMap(([name, value]) => (value ? [{ "@type": "PropertyValue", propertyID: name, value }] : []));
}

function sameAs() {
  return [
    studio.social.instagram,
    studio.social.facebook,
    studio.social.tiktok,
    studio.social.linkedin,
    studio.googleBusinessProfile,
  ].filter(Boolean) as string[];
}

export function organizationSchema() {
  const areas = confirmedAreas();
  const links = sameAs();
  const base: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": studio.address ? ["Organization", "GeneralContractor"] : "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: absoluteUrl("/brand/rouang-app-icon-512.png"), width: 512, height: 512 },
    image: absoluteUrl("/brand/rouang-app-icon-512.png"),
    slogan: studio.tagline.ms,
    description: studio.positioning,
    knowsAbout: ["Design and build", "Renovation", "Interior design", "Construction", "Project management"],
  };
  const ids = identifiers();
  if (studio.legalName) base.legalName = studio.legalName;
  if (studio.contact.email) base.email = studio.contact.email;
  // International format without spaces or dashes, e.g. +60123477170.
  if (studio.contact.phone) base.telephone = studio.contact.phone.replace(/[^\d+]/g, "");
  if (studio.foundingYear) base.foundingDate = String(studio.foundingYear);
  if (areas.length) base.areaServed = areas;
  if (links.length) base.sameAs = links;
  if (ids.length) base.identifier = ids;
  if (studio.address) {
    base.address = {
      "@type": "PostalAddress",
      streetAddress: studio.address.street.join(", "),
      addressLocality: studio.address.locality,
      addressRegion: studio.address.region,
      postalCode: studio.address.postalCode,
      addressCountry: studio.address.country,
    };
    if (studio.openingHours) base.openingHours = studio.openingHours;
  }
  return base;
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE_NAME,
    inLanguage: "en-MY",
    publisher: { "@id": ORG_ID },
  };
}

export function serviceSchema(s: { title: string; summary: string; slug: string }) {
  const areas = confirmedAreas();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    serviceType: s.title,
    description: s.summary,
    url: absoluteUrl(`/services/${s.slug}`),
    provider: { "@id": ORG_ID },
    ...(areas.length ? { areaServed: areas } : {}),
  };
}

export function articleSchema(a: {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  updatedAt?: string;
  author: string;
  language: "en" | "ms";
}) {
  const url = absoluteUrl(`/insights/${a.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.description,
    datePublished: a.publishedAt,
    dateModified: a.updatedAt ?? a.publishedAt,
    mainEntityOfPage: url,
    url,
    image: absoluteUrl(`/insights/${a.slug}/opengraph-image`),
    inLanguage: a.language === "ms" ? "ms-MY" : "en-MY",
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbSchema(trail: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.href),
    })),
  };
}
