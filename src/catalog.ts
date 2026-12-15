import { z } from "zod";
import categories from "./categories.json";
import data from "./products.json";
import { approved, sources } from "./affiliate";
import { fixtures } from "./fixtures";
import { existsSync } from "node:fs";
export const demo = import.meta.env.DEV;
const field = z.string().trim().min(1);
const list = z.array(field).min(1);
const slug = field.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const media = field
  .regex(/^\/[\w-]+\.(webp|avif|jpg|png)$/)
  .refine((path) => existsSync("public" + path));
const base = z.object({ slug, status: z.enum(["published", "draft"]) });
const listing = z.object({ asin: field, url: field });
const product = base
  .extend({
    id: field.regex(/^GIG-\d{3,}$/),
    name: field,
    category: field.refine((k) => Object.hasOwn(categories, k)),
    short: field,
    description: field,
    problem: field,
    benefits: list,
    limitations: list,
    suitable: field,
    unsuitable: field,
    keywords: list,
    image: media.refine(
      (path) => !/^\/(hero|guide)/i.test(path),
      "Use an approved product-specific image",
    ),
    license: field,
    provenance: field,
    specifications: z.record(field, field).optional(),
    alt: field,
    featured: z.boolean(),
    added: z.iso.date(),
    verified: z.iso.date(),
    CA: listing.nullable(),
    US: listing
      .extend({
        campaigns: z
          .strictObject({
            instagram: field.optional(),
            pinterest: field.optional(),
            tiktok: field.optional(),
          })
          .optional(),
      })
      .nullable(),
  })
  .refine(
    (p) =>
      !!(p.CA || p.US) &&
      (!p.CA || approved("CA", p.CA.asin, p.CA.url)) &&
      (!p.US ||
        (approved("US", p.US.asin, p.US.url) &&
          sources.every((s) => {
            const url = s === "website" ? null : p.US?.campaigns?.[s];
            return !url || approved("US", p.US!.asin, url, s);
          }))),
    "Invalid marketplace link",
  );
export type Product = z.infer<typeof product>;
const rows = z.array(base.extend({ id: product.shape.id }).loose()).parse(data);
function unique(values: string[]) {
  if (new Set(values).size !== values.length)
    throw Error("Duplicate ID or slug");
}
unique(rows.map((p) => p.id));
unique(rows.map((p) => p.slug));
export const products: Product[] = rows
  .filter((p) => p.status === "published")
  .map((p) => product.parse(p));
if (demo && !rows.length) products.push(...fixtures);
export const active = Object.entries(categories).filter(([key]) =>
  products.some((p) => p.category === key),
);
export const label = (key: string) =>
  categories[key as keyof typeof categories];
import articles from "./guides.json";
const guide = base.extend({
  title: field,
  topic: field,
  alt: field,
  description: field,
  sections: z.array(z.tuple([field, field])).min(1),
  image: media,
  published: z.iso.date(),
  updated: z.iso.date(),
  author: field,
  type: field,
  related: z.array(field),
  links: z.array(z.object({ slug, title: field })),
});
export const guides = articles
  .filter((g) => g.status === "published")
  .map((g) => guide.parse(g));
unique(guides.map((g) => g.slug));
export const pages = {
  "": "Home",
  finds: "All Finds",
  guides: "Shopping Guides",
  saved: "Saved Finds",
  about: "About",
  contact: "Contact",
  disclosure: "Affiliate Disclosure",
  privacy: "Privacy Policy",
  terms: "Terms of Use",
  "404": "Page not found",
};
export const paths = [
  ...Object.keys(pages),
  ...active.map(([k]) => "category/" + k),
  ...products.map((p) => "finds/" + p.slug),
  ...guides.map((g) => "guides/" + g.slug),
];
export const readingTime = (g: (typeof guides)[number]) =>
  Math.max(
    1,
    Math.ceil(g.sections.flat().join(" ").trim().split(/\s+/).length / 200),
  ) + " min read";
export const latest = [...products].sort((a, b) =>
  b.added.localeCompare(a.added),
);
