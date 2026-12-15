import { readFileSync, existsSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { approved } from "../src/affiliate.ts";
const read = (file) => readFileSync(file, "utf8");
assert.equal(approved("CA", "", ""), false);
assert.equal(approved("US", "invalid", "https://example.org"), false);
const rows = JSON.parse(read("src/products.json"));
const titles = new Set();
const files = readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith(".html"),
);
assert(files.includes("404.html"));
for (const file of files) {
  const html = read("dist/" + file);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  assert(title && !titles.has(title), file + " title");
  titles.add(title);
  assert(
    !html.includes("fictional example") &&
      !html.includes("Development preview"),
    file,
  );
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, file);
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const path = url.split(/[?#]/)[0];
    assert(
      existsSync("dist" + path + (path.endsWith("/") ? "index.html" : "")),
      file + " -> " + url,
    );
  }
  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">(.*?)<\/script>/gs,
  ))
    JSON.parse(json);
}
for (const row of rows)
  assert.equal(
    files.includes("finds/" + row.slug + "/index.html"),
    row.status === "published",
  );
console.log(files.length + " static pages checked");

// Only exercise the parser in memory. Never request or publish a test URL.
import { matches } from "../src/search.ts";
import { tags } from "../src/affiliate.ts";
const token = "0".repeat(10);
for (const [market, host, tag] of [
  ["CA", "amazon.ca", tags.CA],
  ["US", "www.amazon.com", tags.US.website],
]) {
  const raw = "https://" + host + "/dp/" + token + "?tag=" + tag;
  assert(approved(market, token, raw));
  for (const invalid of [
    raw + "#fragment",
    raw + "&other=1",
    raw.replace(host, host + ".invalid"),
    raw.replace("https", "http"),
    raw.replace(tag, "wrong"),
    raw.replace(token, "1".repeat(10)),
  ])
    assert(!approved(market, token, invalid));
}
for (const key of ["instagram", "tiktok", "pinterest"]) {
  const raw = "https://amazon.com/dp/" + token + "?tag=" + tags.US[key];
  assert(approved("US", token, raw, key));
  assert(!approved("US", token, raw));
}
for (const q of [
  "GIG-007",
  "gig-007",
  "GIG007",
  "007",
  "Packing cubes",
  "pack",
  "travel",
  "  GIG-007  ",
])
  assert(matches("GIG-007 Packing cubes Travel", q, "GIG-007"));
assert(!matches("GIG-007 Packing cubes Travel", "GIG-999", "GIG-007"));
assert(!matches("GIG-0070 keyword GIG-007", "007", "GIG-0070"));
assert(
  !files.some(
    (f) =>
      read("dist/" + f).includes("data-preview=") ||
      read("dist/" + f).includes("/src/fixtures/"),
  ),
);
if (!rows.some((row) => row.status === "published")) {
  assert(
    !files.some((f) => f.startsWith("category/") || /^finds\/.+\//.test(f)),
  );
  assert(!read("dist/index.html").includes("Recently added"));
}
console.log("Search, marketplace validation and production isolation passed");
