import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryView from "@/components/category-view";
import { getProducts } from "@/lib/products";
import { DEPARTMENT_COPY as TITLES, departmentOf } from "@/lib/catalogue";
import { DEPARTMENT_SEO, breadcrumbJsonLd, jsonLd } from "@/lib/seo";
import SeoIntro from "@/components/seo-intro";

// Refreshed from the database every five minutes, like product pages.
export const revalidate = 300;

export function generateStaticParams() {
  return Object.keys(TITLES).map((slug) => ({ slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const slug = (await params).slug;
  const heading = TITLES[slug];
  if (!heading) return {};
  const seo = DEPARTMENT_SEO[slug];
  return {
    title: seo?.title ?? heading.title,
    description: seo?.description ?? heading.lede,
    alternates: { canonical: `/categories/${slug}` },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { slug } = await params;
  const products = (await getProducts()).filter(
    (p) => departmentOf(p.slug) === slug
  );
  if (!TITLES[slug] && products.length === 0) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbJsonLd([{ name: TITLES[slug]?.title ?? slug, path: `/categories/${slug}` }])
          ),
        }}
      />
      <CategoryView slug={slug} products={products} />
      {DEPARTMENT_SEO[slug] && (
        <SeoIntro heading={`${TITLES[slug]?.title ?? ""} at Chauhan Sports`} text={DEPARTMENT_SEO[slug].intro} />
      )}
    </>
  );
}
