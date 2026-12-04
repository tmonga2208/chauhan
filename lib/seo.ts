import type { Product } from "@/lib/products";
import { displayTitle, stripHTML } from "@/lib/catalogue";

export const SITE = "https://www.chauhansports.com";
export const INSTAGRAM = "https://www.instagram.com/chauhansports/";

/* Who we are, for search engines: shown once, on every page. Only the
   city and PIN go in; the street line in the footer stays out. */
export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SportingGoodsStore",
  "@id": `${SITE}/#store`,
  name: "Chauhan Sports",
  legalName: "Chauhan Sports Pvt Ltd",
  slogan: "By a Shooter. For a Shooter.",
  url: SITE,
  logo: `${SITE}/logo.png`,
  image: `${SITE}/logo.png`,
  telephone: "+91 96614 70953",
  email: "contact@chauhansports.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Patna",
    addressRegion: "Bihar",
    postalCode: "800007",
    addressCountry: "IN",
  },
  areaServed: "IN",
  sameAs: [INSTAGRAM],
};

/* Brand from the product name, only where the name says it. LG/LP 400
   and 500 are Walther's own model lines; "for Walther" parts are not. */
const BRANDS: [RegExp, string][] = [
  // First: TEC-HRO names other brands' kit ("TEC-HRO SCATT clip").
  [/\btec-hro\b/i, "TEC-HRO"],
  [/(?<!for\s+(all\s+)?)\bwalther\b|^(lg|lp)\s?[45]00/i, "Walther"],
  [/\bmec\b/i, "MEC"],
  [/\bscatt\b/i, "SCATT"],
  [/\bsauer\b/i, "Sauer"],
  [/\bahg\b/i, "AHG"],
  [/\bqys\b/i, "QYS"],
  [/\bx-bionic\b/i, "X-BIONIC"],
  [/\bstarik\b/i, "Starik"],
];

export function brandOf(title: string): string | undefined {
  return BRANDS.find(([pattern]) => pattern.test(title.trim()))?.[1];
}

export function productJsonLd(product: Product) {
  const name = displayTitle(product.title);
  const url = `${SITE}/products/${product.id}`;
  const brand = brandOf(product.title);
  const description = stripHTML(product.included).slice(0, 500) || undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    url,
    sku: product.id,
    image: product.img?.length ? product.img : undefined,
    description,
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: Math.round(Number(product.price) || 0),
      // Prices on the site are quoted before GST.
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: Math.round(Number(product.price) || 0),
        priceCurrency: "INR",
        valueAddedTaxIncluded: false,
      },
      seller: { "@id": `${SITE}/#store` },
    },
  };
}

/* JSON for a <script> tag: "<" escaped so CMS text cannot close it. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
