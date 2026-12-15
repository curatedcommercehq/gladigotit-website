export const sources = ["website", "instagram", "tiktok", "pinterest"] as const;
export const tags = {
  CA: "magicpower06-20",
  US: {
    website: "magicpowerweb-20",
    instagram: "magicpowerig-20",
    tiktok: "magicpowertt-20",
    pinterest: "magicpowerpin-20",
  },
};
export const socials = { instagram: "", tiktok: "", pinterest: "" };
export const disclosure =
  "As an Amazon Associate, I earn from qualifying purchases.";
export function approved(
  market: "CA" | "US",
  asin: string,
  url: string,
  source: (typeof sources)[number] = "website",
) {
  const domain = market === "CA" ? "ca" : "com";
  const tag = market === "CA" ? tags.CA : tags.US[source];
  return (
    /^[A-Z0-9]{10}$/.test(asin) &&
    ["", "www."].some(
      (prefix) =>
        url ===
        "https://" +
          prefix +
          "amazon." +
          domain +
          "/dp/" +
          asin +
          "?tag=" +
          tag,
    )
  );
}
