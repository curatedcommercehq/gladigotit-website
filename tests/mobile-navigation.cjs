// Optional browser regression test against a running Astro preview.
// With playwright-core available locally or via NODE_PATH and a Chromium executable:
// CHROMIUM_PATH=/path/to/chromium PREVIEW_URL=http://localhost:4321 node --test tests/mobile-navigation.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const origin = process.env.PREVIEW_URL || "http://localhost:4321";

test("mobile navigation keeps keyboard focus visible", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  for (const width of [320, 390, 768, 999]) {
    await t.test(String(width), async () => {
      const page = await browser.newPage({ viewport: { width, height: 568 } });
      await page.goto(new URL("/finds/", origin).href);
      const toggle = page.locator("#toggle");
      const menu = page.locator("#nav");
      const press = (key) => page.keyboard.press(key);
      const check = async (selector, expanded) => {
        assert.equal(
          await toggle.getAttribute("aria-expanded"),
          String(expanded),
        );
        assert.equal(await menu.isVisible(), expanded);
        const focus = page.locator(":focus");
        assert(
          await focus.evaluate((el, s) => el.matches(s), selector),
          selector,
        );
        assert(
          await focus.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return el.contains(
              document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
            );
          }),
          "obscured focus on " + selector,
        );
      };
      await toggle.focus();
      await press("Enter");
      await check("#toggle", true);
      await press("Tab");
      await check("#nav a", true);
      await press("Shift+Tab");
      await check("#toggle", true);
      await press("Shift+Tab");
      await check(".brand", false);
      await press("Tab");
      await press("Space");
      await press("Tab");
      await press("Escape");
      await check("#toggle", false);
      await press("Enter");
      await press("Enter");
      await check("#toggle", false);
      await press("Enter");
      for (const link of await menu.locator(":is(a, summary):visible").all()) {
        await press("Tab");
        assert(await link.evaluate((el) => el === document.activeElement));
      }
      await press("Tab");
      await check(".saved", false);
      await press("Tab");
      await check("input[type=search]", false);
      await press("Tab");
      await check("form button", false);
      await page.close();
    });
  }
});
