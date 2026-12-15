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
