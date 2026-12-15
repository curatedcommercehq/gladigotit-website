import { defineConfig } from "astro/config";
const site = process.env.SITE_URL;
export default defineConfig({
  site,
  devToolbar: { enabled: false },
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
});
