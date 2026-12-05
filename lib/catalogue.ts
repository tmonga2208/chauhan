import type { ProductProps } from "@/types/product";

/* The CMS is hand-edited, so the same department has been saved as
   "airrifle", "air rifles" and "Air Rifle". Everything that groups
   products by department goes through here. */
export function departmentOf(slug: string | undefined | null): string {
  const s = (slug ?? "").toLowerCase().replace(/[\s_-]+/g, "");
  if (s.startsWith("airrifle")) return "airrifle";
  if (s.startsWith("airpistol")) return "airpistol";
  return s;
}

export type Fit = "Rifle" | "Pistol";

/* Accessory tags arrive as "Accessories rifle", "Accessories,Rifle" or
   ["Accessories", "Air Rifle"] — all meaning the same thing. */
export function fitsOf(product: Pick<ProductProps, "categories">): Fit[] {
  const tags = (product.categories ?? []).join(" ").toLowerCase();
  const fits: Fit[] = [];
  if (tags.includes("rifle")) fits.push("Rifle");
  if (tags.includes("pistol")) fits.push("Pistol");
  return fits;
}

export const DEPARTMENT_NAMES: Record<string, string> = {
  airpistol: "Air pistols",
  airrifle: "Air rifles",
  pellets: "Pellets",
  accessories: "Accessories",
};

export type Trigger = "mechanical" | "electronic";

/* The saved type when there is one, otherwise read from the Walther name:
   the first standalone E (electronic) or M / MANUAL (mechanical) —
   "LG500 E ITEC", "LP500-E XP", "LP500 XP BASIC MANUAL". An M straight after the hand code ("RE M") is not the
   trigger, so "LG500 Expert RE M" stays unknown rather than guessed. */
export function triggerOf(
  product: Pick<ProductProps, "title"> & { type?: string }
): Trigger | null {
  const saved = product.type?.toLowerCase();
  if (saved === "mechanical" || saved === "electronic") return saved;

  const tokens = product.title.toUpperCase().split(/[\s+-]+/);
  for (let i = 0; i < tokens.length; i++) {
    const after = tokens[i - 1];
    if (after === "RE" || after === "LI") continue;
    if (tokens[i] === "E") return "electronic";
    if (tokens[i] === "M" || tokens[i] === "MANUAL") return "mechanical";
  }
  return null;
}

/* Walther's own spellings and brand initials. Anything with a digit
   (LG500, R2, 8.18gr) is left exactly as typed; single letters (E, M) are
   capitals. */
const KEEP_UPPER = new Set([
  "ITEC", "XP", "RE", "LI", "MEC", "ISSF", "LG", "LP", "QYS", "AHG",
]);
const LOWER_WORDS = new Set(["and", "or", "for", "with", "of", "the", "in"]);
const UNITS = new Set(["BAR", "MM", "GR", "CM", "CT", "CAL"]);

/* The CMS holds names typed both as "WALTHER LG500 M ITEC" and
   "LG500 itec Anatomic M". Shown names are set in one style: brand and
   line names in title case, model codes in capitals. */
export function displayTitle(raw: string): string {
  const title = raw.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim();
  const letters = title.replace(/[^A-Za-z]/g, "");
  const shouting = letters.length > 0 &&
    letters.replace(/[^A-Z]/g, "").length / letters.length > 0.7;

  return title
    .split(" ")
    .map((word, i) => {
      const bare = word.replace(/[^A-Za-z0-9]/g, "");
      const upper = bare.toUpperCase();
      if (KEEP_UPPER.has(upper)) return word.replace(bare, upper);
      if (/\d/.test(bare)) return word;
      if (bare.length === 1) return word.toUpperCase();
      if (!shouting) return word;
      if (UNITS.has(upper) && i > 0) return word.toLowerCase();
      const lower = word.toLowerCase();
      if (i > 0 && LOWER_WORDS.has(lower)) return lower;
      return lower.replace(/[a-z]/, (c) => c.toUpperCase());
    })
    .join(" ");
}

/** Whole rupees, Indian grouping: 29290.97 → "29,291". */
export function formatINR(value: number): string {
  return Math.round(Number(value) || 0).toLocaleString("en-IN");
}

/* The description arrives as escaped HTML from the CMS. */
export function cleanHTML(html: unknown): string {
  if (!html) return "";
  if (typeof html !== "string") return String(html);
  return html
    .replace(/\\"/g, '"')
    .replace(/\\\//g, "/")
    .replace(/\\u[\dA-F]{4}/gi, (m) =>
      String.fromCharCode(parseInt(m.replace(/\\u/g, ""), 16))
    );
}

/** Plain text from the CMS description, for page descriptions. */
export function stripHTML(html: unknown): string {
  return cleanHTML(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** Each department's page heading and one-line description. */
export const DEPARTMENT_COPY: Record<string, { title: string; lede: string }> = {
  airpistol: {
    title: "Air pistols",
    lede: "10m match pistols, mechanical and electronic trigger.",
  },
  airrifle: {
    title: "Air rifles",
    lede: "10m match rifles with adjustable stocks and sights.",
  },
  pellets: {
    title: "Pellets",
    lede: "Match-grade 4.5mm pellets, sorted by head size.",
  },
  accessories: {
    title: "Accessories",
    lede: "Sights, triggers, stocks, rests, training kit and range gear.",
  },
};

/** The home page's department tiles, in display order. */
export const DEPARTMENT_TILES: { title: string; header: string }[] = [
  { title: "Air Pistol", header: "/pistol.jpg" },
  { title: "Air Rifle", header: "/rifle.jpg" },
  { title: "Pellets", header: "/pellets.jpg" },
  { title: "Accessories", header: "/img2.png" },
];

/** Cards per page on /explore: the first page is server-rendered, the rest load on scroll. */
export const EXPLORE_PAGE_SIZE = 9;

/* --- Accessory types ------------------------------------------------------
   Saved in the CMS as a second category, e.g. "Accessories, Triggers, Rifle".
   Each type has its own page at /categories/accessories/<slug>. */
export type AccessoryType = { slug: string; name: string };

export const ACCESSORY_TYPES: AccessoryType[] = [
  { slug: "sights", name: "Sights & optics" },
  { slug: "triggers", name: "Triggers" },
  { slug: "stocks", name: "Stocks & butt plates" },
  { slug: "grips", name: "Grips & hand rests" },
  { slug: "rests", name: "Rests & stands" },
  { slug: "weights", name: "Weights & barrel sleeves" },
  { slug: "training", name: "Training & electronics" },
  { slug: "air", name: "Air supply" },
  { slug: "cleaning", name: "Cleaning & tools" },
  { slug: "clothing", name: "Clothing, bags & slings" },
];

const typeKey = (s: string) => s.toLowerCase().replace(/\band\b/g, "&").replace(/[^a-z&]/g, "");

/** The accessory type saved in a product's categories, if any. */
export function typeOf(
  product: Pick<ProductProps, "categories">
): AccessoryType | null {
  const tags = (product.categories ?? []).flatMap((c) => c.split(","));
  for (const tag of tags) {
    const key = typeKey(tag);
    const found = ACCESSORY_TYPES.find((t) => typeKey(t.name) === key || t.slug === key);
    if (found) return found;
  }
  return null;
}

/** The short label over a product's name: "Triggers · Air rifle", "Air pistols". */
export function labelOf(
  product: Pick<ProductProps, "categories" | "slug">
): string {
  const type = typeOf(product);
  const department = departmentOf(product.slug);
  if (!type) return DEPARTMENT_NAMES[department] ?? product.categories?.[0] ?? "Catalogue";
  const fits = department === "airrifle" || department === "airpistol" ? [] : fitsOf(product);
  return [type.name, ...fits.map((f) => `Air ${f.toLowerCase()}`)].join(" · ");
}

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

/** Price filter bands: guns cost lakhs, accessories and pellets don't. */
const MAX = Number.MAX_SAFE_INTEGER;
export function priceBandsFor(department: string): { label: string; range: [number, number] }[] {
  if (department === "airrifle" || department === "airpistol")
    return [
      { label: "Under ₹1,00,000", range: [0, 100000] },
      { label: "₹1,00,000 – ₹5,00,000", range: [100000, 500000] },
      { label: "₹5,00,000 – ₹10,00,000", range: [500000, 1000000] },
      { label: "Above ₹10,00,000", range: [1000000, MAX] },
    ];
  return [
    { label: "Under ₹5,000", range: [0, 5000] },
    { label: "₹5,000 – ₹20,000", range: [5000, 20000] },
    { label: "₹20,000 – ₹1,00,000", range: [20000, 100000] },
    { label: "Above ₹1,00,000", range: [100000, MAX] },
  ];
}
