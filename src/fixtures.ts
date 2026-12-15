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
  description:
    i === 6
      ? "Group clothes by day so you can unpack one outfit at a time."
      : "A fictional example for checking catalogue layouts.",
  problem:
    i === 6
      ? "Finding one shirt can mean unpacking your whole suitcase."
      : "Limited space",
  benefits:
    i === 6
      ? ["Separate outfits in one suitcase", "Keep small items together"]
      : ["Compact format"],
  limitations:
    i === 6
      ? ["Rigid corners can leave gaps around wheel housings"]
      : ["Limited capacity"],
  suitable: i === 6 ? "Multi-stop trips" : "Small spaces",
  unsuitable: i === 6 ? "Bulky coats" : "Large households",
  keywords: ["compact", "demo"],
  image:
    i === 1
      ? "/guide0.webp"
      : i === 6
        ? "/guide1.webp"
        : "/src/fixtures/" + [0, null, 1, 2, 3, 4, null, 5][i] + ".webp",
  alt: "Illustration of " + name.toLowerCase(),
  license: "",
  provenance: "Development illustration",
  CA: null,
  US: null,
  featured: [1, 5, 6].includes(i),
  status: "published" as const,
  added: "2026-01-0" + (i + 1),
  verified: "2026-01-09",
}));
