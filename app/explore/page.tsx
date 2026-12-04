import type { Metadata } from "next";
import ExploreGrid from "@/components/explore-grid";
import { EXPLORE_PAGE_SIZE } from "@/lib/catalogue";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "All products",
  alternates: { canonical: "/explore" },
};

// Refreshed from the database every five minutes, like the other pages.
export const revalidate = 300;

/* The first page of cards is built on the server, so the photos start
   loading with the page instead of after a separate request for the list.
   Same order as /api/products, which serves the pages after it. */
export default async function ExplorePage() {
  // Only what a card shows, so the page doesn't carry full descriptions.
  const first = (await getProducts())
    .slice(0, EXPLORE_PAGE_SIZE)
    .map(({ id, title, img, price, categories, slug }) => ({
      id, title, img, price, categories, slug,
    }));
  return <ExploreGrid initialProducts={first} />;
}
