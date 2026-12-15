// Fictitious examples only. No Amazon identifiers or commercial destinations.
export const fixtures = [
  "Reading lamp",
  "Utensil tray",
  "Drawer dividers",
  "Detail brush",
  "Cable wrap",
  "Travel mug",
  "Packing cubes",
  "Pet mat",
].map((name, i) => ({
  id: "GIG-00" + (i + 1),
  name,
  slug: name.toLowerCase().replace(" ", "-"),
  category: [
    "home",
    "kitchen",
    "organization",
    "cleaning",
    "technology",
    "lifestyle",
    "travel",
    "pets",
  ][i],
  short: [
    "Focused light for a bedside table",
    "Separate cooking tools",
    "Divide wide drawers",
    "Reach narrow gaps",
    "Bundle loose cords",
    "Carry a hot drink",
    "Sort clothes by outfit",
    "Catch stray kibble",
  ][i],
  description: "A fictional example for checking catalogue layouts.",
  problem: "Limited space",
  benefits: ["Compact format"],
  limitations: ["Limited capacity"],
  suitable: "Small spaces",
  unsuitable: "Large households",
  keywords: ["compact", "demo"],
  image: i === 1 ? "/guide0.webp" : i === 6 ? "/guide1.webp" : "/hero720.webp",
  alt:
    i === 1
      ? "Kitchen drawer"
      : i === 6
        ? "Open suitcase"
        : "Illustrative group of accessories",
  license: "",
  CA: null,
  US: null,
  featured: [1, 5, 6].includes(i),
  status: "published" as const,
  added: "2026-01-01",
  verified: "2026-01-01",
}));
