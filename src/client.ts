import { sources } from "./affiliate";
const toggle = document.querySelector<HTMLButtonElement>("#toggle")!;
const nav = document.querySelector<HTMLElement>("#nav")!;
const details = nav.querySelector("details");
const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

function closeMenu(restoreFocus = false) {
  toggle.setAttribute("aria-expanded", "false");
  if (details) details.open = false;
  if (restoreFocus) toggle.focus();
}

toggle.onclick = () => {
  if (isOpen()) closeMenu(true);
  else toggle.setAttribute("aria-expanded", "true");
};

// Preserve the browser's Tab destination when leaving this disclosure.
document.addEventListener("focusin", ({ target }) => {
  if (
    isOpen() &&
    target instanceof Node &&
    target !== toggle &&
    !nav.contains(target)
  ) {
    closeMenu();
  }
});

window
  .matchMedia("(min-width: 1000px)")
  .addEventListener("change", ({ matches }) => {
    if (matches && isOpen()) closeMenu();
  });

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (details?.open) {
      details.open = false;
      details.querySelector("summary")?.focus();
    } else if (isOpen()) {
      closeMenu(true);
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
import { matches } from "./search";
const published = new Set(
  document.body.dataset.published?.split(",").filter(Boolean),
);
saved = new Set([...saved].filter((id) => published.has(id)));
const market = document.querySelector<HTMLSelectElement>("#market");
if (market) {
  try {
    if (localStorage.getItem("market") === "US") market.value = "US";
  } catch {}
  const refresh = () =>
    document
      .querySelectorAll<HTMLElement>(".buy")
      .forEach(
        (el) =>
          (el.hidden =
            (el.dataset.shop || el.dataset.preview) !== market.value),
      );
  market.onchange = () => {
    refresh();
    try {
      localStorage.setItem("market", market.value);
    } catch {}
  };
  refresh();
}
let timer = 0;
function announce(message: string) {
  const note = document.querySelector("#notice")!;
  note.textContent = message;
  clearTimeout(timer);
  timer = window.setTimeout(() => (note.textContent = ""), 2300);
}
document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach(
  (b) =>
    (b.onclick = async () => {
      const link = b.dataset.copy === "link";
      const text = link ? location.origin + location.pathname : b.dataset.copy!;
      try {
        await navigator.clipboard.writeText(text);
        announce(link ? "Product link copied" : text + " copied");
      } catch {
        window.prompt("Copy this value", text);
      }
    }),
);
const results = document.querySelector<HTMLElement>("#results");
const input = results?.querySelector("input");
const sort = document.querySelector<HTMLSelectElement>("#sort");
const buttons = document.querySelectorAll<HTMLButtonElement>("[data-save]");
const cards = Array.from(
  results?.querySelectorAll<HTMLElement>("[data-item]") || [],
);
const filters = Array.from(
  document.querySelectorAll<HTMLAnchorElement>(".filters a:not(#clear)"),
);
const category = params.get("category");
const target = filters.find(
  (a) => category && a.pathname === "/category/" + category + "/",
);
if (target && location.pathname !== target.pathname) {
  params.delete("category");
  location.replace(target.pathname + "?" + params);
}
if (input) input.value = params.get("q") || "";
if (sort && params.get("sort") === "az") sort.value = "az";
function order() {
  const sorted = [...cards].sort((a, b) =>
    sort?.value === "az"
      ? a.dataset.name!.localeCompare(b.dataset.name!, "en")
      : b.dataset.added!.localeCompare(a.dataset.added!),
  );
  for (const card of sorted) card.parentElement!.append(card);
}
function render() {
  const count = document.querySelector("#count")!;
  count.textContent = saved.size ? String(saved.size) : "";
  count.closest("a")?.setAttribute("aria-label", "Saved finds, " + saved.size);
  buttons.forEach((b) => {
    const on = saved.has(b.dataset.save!);
    b.setAttribute("aria-pressed", String(on));
    const label = b.querySelector("span");
    if (label) label.textContent = on ? "Saved" : "Save find";
  });
  if (!results) return;
  const q = input?.value.trim() || "";
  const url = new URL(location.href);
  url.searchParams.delete("category");
  const share = new URLSearchParams();
  if (q) share.set("q", q);
  if (sort?.value === "az") share.set("sort", "az");
  for (const key of ["q", "sort"]) url.searchParams.delete(key);
  share.forEach((v, k) => url.searchParams.set(k, v));
  if (!target || location.pathname === target.pathname)
    history.replaceState(null, "", url);
  filters.forEach((a) => (a.search = share.toString()));
  let total = 0;
  for (const card of cards) {
    const id = card.dataset.item!;
    card.hidden =
      results.dataset.saved === "yes"
        ? !saved.has(id)
        : !matches(card.dataset.text!, q, id);
    if (!card.hidden) total++;
  }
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
if (sort)
  sort.onchange = () => {
    order();
    render();
  };
buttons.forEach(
  (b) =>
    (b.onclick = () => {
      const id = b.dataset.save!;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try {
        localStorage.setItem("saved", JSON.stringify([...saved]));
        announce(saved.has(id) ? "Find saved" : "Find removed");
      } catch {
        announce("Storage unavailable. Changes only last on this page.");
      }
      render();
      if (b.closest("[hidden]"))
        results
          ?.querySelector<HTMLElement>(
            "[data-item]:not([hidden]) button.save,#empty a",
          )
          ?.focus();
    }),
);
order();
render();
