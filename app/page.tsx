import Hero from "@/components/hero";
import FeaturedCarousel from "@/components/featuredHome";
import CategoriesComp from "@/components/categories";
import { getFeatured } from "@/lib/products";
import { DEPARTMENT_TILES } from "@/lib/catalogue";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// The featured selection comes from the database; refreshed every five minutes.
export const revalidate = 300;

export default async function Home() {
  return (
    <>
      <Hero />
      {/* Departments first, so a visitor sees where to go right after the hero. */}
      <CategoriesComp categories={DEPARTMENT_TILES} />
      <FeaturedCarousel products={await getFeatured()} />
    </>
  );
}
