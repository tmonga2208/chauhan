import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryView from "@/components/category-view";
import { getProducts } from "@/lib/products";
import { ACCESSORY_TYPES, departmentOf } from "@/lib/catalogue";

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
    title: `${t.name} · Accessories`,
    description: `${t.name} for ISSF 10m air rifle and air pistol shooting, from Chauhan Sports, Patna.`,
    alternates: { canonical: `/categories/${slug}/${type}` },
  };
}

export default async function TypePage({ params }: Params) {
  const { slug, type } = await params;
  if (!find(slug, type)) notFound();
  // The whole department goes down, so the type buttons can show counts.
  const products = (await getProducts()).filter((p) => departmentOf(p.slug) === slug);
  return <CategoryView slug={slug} products={products} activeType={type} />;
}
