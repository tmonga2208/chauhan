import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryView from "@/components/category-view";
import { getProducts } from "@/lib/products";
import { ACCESSORY_TYPES, brandOf, departmentOf, typeOf } from "@/lib/catalogue";
import { breadcrumbJsonLd, jsonLd } from "@/lib/seo";
import SeoIntro from "@/components/seo-intro";

// Refreshed from the database every five minutes, like the department page.
export const revalidate = 300;

/* One page per accessory type, e.g. /categories/accessories/triggers, so a
   type can be linked to and found in search on its own. */
export function generateStaticParams() {
  return ACCESSORY_TYPES.map((t) => ({ slug: "accessories", type: t.slug }));
}

type Params = { params: Promise<{ slug: string; type: string }> };

const find = (slug: string, type: string) =>
  slug === "accessories" ? ACCESSORY_TYPES.find((t) => t.slug === type) : undefined;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, type } = await params;
  const t = find(slug, type);
  if (!t) return {};
  return {
    title: `${t.name} for air rifle & air pistol in India`,
    description: `${t.name} for ISSF 10m air rifle and air pistol shooting in India, with prices in ₹. From Chauhan Sports, Patna: order online or on WhatsApp.`,
    alternates: { canonical: `/categories/${slug}/${type}` },
  };
}

export default async function TypePage({ params }: Params) {
  const { slug, type } = await params;
  const t = find(slug, type);
  if (!t) notFound();
  // The whole department goes down, so the type buttons can show counts.
  const products = (await getProducts()).filter((p) => departmentOf(p.slug) === slug);
  const brands = [
    ...new Set(
      products
        .filter((p) => typeOf(p)?.slug === type)
        .map((p) => brandOf(p.title))
        .filter(Boolean)
    ),
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbJsonLd([
              { name: "Accessories", path: `/categories/${slug}` },
              { name: t.name, path: `/categories/${slug}/${type}` },
            ])
          ),
        }}
      />
      <CategoryView slug={slug} products={products} activeType={type} />
      <SeoIntro
        heading={`${t.name} in India`}
        text={`${t.name} for 10m air rifle and air pistol shooters${
          brands.length ? `, from ${brands.join(", ").replace(/, ([^,]*)$/, " and $1")}` : ""
        }. Prices are in rupees before 18% GST. Order online or ask us on WhatsApp; orders ship from Patna by courier.`}
      />
    </>
  );
}
