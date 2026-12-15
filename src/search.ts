export function normalize(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/\bgig[ -]?(\d+)\b/g, "gig$1")
    .replace(/^(\d{3,})$/, "gig$1");
}
export function matches(text: string, query: string, id: string) {
  const q = normalize(query);
  if (/^gig\d+$/.test(q)) return normalize(id) === q;
  const content = normalize(text);
  return q.split(/\s+/).every((word) => content.includes(word));
}
