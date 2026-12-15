# Glad I Got It

Static Astro 7 with TypeScript, locally served fonts, Lucide icons, native HTML and a small browser module. No accounts, database, server functions or paid API. Product JSON is validated during the build. Category, product and article routes are generated from the same lists as the sitemap. Filtering runs on the current page, which keeps operations simple for a small catalogue. Revisit a static search index and pagination if page weight grows.

## Run and release

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. With an empty products array this shows eight fictional development examples. All dev pages are noindex. Never expose a development server as production. Run `npm test` for type checking, a production build and static checks. Use `npm run preview` to serve dist. The pinned checker pair avoids a conversion error with the newer language server. Overrides keep the CSS selector parser and YAML tooling patched. Recheck overrides on upstream updates.

For Cloudflare Pages, connect curatedcommercehq/gladigotit-website after review. Select the reviewed production branch, repository root, Node 24, build command `npm run build`, output `dist`. Set SITE_URL only in production to the final HTTPS origin with no subpath. Without it the build intentionally blocks indexing, omits canonical links and emits an empty sitemap. Keep preview deployments unindexed. Verify the Pages response headers from public/_headers, the 404 response, robots.txt, sitemap.xml and social images on the deployed origin. Astro preview does not emulate Pages headers. Never commit account credentials.

### Owner checklist before publishing

* The supplied original is preserved in brand/original.png. Header and favicon exports trim the outer margin without stretching the mark. The sharing card uses that mark. Hero and guide images are AI-generated editorial illustrations, not product evidence. Review the three original articles, byline and dates. Keep rights records for all new assets.
* Review src/Info.astro, including the affiliate notice, terms, privacy, email retention, applicable Canadian and US requirements and Amazon program terms. Update practices and text together. Remove draft notices and update the exclusions in Layout and sitemap only when approved. No legal review has occurred.
* Verify Amazon program enrolment, website and social properties, marketplace listings and tracking in both accounts. No OneLink assumption. Check each destination manually before publication and on a schedule. Add verified profile links only in src/affiliate.ts using the https www host for each service.
* Verify mobile navigation, keyboard focus, search with JavaScript enabled, save/remove, campaign links, and confirm no draft paths or assets appear. Submit the sitemap after launch. Cloudflare configuration, domain registration and live analytics are external.

## Product contract

Edit src/products.json as a JSON array. A draft needs only a unique permanent id matching GIG- followed by at least three digits, a unique lower-case hyphenated slug and status equal to draft. Never recycle IDs or change a published slug without a permanent internal redirect. The Zod contract in src/catalog.ts enforces the following for status published.

| Fields | Format |
|---|---|
| name, short, description, problem | Nonempty plain text for title, summary, full explanation and problem solved |
| category | Key in src/categories.json. Empty categories stay hidden. Optional icons live in Icon.astro |
| benefits, limitations, keywords | Nonempty arrays of nonempty strings |
| suitable, unsuitable | Audience phrases following “Best for” and “Less suitable for” |
| image, license, provenance, alt | Root path to approved WebP, AVIF, JPG or PNG in public, a rights record reference, source and descriptive alt text. Optimize before committing. Every public file ships, so keep drafts and private paperwork outside public |
| featured, added, verified | Boolean and two ISO calendar dates for first addition and last owner check |
| CA, US | Each null or an object containing asin and url. At least one market required. US may also include campaigns keyed by instagram, pinterest or tiktok with complete approved URLs |

The validator accepts only HTTPS amazon.ca or amazon.com with optional www, a /dp/ path matching the ten-character uppercase alphanumeric ASIN and a single tag query matching the configured market and source. Short links and extra parameters fail closed. Obtain approved direct links from Associates. The site never constructs shopping links or verifies rights, availability, ASIN ownership or commissions remotely. Traffic sources are allowlisted and saved for the tab. Unrecognized sources resolve to website. Missing campaign links retain the approved default URL. Social deep links use /finds/{slug}/ or /finds/?q={id}&utm_source=instagram. Search accepts IDs with or without the hyphen.

Edit src/guides.json for new guides, comparisons, organization advice or problem-solving articles. Copy the existing structure. Set type, title, description, slug, topic, author, published and updated dates, image and alt. Sections are heading and paragraph pairs. Use links containing slug and title for other guides and related containing published product IDs. Only published entries generate pages. Plain text is escaped. No arbitrary HTML from rows is rendered.

## Measurement and automation

No analytics service is active. The browser saves only product IDs and the selected marketplace in local storage and the source in session storage. Search terms appear in URLs and may appear in infrastructure logs. The affiliate_click window event carries event, id, category, market and source only. It is local to the page, excludes the search query and has no receiver by default. It measures link activation, not orders. No cookies are set by site code.

To enable optional Cloudflare Web Analytics, review privacy and consent first. Use the Pages dashboard integration and allow https://static.cloudflareinsights.com in script-src and the documented beacon endpoint under connect-src in public/_headers. Verify actual requests and update the privacy page before rollout. Web Analytics page views do not automatically collect custom events. For outbound counts, a future listener can send only the five allowlisted fields to a same-origin aggregation endpoint with no cookies, durable identifiers or raw logs. Review infrastructure IP processing and quotas first.

For Sheets and n8n, use one row per permanent ID, separate columns for each marketplace, JSON arrays for lists and ISO dates. Keep research notes, evidence, rights expirations and reviewer identity private. Queue candidate rows as drafts. Require human approval of claims, image permissions and links. Export approved fields to a branch, compare IDs against history, run npm ci and npm test, inspect the diff and preview, then merge for Pages deployment. Reject duplicates, flag stale links for review and revert a bad batch via Git. Do not scrape Amazon. Schedule a daily exception digest and compare aggregate clicks by source and market with authorized Associates reports. No synchronization, reporting or scheduled tasks run yet.

## MVP publishing notes

Set recentLimit in src/home.json to zero to hide Recently added. It skips the three featured slots to avoid duplicate cards. Supply optional specifications as a string-to-string object with verified facts only. Reject generic, illustrative and unlicensed photography during editorial approval. File and metadata checks cannot verify rights or visual accuracy.

The catalogue accepts q, category (slug), and sort=az. Category links use canonical category paths. An exact ID query is exclusive. Guide topics connect to matching categories or you can specify product IDs via related. Reading time uses 200 words per minute. Both approved marketplaces work without JavaScript, and the enhanced selector remembers a preference when both exist. Development controls are disabled previews with no external destinations.

### Release gate

1. Confirm the approved brand exports and review the original guides, dates, legal drafts and tracking disclosures.
2. Verify each product image, rights record, specifications, verification date, regional links and tracking IDs. Test real approved links on both markets before launch.
3. Set SITE_URL for production only. Run npm ci and npm test. Check previews for noindex, fixture exclusion and mobile keyboard access.
4. Review the static output and Cloudflare headers. Obtain owner approval before merging or deploying. Test the live domain, sitemap, canonical URLs and social cards after release.
