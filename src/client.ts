import { sources } from "./affiliate";
const toggle = document.querySelector<HTMLButtonElement>("#toggle")!;
const details = document.querySelector("details");
toggle.onclick = () =>
  toggle.setAttribute(
    "aria-expanded",
    String(toggle.getAttribute("aria-expanded") !== "true"),
  );
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (details?.open) {
      details.open = false;
      details.querySelector("summary")?.focus();
    } else if (toggle.getAttribute("aria-expanded") === "true") {
      toggle.click();
      toggle.focus();
    }
  }
});
document.addEventListener("click", (e) => {
  if (details && !details.contains(e.target as Node)) details.open = false;
});
const params = new URLSearchParams(location.search);
let source: (typeof sources)[number] = "website";
let saved = new Set<string>();
try {
  const inbound = params.get("utm_source") ?? sessionStorage.getItem("source");
  source = sources.find((s) => s === inbound?.toLowerCase()) || "website";
  sessionStorage.setItem("source", source);
} catch {}
try {
  saved = new Set(JSON.parse(localStorage.getItem("saved") || "[]"));
} catch {}
document.querySelectorAll<HTMLAnchorElement>("[data-shop]").forEach((a) => {
  const { shop, id, group, campaigns } = a.dataset;
  const url = JSON.parse(campaigns!)[source];
  if (url) a.href = url;
  a.addEventListener("click", () =>
    window.dispatchEvent(
      new CustomEvent("affiliate_click", {
        detail: {
          event: "affiliate_click",
          id,
          category: group,
          source,
          market: shop,
        },
      }),
    ),
  );
});
const results = document.querySelector<HTMLElement>("#results");
const input = results?.querySelector("input");
const buttons = document.querySelectorAll<HTMLButtonElement>("[data-save]");
if (input) input.value = params.get("q") || "";
function render() {
  document.querySelector("#count")!.textContent = saved.size
    ? String(saved.size)
    : "";
  buttons.forEach((b) =>
    b.setAttribute("aria-pressed", String(saved.has(b.dataset.save!))),
  );
  if (!results) return;
  const q = input?.value.trim() || "";
  const url = new URL(location.href);
  if (q) url.searchParams.set("q", q);
  else url.searchParams.delete("q");
  history.replaceState(null, "", url);
  results
    .querySelectorAll<HTMLAnchorElement>(".filters a:not(#clear)")
    .forEach((a) => (a.search = q ? "?" + new URLSearchParams({ q }) : ""));
  const normalize = (s: string) =>
    s.toLowerCase().replace(/gig[ -]?(\d+)/g, "gig$1");
  let total = 0;
  results.querySelectorAll<HTMLElement>("[data-item]").forEach((card) => {
    card.hidden =
      results.dataset.saved === "yes"
        ? !saved.has(card.dataset.item!)
        : !normalize(q)
            .split(/\s+/)
            .every((w) => normalize(card.dataset.text!).includes(w));
    if (!card.hidden) total++;
  });
  document.querySelector<HTMLElement>("#empty")!.hidden = total > 0;
  document.querySelector("#status")!.textContent =
    total + " find" + (total === 1 ? "" : "s");
}
if (input) {
  input.oninput = render;
  input.form!.onsubmit = (e) => {
    e.preventDefault();
    render();
  };
}
buttons.forEach(
  (b) =>
    (b.onclick = () => {
      const id = b.dataset.save!;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try {
        localStorage.setItem("saved", JSON.stringify([...saved]));
      } catch {
        alert("Storage unavailable. Changes only last on this page.");
      }
      render();
    }),
);
render();
