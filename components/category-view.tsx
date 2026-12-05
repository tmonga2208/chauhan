"use client";

import * as React from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/productCard";
import { PageHeader } from "@/components/page-header";
import { Reticle } from "@/components/instrument";
import { cn } from "@/lib/utils";
import {
  ACCESSORY_TYPES,
  DEPARTMENT_COPY as TITLES,
  brandOf,
  departmentOf,
  fitsOf,
  priceBandsFor,
  triggerOf,
  typeOf,
  type Fit,
} from "@/lib/catalogue";
import type { ProductProps } from "@/types/product";

const MAX_PRICE = Number.MAX_SAFE_INTEGER;
// Cards per batch; the next batch loads as the last row comes into view.
const BATCH = 24;

type Sort = "default" | "price-asc" | "price-desc";
const SORTS: { value: Sort; label: string }[] = [
  { value: "default", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

/** A hairline check row. */
function CheckRow({
  checked,
  onToggle,
  children,
}: {
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className="group flex w-full items-center gap-3 py-2.5 text-left"
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid h-4 w-4 shrink-0 place-items-center border transition-colors duration-300",
          checked
            ? "border-signal bg-signal"
            : "border-hair-strong group-hover:border-ink-dim"
        )}
      >
        {checked && (
          <span className="h-1.5 w-1.5 bg-paper" />
        )}
      </span>
      <span
        className={cn(
          "text-sm transition-colors duration-300",
          checked ? "text-ink" : "text-ink-muted group-hover:text-ink"
        )}
      >
        {children}
      </span>
    </button>
  );
}

function FilterGroup({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="border-t border-hair py-6 first:border-t-0 first:pt-0">
      <legend className="data mb-3 text-ink-dim">{heading}</legend>
      {children}
    </fieldset>
  );
}

export default function CategoryView({
  slug,
  products,
  activeType,
}: {
  slug: string;
  products: ProductProps[];
  /** Accessory type slug, on /categories/accessories/<type>. */
  activeType?: string;
}) {
  const [page, setPage] = React.useState(1);
  const [sort, setSort] = React.useState<Sort>("default");
  const [selectedBrands, setSelectedBrands] = React.useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  const [priceRange, setPriceRange] = React.useState<[number, number]>([
    0,
    MAX_PRICE,
  ]);
  const [selectedFits, setSelectedFits] = React.useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = React.useState<string[]>([]);

  const inDepartment = React.useMemo(
    () => products.filter((p) => departmentOf(p?.slug) === slug),
    [products, slug]
  );

  // Type buttons, with counts, wherever products carry a type.
  const typeCounts = React.useMemo(() => {
    const counts = new Map<string, number>();
    inDepartment.forEach((p) => {
      const t = typeOf(p);
      if (t) counts.set(t.slug, (counts.get(t.slug) ?? 0) + 1);
    });
    return ACCESSORY_TYPES.filter((t) => counts.has(t.slug)).map((t) => ({
      ...t,
      count: counts.get(t.slug)!,
    }));
  }, [inDepartment]);
  const type = ACCESSORY_TYPES.find((t) => t.slug === activeType);

  const inCategory = React.useMemo(
    () => (type ? inDepartment.filter((p) => typeOf(p)?.slug === type.slug) : inDepartment),
    [inDepartment, type]
  );

  const department = TITLES[slug] ?? {
    title: inCategory[0]?.categories?.[0] ?? "Products",
    lede: "",
  };
  const heading = type ? { title: type.name, lede: "" } : department;
  const priceBands = priceBandsFor(slug);

  const brandOptions = React.useMemo(() => {
    const counts = new Map<string, number>();
    inCategory.forEach((p) => {
      const b = brandOf(p.title);
      if (b) counts.set(b, (counts.get(b) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([b]) => b);
  }, [inCategory]);

  const isGun = slug.includes("airrifle") || slug.includes("airpistol");

  // Only offered where some items are tagged for one discipline.
  const fitOptions = React.useMemo(() => {
    if (isGun) return [];
    const set = new Set<Fit>();
    inCategory.forEach((p) => fitsOf(p).forEach((f) => set.add(f)));
    return (["Rifle", "Pistol"] as Fit[]).filter((f) => set.has(f));
  }, [inCategory, isGun]);

  const filtered = React.useMemo(
    () =>
      inCategory.filter((item) => {
        const trigger = triggerOf(item);
        const type = trigger
          ? trigger === "electronic"
            ? "Electronic"
            : "Mechanical"
          : null;
        const matchesType =
          selectedTypes.length === 0 || (type !== null && selectedTypes.includes(type));

        const matchesPrice =
          item.price >= priceRange[0] && item.price <= priceRange[1];

        const matchesFit =
          selectedFits.length === 0 ||
          fitsOf(item).some((f) => selectedFits.includes(f));

        const matchesBrand =
          selectedBrands.length === 0 ||
          selectedBrands.includes(brandOf(item.title) ?? "");

        return matchesType && matchesPrice && matchesFit && matchesBrand;
      }),
    [inCategory, selectedTypes, priceRange, selectedFits, selectedBrands]
  );

  const sorted = React.useMemo(() => {
    if (sort === "default") return filtered;
    const dir = sort === "price-asc" ? 1 : -1;
    return [...filtered].sort((a, b) => dir * (Number(a.price) - Number(b.price)));
  }, [filtered, sort]);

  const shown = page * BATCH;
  const visible = sorted.slice(0, shown);
  const hasMore = shown < sorted.length;

  // Load the next batch as the end of the grid comes into view.
  const sentinel = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => entries[0].isIntersecting && setPage((p) => p + 1),
      { rootMargin: "600px" }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [hasMore, page]);

  const toggle =
    (setter: React.Dispatch<React.SetStateAction<string[]>>) => (value: string) => {
      setter((prev) =>
        prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
      );
      setPage(1);
    };

  const activeCount =
    selectedFits.length +
    selectedTypes.length +
    selectedBrands.length +
    (priceRange[0] > 0 || priceRange[1] < MAX_PRICE ? 1 : 0);

  const reset = () => {
    setSelectedBrands([]);
    setSelectedFits([]);
    setSelectedTypes([]);
    setPriceRange([0, MAX_PRICE]);
    setPage(1);
  };

  const filterPanel = (
    <>
      {isGun && (
        <FilterGroup heading="Trigger">
          {["Mechanical", "Electronic"].map((type) => (
            <CheckRow
              key={type}
              checked={selectedTypes.includes(type)}
              onToggle={() => toggle(setSelectedTypes)(type)}
            >
              {type}
            </CheckRow>
          ))}
        </FilterGroup>
      )}

      <FilterGroup heading="Price">
        {priceBands.map(({ label, range }) => {
          const checked = priceRange[0] === range[0] && priceRange[1] === range[1];
          return (
            <CheckRow
              key={label}
              checked={checked}
              onToggle={() => {
                setPriceRange(checked ? [0, MAX_PRICE] : range);
                setPage(1);
              }}
            >
              {label}
            </CheckRow>
          );
        })}
      </FilterGroup>

      {fitOptions.length > 0 && (
        <FilterGroup heading="Made for">
          {fitOptions.map((fit) => (
            <CheckRow
              key={fit}
              checked={selectedFits.includes(fit)}
              onToggle={() => toggle(setSelectedFits)(fit)}
            >
              {fit === "Rifle" ? "Air rifle" : "Air pistol"}
            </CheckRow>
          ))}
        </FilterGroup>
      )}

      {brandOptions.length > 1 && (
        <FilterGroup heading="Brand">
          {brandOptions.map((brand) => (
            <CheckRow
              key={brand}
              checked={selectedBrands.includes(brand)}
              onToggle={() => toggle(setSelectedBrands)(brand)}
            >
              {brand}
            </CheckRow>
          ))}
        </FilterGroup>
      )}
    </>
  );

  const sortControl = (
    <label className="data flex items-center gap-3 text-ink-dim">
      <span className="hidden sm:inline">Sort</span>
      <select
        value={sort}
        onChange={(e) => {
          setSort(e.target.value as Sort);
          setPage(1);
        }}
        className="data h-10 border border-hair-strong bg-void px-3 text-ink focus:border-signal focus:outline-none"
      >
        {SORTS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );

  const typeNav = typeCounts.length > 0 && (
    <nav aria-label="Accessory types" className="mb-8 -mx-6 overflow-x-auto px-6 no-scrollbar lg:mx-0 lg:px-0">
      <ul className="flex gap-2 lg:flex-wrap">
        {[{ slug: "", name: "All", count: inDepartment.length }, ...typeCounts].map((t) => {
          const active = (type?.slug ?? "") === t.slug;
          return (
            <li key={t.slug || "all"} className="shrink-0">
              <Link
                href={t.slug ? `/categories/${slug}/${t.slug}` : `/categories/${slug}`}
                aria-current={active ? "page" : undefined}
                scroll={false}
                className={cn(
                  "data inline-flex h-10 items-center gap-2 border px-4 transition-colors duration-300",
                  active
                    ? "border-signal bg-signal text-paper"
                    : "border-hair-strong text-ink-muted hover:border-ink-dim hover:text-ink"
                )}
              >
                {t.name}
                <span className={cn("tabular-nums", active ? "text-paper/70" : "text-ink-faint")}>
                  {t.count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      <PageHeader
        eyebrow={type ? department.title : "Department"}
        title={heading.title}
        lede={heading.lede || undefined}
        meta={`${visible.length} of ${sorted.length} shown`}
        action={
          <Dialog.Root open={filtersOpen} onOpenChange={setFiltersOpen}>
            <Dialog.Trigger className="data inline-flex h-12 items-center gap-3 border border-hair-strong px-6 text-ink transition-colors hover:border-signal hover:text-signal lg:hidden">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center bg-signal px-1 text-paper tabular-nums">
                  {activeCount}
                </span>
              )}
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-[100] bg-sunk/80 backdrop-blur-sm" />
              <Dialog.Content className="fixed inset-y-0 left-0 z-[101] flex w-[86vw] max-w-sm flex-col border-r border-hair bg-void">
                <div className="flex items-center justify-between border-b border-hair px-6 py-5">
                  <Dialog.Title className="data text-ink-dim">
                    Filters
                  </Dialog.Title>
                  <Dialog.Close
                    aria-label="Close filters"
                    className="grid h-9 w-9 place-items-center border border-hair text-ink-muted hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </Dialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-6">
                  {filterPanel}
                </div>
                <div className="border-t border-hair px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(false)}
                    className="data h-12 w-full bg-signal text-paper"
                  >
                    Show {sorted.length} products
                  </button>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        }
      />

      <div className="mx-auto flex max-w-7xl gap-10 px-6 py-14 lg:px-10">
        {/* Filter rail */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-28">
            <div className="flex items-center justify-between border-b border-hair pb-4">
              <h2 className="data text-ink-dim">Filters</h2>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="data-sm text-signal transition-opacity hover:opacity-70"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="pt-6">{filterPanel}</div>
          </div>
        </aside>

        {/* Grid */}
        <main className="min-w-0 flex-1">
          {typeNav}
          <div className="mb-6 flex items-center justify-end">{sortControl}</div>
          {visible.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((item, i) => (
                  <ProductCard
                    key={item.id}
                    id={item.id}
                    title={item.title}
                    img={item.img}
                    price={Number(item.price)}
                    categories={item.categories}
                    slug={item.slug}
                    priority={i < 3}
                  />
                ))}
              </div>

              {hasMore && (
                <div ref={sentinel} className="mt-12 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    className="data h-12 border border-hair-strong px-8 text-ink transition-colors hover:border-signal hover:text-signal"
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-4 py-24 text-center">
              <Reticle className="h-14 w-14 text-ink-faint" />
              <p className="prose-body max-w-sm text-ink-muted text-pretty">
                {activeCount > 0
                  ? "Nothing matches those filters."
                  : "Nothing is listed in this department yet."}
              </p>
              {activeCount > 0 ? (
                <button
                  type="button"
                  onClick={reset}
                  className="data text-signal"
                >
                  Clear filters →
                </button>
              ) : (
                <Link href="/explore" className="data text-signal">
                  Browse everything →
                </Link>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
