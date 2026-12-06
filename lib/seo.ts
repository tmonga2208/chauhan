import type { Product } from "@/lib/products";
import { brandOf, displayTitle, stripHTML } from "@/lib/catalogue";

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

/* --- Search copy for India ------------------------------------------------
   What people in India type: "<product> price in India", "air rifle shop
   Patna", "TEC-HRO India". Titles and descriptions say it plainly; the
   intro is shown under each department's grid. Only true claims: prices
   in rupees before GST, ordering online or on WhatsApp, courier from Patna. */
export const DEPARTMENT_SEO: Record<string, { title: string; description: string; intro: string }> = {
  airrifle: {
    title: "Air rifles in India: Walther LG400 & LG500 10m match rifles",
    description:
      "Walther LG400 and LG500 ISSF 10m match air rifles in India, with prices in ₹. From Chauhan Sports, Patna: order online or on WhatsApp.",
    intro:
      "Chauhan Sports is a shooting shop in Patna, Bihar, run by a shooter. We sell Walther LG400 and LG500 match air rifles for ISSF 10m events, in mechanical and electronic trigger versions, with prices shown in rupees before 18% GST. Order online or message us on WhatsApp; orders ship from Patna by courier.",
  },
  airpistol: {
    title: "Air pistols in India: Walther LP500 10m match pistols",
    description:
      "Walther LP500 ISSF 10m match air pistols in India, with prices in ₹. From Chauhan Sports, Patna: order online or on WhatsApp.",
    intro:
      "We sell Walther LP500 match air pistols for ISSF 10m events, with mechanical and electronic triggers. Prices are shown in rupees before 18% GST. Ask us anything on WhatsApp before you order; orders ship from Patna by courier.",
  },
  pellets: {
    title: "Match pellets in India: 4.5mm (.177) air rifle & pistol pellets",
    description:
      "4.5mm (.177) match pellets for 10m air rifle and air pistol in India, with prices in ₹. From Chauhan Sports, Patna.",
    intro:
      "Match-grade 4.5mm (.177) pellets for 10m air rifle and air pistol. Message us on WhatsApp to check what's in stock before you order.",
  },
  accessories: {
    title: "Shooting accessories in India: TEC-HRO, MEC & Walther",
    description:
      "ISSF shooting accessories in India: TEC-HRO and MEC sights, triggers, stocks, rests and training kit, with prices in ₹. From Chauhan Sports, Patna.",
    intro:
      "Accessories for 10m air rifle and air pistol shooters in India: the TEC-HRO range from Germany (sight risers, clear-sight front sights, touch triggers, fanatic stocks, rests and stands), MEC sights and triggers, and Walther parts. Prices are in rupees before 18% GST. Order online or on WhatsApp; orders ship from Patna by courier.",
  },
};

/** Home → … → this page, for the breadcrumb under the result in Google. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE}${item.path === "/" ? "" : item.path}`,
    })),
  };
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
