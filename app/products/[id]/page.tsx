import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductView from "@/components/product-view";
import { getProduct, getProducts, relatedTo } from "@/lib/products";
import {
  DEPARTMENT_NAMES,
  departmentOf,
  displayTitle,
  formatINR,
  stripHTML,
  typeOf,
} from "@/lib/catalogue";
import { breadcrumbJsonLd, jsonLd, productJsonLd } from "@/lib/seo";

/* Built ahead of time and refreshed from the database every five minutes,
   so a price or stock change made in the CMS shows up within that window. */
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = await getProduct((await params).id);
  if (!product) return { title: "Product not found" };

  const name = displayTitle(product.title);
  const about = stripHTML(product.included);
  // "<name> price in India" is how most people in India search for kit.
  const lead = `${name}: ₹${formatINR(product.price)} + GST at Chauhan Sports, Patna. `;
  const room = Math.max(0, 158 - lead.length);
  const description =
    lead +
    (about.length > room ? about.slice(0, room).replace(/\s\S*$/, "") + "…" : about);
  const image = product.img?.[0];

  const path = `/products/${product.id}`;

  return {
    title: `${name} price in India`,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: name,
      description,
      url: path,
      siteName: "Chauhan Sports",
      locale: "en_IN",
      images: image ? [image] : [],
    },
  };
}

export default async function ProductPage({ params }: Params) {
  const product = await getProduct((await params).id);
  if (!product) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(productJsonLd(product)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs(product)) }}
      />
      <ProductView product={product} related={relatedTo(product, await getProducts())} />
    </>
  );
}

function breadcrumbs(product: NonNullable<Awaited<ReturnType<typeof getProduct>>>) {
  const department = departmentOf(product.slug);
  const type = department === "accessories" ? typeOf(product) : null;
  return breadcrumbJsonLd([
    ...(DEPARTMENT_NAMES[department]
      ? [{ name: DEPARTMENT_NAMES[department], path: `/categories/${department}` }]
      : []),
    ...(type ? [{ name: type.name, path: `/categories/${department}/${type.slug}` }] : []),
    { name: displayTitle(product.title), path: `/products/${product.id}` },
  ]);
}
