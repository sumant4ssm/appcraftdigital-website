# AppCraft Digital website in look C (Vue + Vite + Vue Bits) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Owner's rule for this repo:** no Claude review rounds (no reviewer subagents, no per-task or whole-branch reviews). Review is offered to Codex at the end. Tests, builds and browser checks are still run.

**Goal:** Rebuild appcraftdigital.co.in as a Vue 3 site in look C, with the real Vue Bits components and pages made into finished HTML at build time. Every address that works today keeps working.

**Architecture:** vite-ssg renders one Vue Router route per page into `dist/<route>/index.html`. All page text comes from one apps list (`src/data/apps.ts`) plus per-app content files that a one-off script extracts from today's pages on `master`. Files that must not change live in `public/` and are copied out untouched. `scripts/check-site.mjs` compares the built `dist/` with `master` and is the site-wide test.

**Tech Stack:** Node 22, npm, Vite 8, Vue 3.5, Vue Router 5, vite-ssg 29 (with @unhead/vue 3), TypeScript, Vitest 5 + @vue/test-utils + happy-dom, node-html-parser (dev only, for extraction), @fontsource-variable/bricolage-grotesque.

**Spec:** `docs/superpowers/specs/2026-12-03-vue-bits-redesign-design.md` (approved 2026-12-03). Look reference: `docs/design/appcraft-c/AppCraft-C.dc.html` + `docs/design/appcraft-c/screens/`.

## Global Constraints

- Branch `redesign/vue-bits-c`. Never push to `master`, never change GitHub Pages settings: going live is the owner's (spec 5.9).
- Every address in the spec's section 3 table keeps working. Files marked "copied byte for byte" are moved with `git mv` into `public/` at the same path and never edited.
- No request to any other server from any page: no Google Fonts, no CDN, no analytics, no cookies. Fonts and images are files in the repo.
- Words: only from today's pages on `master` or from board C. Anything else goes on the list for the owner (Task 10).
- Colours (board C): background `#fbf7f1`, ink `#15131a`. Per app, accent / tint: AppLock Ultra `#b01d5a` / `#fde3ee`, Encrypted Gallery `#5a2fd0` / `#ece5ff`, Internet Velocity `#ad4306` / `#ffe7d8`; the fourth tint `#e2edff` is for the principles tiles. Font: Bricolage Grotesque (axes `opsz 12..96`, `wdth 75..100`, `wght 200..800`).
- Light only, no theme switch. `<meta name="theme-color" content="#fbf7f1">`, one tag.
- Old scroll extras are not rebuilt: side ruler, flying title, gliding wheel scroll, reading-progress line, "On this page" index, numbered section bars (spec section 7, call 2).
- Every section and feature `id` that exists on `master` exists in the new page, so old links with `#...` still land (e.g. `/#lineup`, `/applock-ultra/#intruder-selfie`).
- Text contrast at least 4.5:1 for body text on every tint. Real `<a>` links and `<button>`s, visible keyboard focus.
- Commit after every task, no AI attribution in messages; push the branch after every task.

## Review Focus

1. **Old deep links:** `/applock-ultra/#intruder-selfie`, `/#contact`, `/#lineup`, `/encrypted-gallery/#faq` must land on that spot, and a feature hash must open that feature. Pinned in Task 6 (hash test) and Task 8 (every `id` on `master` exists in `dist`).
2. **JavaScript off or slow:** every heading, feature name, feature detail, FAQ question and answer must be in the built HTML, not added by the browser. Pinned in Task 8 (`check-site` text checks).
3. **Touch screens with no hover:** the app cards must show in colour and the folders must open on tap, because there is no pointer. Pinned in Task 4 (`useHoverNone` test), Task 5 (cards and folders follow it) and Task 9 (mobile check).
4. **A 360 px wide phone:** no sideways scrolling on any page, menu reachable. Pinned in Task 9 (scrollWidth check on every page).
5. **Search typed oddly:** capitals, spaces around the word, no match, then "show all features". Pinned in Task 6 (`filterFeatures` tests and empty-state test).

---

## File structure

```
index.html                      Vite entry (replaces today's home page file)
package.json, package-lock.json, tsconfig.json, vite.config.ts, vitest.config.ts
public/                         copied byte for byte (git mv), plus public/assets/screens/*.webp
src/main.ts                     ViteSSG entry, routes
src/App.vue                     shell: skip link, header, <RouterView>, footer
src/data/types.ts               PageHead, Feature, AppContent, AppEntry
src/data/apps.ts                the apps list
src/data/home.ts                home page words (from board C)
src/data/countWord.ts           countWord()
src/content/*.json              extracted from master by scripts/extract-content.mjs
src/composables/usePageHead.ts  head tags from a PageHead
src/features/filterFeatures.ts  search and group filter (pure)
src/components/vue-bits/        the six Vue Bits components, ours from now on (+ README.md)
src/components/MountedOnly.vue  still fallback until mounted (only if Task 3 needs it)
src/components/site/            SiteHeader.vue, SiteFooter.vue, SkipLink.vue
src/components/home/            HeroSection, AppsSection, PrinciplesSection, PoliciesSection, ContactSection (.vue)
src/components/app/             AppHero, FeatureExplorer, PrivacySection, FaqSection, MoreApps, Breadcrumbs (.vue)
src/pages/                      HomePage.vue, AppPage.vue, NotFoundPage.vue
src/styles/                     tokens.css, base.css
scripts/extract-content.mjs     one-off: master pages -> src/content/*.json
scripts/fetch-vue-bits.mjs      registry -> src/components/vue-bits/<Name>.vue
scripts/check-site.mjs          dist vs master
scripts/finish-build.mjs        called from ssgOptions.onFinished: 404.html, sitemap.xml
tests/                          Vitest tests
.github/workflows/deploy.yml    build + deploy to Pages (used only after go-live)
```

---

### Task 1: Vite + Vue skeleton, kept files in `public/`, and the site check

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html` (new Vite entry), `src/main.ts`, `src/App.vue`, `src/pages/HomePage.vue` (placeholder `<main id="main"><h1>AppCraft Digital</h1></main>`), `scripts/check-site.mjs`
- Move (`git mv`, same relative path under `public/`): `CNAME`, `app-ads.txt`, `robots.txt`, `google94f6fcb52610b6b2.html`, the 12 files in `applock-ultra-legal/`, `encrypted-gallery-legal/`, `internet-velocity-legal/`, `my-professional-portfolio/index.html`, `sheetfox/privacy-policy.html`, `sheetfox/privacy-policy/index.html`, `assets/og/`, `assets/icons/`, `assets/brand/`, `assets/brand-icon.png`
- Copy: `docs/design/appcraft-c/screens/*.webp` → `public/assets/screens/`
- Delete: old `index.html` (its place becomes the Vite entry), `applock-ultra/index.html`, `encrypted-gallery/index.html`, `internet-velocity/index.html`, `404.html`, `sitemap.xml`, `assets/style.css`, `assets/site.js`, `assets/fonts/`
- Modify: `.gitignore` (add `node_modules/`, `dist/`)

**Interfaces:**
- Produces: `npm run build` → `dist/`; `npm test`; `npm run check` = `node scripts/check-site.mjs`; `npm run dev`; `npm run preview`.
- Produces: `scripts/check-site.mjs` exports nothing; runs checks in order, prints one line per failure, exits 1 on any failure. It reads `master` with `git show master:<path>` and `git ls-tree -r --name-only master`. Later tasks add check groups to this file.

- [ ] **Step 1: Write the check's first group, "copied"**

For every path in the list below, `dist/<path>` must exist and its bytes must equal `git show master:<path>` (compare as Buffers):
`CNAME`, `app-ads.txt`, `robots.txt`, `google94f6fcb52610b6b2.html`, every file under `applock-ultra-legal/`, `encrypted-gallery-legal/`, `internet-velocity-legal/`, `my-professional-portfolio/`, `sheetfox/`, `assets/og/`, `assets/icons/`, `assets/brand/`, and `assets/brand-icon.png`. Build the list from `git ls-tree` on `master` with those prefixes, so nothing is typed by hand.

- [ ] **Step 2: Run it before the skeleton exists**

Run: `node scripts/check-site.mjs`
Expected: FAIL, every copied path reported missing (no `dist/`).

- [ ] **Step 3: Create the skeleton**

`npm init` and install exactly: `vue@^3.5`, `vue-router@^5`, `vite-ssg@^29`, `@unhead/vue@^3` (the version vite-ssg 29 uses), `@fontsource-variable/bricolage-grotesque@^5`; dev: `vite@^8`, `@vitejs/plugin-vue`, `typescript`, `vue-tsc`, `vitest@^5`, `@vue/test-utils`, `happy-dom`, `node-html-parser`. Scripts: `"dev": "vite"`, `"build": "vue-tsc --noEmit && vite-ssg build"`, `"preview": "vite preview"`, `"test": "vitest run"`, `"check": "node scripts/check-site.mjs"`. `"engines": { "node": ">=22" }`.
`src/main.ts`: `export const createApp = ViteSSG(App, { routes })` with one route `{ path: '/', component: HomePage }`. `vite.config.ts`: `ssgOptions: { dirStyle: 'nested', formatting: 'none' }`. Then do the moves, copies and deletes listed above.

- [ ] **Step 4: Build and check**

Run: `npm run build && npm run check`
Expected: build writes `dist/index.html`; check prints no failures, exit 0.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "Set up Vue + Vite build; move kept files to public/ unchanged" && git push
```

> Task 2's extractor reads the old pages from `master` through git, so deleting them here loses nothing.

---

### Task 2: Page content extracted from `master`, and the apps list

**Files:**
- Create: `scripts/extract-content.mjs`, `src/content/applock-ultra.json`, `src/content/encrypted-gallery.json`, `src/content/internet-velocity.json`, `src/content/home-head.json`, `src/content/404.json`, `src/data/types.ts`, `src/data/apps.ts`, `src/data/home.ts`, `src/data/countWord.ts`
- Test: `tests/content.test.ts`, `tests/countWord.test.ts`

**Interfaces:**
- Produces (`src/data/types.ts`):
  - `PageHead { title: string; description: string; canonical: string; robots?: string; meta: { name?: string; property?: string; content: string }[]; jsonLd: unknown[] }`. `meta` holds every `<meta>` on master except `charset`, `viewport`, `description`, `robots`, `theme-color`.
  - `FeatureGroup { id: string; name: string }`
  - `Feature { id: string; group: string; name: string; summary: string; tags: string[]; detailsHtml: string }`. `id` = the panel's `id` on master (e.g. `lock-any-app`); `tags` from `.tier` spans in order (`"Premium"`, `"New in 2.0"`, `"Pro"`, `"Unlocks with ads"`); `detailsHtml` = the panel's inner HTML without its `.panel-group` paragraph and `<h3>`.
  - `AppContent { head: PageHead; hero: { status: string; nameHtml: string; tagline: string; facts: { term: string; value: string }[] }; features: { heading: string; introHtml: string; groups: FeatureGroup[]; items: Feature[] }; privacy: { heading: string; introHtml: string; rows: { term: string; html: string }[] }; faq: { heading: string; items: { q: string; aHtml: string }[] } }`
  - `AppEntry { id: string; name: string; playUrl: string; icon: string; accent: string; tint: string; kind: string; summary: string; chips: string[]; related: string; screenshots: { src: string; alt: string }[]; policyUrl: string; sitemap: { priority: string; changefreq: string }; content: AppContent }`
- Produces: `apps: AppEntry[]` (order: `applock-ultra`, `encrypted-gallery`, `internet-velocity`), `appById(id: string): AppEntry | undefined`, `countWord(n: number, opts?: { lower?: boolean }): string`, `home` (words of the home page, below).
- `apps.ts` imports only TypeScript and JSON (no `.vue`, no images), because `vite.config.ts` imports it for the sitemap (Task 8).

- [ ] **Step 1: Write the failing tests**

`tests/countWord.test.ts`:
```ts
expect(countWord(3)).toBe('Three')
expect(countWord(4)).toBe('Four')
expect(countWord(3, { lower: true })).toBe('three')
expect(countWord(10)).toBe('Ten')
expect(countWord(11)).toBe('11')
```
`tests/content.test.ts` (reads master with `execFileSync('git', ['show', 'master:<path>'])` and node-html-parser):
- `apps.map(a => a.id)` equals `['applock-ultra', 'encrypted-gallery', 'internet-velocity']`.
- For each app: `content.features.items.map(f => f.name)` equals the `.feature-tab b` texts on master in order; lengths 25 / 37 / 15.
- For each app: `content.features.items.map(f => f.id)` equals the `.feature-tab` `aria-controls` values on master.
- For each app: `content.faq.items.length` is 6 / 7 / 6 and each `q` equals master's `<summary>` text.
- For each app: `content.head.jsonLd` deep-equals the parsed `application/ld+json` blocks on master, in order.
- For each app: `content.head.title` and `description` equal master's.
- For each app: both `screenshots[].src` exist under `public/`, and `playUrl` equals master's Google Play link.
- `home-head.json`'s `jsonLd` deep-equals master `index.html`'s.

- [ ] **Step 2: Run them**

Run: `npx vitest run tests/countWord.test.ts tests/content.test.ts`
Expected: FAIL (modules missing).

- [ ] **Step 3: Write `scripts/extract-content.mjs` and run it once**

It reads `index.html`, `404.html` and the three app pages from `master` and writes the JSON files to the `types.ts` shapes. Word-for-word: copy text and inner HTML as master has them, trimmed of surrounding whitespace only. `404.json` holds `{ head, html }`, where `html` is the `<main>` inner HTML. Run: `node scripts/extract-content.mjs`.

- [ ] **Step 4: Write `countWord`, `apps.ts` and `home.ts`**

`apps.ts` values not in the JSON:
- `kind`, `summary`, `chips`: board C's card for that app.
- `screenshots`: board C's images with board C's `alt` texts. AppLock Ultra: `al-home.webp`, `al-lock.webp`. Encrypted Gallery: `eg-gallery.webp`, `eg-home.webp`. Internet Velocity: `iv-home.webp`, `iv-apps.webp`. All under `/assets/screens/`.
- `related`: the app's line in the "More from AppCraft Digital" lists on master, taken from another app's page.
- `policyUrl`: master's footer link, `https://sumant4ssm.github.io/<id>-legal/privacy-policy.html`.
- `sitemap`: `{ priority: '0.9', changefreq: 'monthly' }` for AppLock Ultra, `0.8` monthly for the other two (master's sitemap).

`home.ts` holds board C's home words. Anything that counts apps is a function of `n`:
- `chip(n)` → `` `${countWord(n)} free Android apps` ``.
- `appsHeadingHtml(n)` → `` `${countWord(n)} apps. One <em>promise</em>.` ``.
- `appsLead(n)` → board C's paragraph, with "All three" written as `` `All ${countWord(n, { lower: true })}` ``.
- Plus `titleLines` (the three headline lines), `lead`, the four principles `{ title, text }`, `policiesHeading`, `contact.idea` `{ heading, text, button }`, `contact.touch` `{ heading, text, button, email }`.

- [ ] **Step 5: Run the tests**

Run: `npx vitest run`
Expected: PASS.

- [ ] **Step 6: Commit and push**

```bash
git add -A && git commit -m "Extract page content from the current site; add the apps list" && git push
```

---

### Task 3: The six Vue Bits components in the repo

**Files:**
- Create: `scripts/fetch-vue-bits.mjs`, `src/components/vue-bits/{GooeyNav,GradientText,BounceCards,ChromaGrid,Folder,StarBorder}.vue`, `src/components/vue-bits/README.md`
- Create only if Step 4 needs it: `src/components/MountedOnly.vue`
- Test: `tests/vue-bits-ssr.test.ts`, `tests/chroma-grid-slot.test.ts`

**Interfaces:**
- Produces: the six components with the props read from the registry on 2026-12-03 (`GooeyNav` `items: { label, href }[]`, `activeIndex`, `colors`, `theme`; `GradientText` `colors`, `animationSpeed`; `BounceCards` `images: { src, alt }[]`, `containerWidth`, `containerHeight`, `cardSize`, `enableHover`, `transformStyles`; `ChromaGrid` `items: { image, title, subtitle, accent, alt }[]`, `columns`, `theme: 'light'`; `Folder` `items`, `label`, `color`, `openOn`; `StarBorder` `as`, `color`, `theme`).
- Produces (local change): `ChromaGrid` takes a scoped slot `#info="{ item, index }"`. When the slot is given, it replaces the `.chroma-info` block; the image pair and the spotlight stay. Cards render as `<article>` (no `url`), so the slot holds the links.
- Produces: `MountedOnly.vue` with `<slot>` and `<slot name="fallback">`. It renders the fallback during SSR and until `onMounted`. Only if needed.

- [ ] **Step 1: Write the failing tests**

`tests/vue-bits-ssr.test.ts` (`// @vitest-environment node`): for each of the six, `await renderToString(createSSRApp({ render: () => h(Comp, props) }))` with the props this site will pass does not throw. `GradientText`'s output contains its slot text `Lock your apps.`.
`tests/chroma-grid-slot.test.ts`: mount `ChromaGrid` with 2 items and an `#info` slot rendering `<h3>{{ item.title }}</h3><a href="/x/">More</a>`. Expect 2 `h3`, 2 `a[href="/x/"]`, 4 `img`, and no `.chroma-title`.

- [ ] **Step 2: Run them**

Run: `npx vitest run tests/vue-bits-ssr.test.ts tests/chroma-grid-slot.test.ts`
Expected: FAIL (components missing).

- [ ] **Step 3: Fetch the components**

`scripts/fetch-vue-bits.mjs <Name...>` fetches `https://vue-bits.dev/r/<Name>.json`. It refuses a body that isn't JSON: that site answers 200 with an HTML page for unknown names. It writes `files[0].content` to `src/components/vue-bits/<Name>.vue`. Run it for the six. Write `README.md`: source, date, licence as stated on vue-bits.dev, and "local changes" (the ChromaGrid slot).

- [ ] **Step 4: Add the ChromaGrid slot; run the tests**

Run: `npx vitest run tests/vue-bits-ssr.test.ts tests/chroma-grid-slot.test.ts`
Expected: PASS. If a component throws during SSR, don't edit its effect code. Create `MountedOnly.vue`, record in the README that this component is shown through `MountedOnly`, and change its SSR test to render it inside `MountedOnly` with a fallback.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "Add the six Vue Bits components used by look C" && git push
```

---

### Task 4: Site shell: colours, font, header, footer, head tags

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/components/site/SiteHeader.vue`, `src/components/site/SiteFooter.vue`, `src/components/site/SkipLink.vue`, `src/composables/usePageHead.ts`, `src/composables/useHoverNone.ts`
- Modify: `src/App.vue`, `src/main.ts` (import the font and styles)
- Test: `tests/shell.test.ts`, `tests/usePageHead.test.ts`, `tests/contrast.test.ts`, `tests/useHoverNone.test.ts`

**Interfaces:**
- Consumes: `apps`, `PageHead` (Task 2); `GooeyNav` (Task 3).
- Produces: `usePageHead(head: PageHead): void`. It sets `<title>`, `meta description`, `robots` when present, `link rel=canonical`, every `meta` entry, `meta theme-color #fbf7f1`, and one `script type=application/ld+json` per `jsonLd` item.
- Produces: `SiteHeader` prop `active: 'home' | 'apps'`. Menu items in order: Home `/`, Apps `/#apps`, Principles `/#approach`, Contact `/#contact` (board C's labels).
- Produces: CSS custom properties in `tokens.css`: `--bg`, `--ink`, `--ink-2` (board C's `.ink2` colour), and per app `--accent` / `--tint`, set on an element by `:style`.
- Produces: `useHoverNone(): Ref<boolean>`. It is `false` during SSR and until mounted, then follows `matchMedia('(hover: none)')`, including changes. Touch screens are where it is `true`.

- [ ] **Step 1: Write the failing tests**

`tests/shell.test.ts`:
- `SiteFooter` lists every app in `apps`: a link to `/<id>/` named `name`, and a link to `policyUrl`.
- Its contact link is `mailto:appcraftdigital@gmail.com`.
- With a fourth fake app pushed onto a copy of the list (pass the list as a prop that defaults to `apps`), it lists four.
- `SiteHeader` renders 4 links with the hrefs above. Below 720 px wide, a button with `aria-expanded` opens a plain list of the same 4 links (test the button toggling `aria-expanded` and the list's `hidden`).
- `SkipLink` is `<a href="#main">`.

`tests/contrast.test.ts`: a small WCAG contrast helper in the test file. These pairs are each at least 4.5:1:
- `--ink` on `--bg`;
- `--ink-2` on `--bg`;
- each app accent on its own tint;
- each app accent on `--bg`;
- `#ffffff` on `--ink` (the dark contact card).

Read the values from `tokens.css` and `apps`, so a later colour change is checked too.
`tests/useHoverNone.test.ts`: with `matchMedia` stubbed to match `(hover: none)`, the ref is `false` before mount and `true` after mount; firing the stub's `change` event to `false` flips it.
`tests/usePageHead.test.ts` (`// @vitest-environment node`): render a component calling `usePageHead(appById('applock-ultra')!.content.head)` with `createHead()` and `renderSSRHead`. Expect master's title, `<link rel="canonical" href="https://appcraftdigital.co.in/applock-ultra/">`, the `og:image` meta, and 3 `application/ld+json` scripts whose parsed JSON deep-equals `head.jsonLd`.

- [ ] **Step 2: Run them**

Run: `npx vitest run tests/shell.test.ts tests/usePageHead.test.ts`
Expected: FAIL.

- [ ] **Step 3: Build the shell**

Header: GooeyNav for wide screens, `theme` light, colours = the three app accents. Footer: board C's footer, with its "Apps" and "Privacy policies" columns built from `apps` and contact. Font: `import '@fontsource-variable/bricolage-grotesque/full.css'` (or the smallest file that carries the `opsz`, `wdth` and `wght` axes). `base.css` sets `font-family: 'Bricolage Grotesque Variable', system-ui, sans-serif`, the background and a visible `:focus-visible` ring.

- [ ] **Step 4: Run the tests**

Run: `npx vitest run`
Expected: PASS.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "Site shell in look C: colours, font, header, footer, head tags" && git push
```

---

### Task 5: Home page

**Files:**
- Create: `src/components/home/HeroSection.vue`, `AppsSection.vue`, `PrinciplesSection.vue`, `PoliciesSection.vue`, `ContactSection.vue`
- Modify: `src/pages/HomePage.vue`
- Test: `tests/home.test.ts`

**Interfaces:**
- Consumes: `apps`, `home`, `countWord` (Task 2); `GradientText`, `BounceCards`, `ChromaGrid` with `#info`, `Folder`, `StarBorder` (Task 3); `usePageHead` with `home-head.json` (Task 4).
- Produces: `HomePage` with an optional prop `list: AppEntry[] = apps`. It passes the list to every section, so tests can give it four apps.

- [ ] **Step 1: Write the failing test**

`tests/home.test.ts`:
- With `apps`: the text contains `Three free Android apps` and `Three apps. One promise.`; there is exactly one `h1`, and its text is `Lock your apps.Encrypt your photos.Watch your data.` once whitespace and `<br>` are dropped.
- With a fourth fake app: `Four free Android apps`, `Four apps. One promise.`, and 4 app cards.
- Each app card has a link to `playUrl` (`target="_blank"`, `rel` containing `noopener`) and a link to `/<id>/` whose text is `` `Explore ${features.items.length} features` ``.
- The policies section has one folder per app, and under each folder a plain `<a href={policyUrl}>`.
- Element ids `main`, `apps`, `lineup`, `approach` and `contact` exist (`lineup` sits on the card grid inside `#apps`).
- The "Suggest an app" link is `mailto:appcraftdigital@gmail.com?subject=App%20idea`.
- With `matchMedia` stubbed so that `(hover: none)` matches, the `ChromaGrid` gets `grayscale` `0` after mount and every `Folder` gets `openOn` `'click'`. Without the stub they get `1` and `'hover'`.

- [ ] **Step 2: Run it**

Run: `npx vitest run tests/home.test.ts`
Expected: FAIL.

- [ ] **Step 3: Build the sections from board C**

Sizes, spacing and order come from `docs/design/appcraft-c/AppCraft-C.dc.html`:
- headline 88 px / weight 800 on wide screens, scaled down with `clamp()` on phones;
- BounceCards with the screenshots of every app (two per app, up to the first 5 for wide screens, 3 on phones);
- ChromaGrid `theme="light"`, `columns` 3 on wide screens and 1 below 720 px, `grayscale` from `useHoverNone()` (0 on touch screens), one card per app laid out like board C's `cg-card` inside `#info`;
- the four principle tiles;
- one `Folder` per app, `openOn` `'hover'`, or `'click'` when `useHoverNone()` is true, `color` = the app accent;
- the dark contact card with `StarBorder as="a"`.

- [ ] **Step 4: Run the tests, then look at it**

Run: `npx vitest run`, then `npm run dev` and open `http://localhost:5173/` in the browser pane at 1440 px. Compare with board C side by side.
Expected: tests PASS; same order, colours and type as the board.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "Home page in look C" && git push
```

---

### Task 6: Feature list with search

**Files:**
- Create: `src/features/filterFeatures.ts`, `src/components/app/FeatureExplorer.vue`
- Test: `tests/filterFeatures.test.ts`, `tests/featureExplorer.test.ts`

**Interfaces:**
- Consumes: `Feature`, `FeatureGroup` (Task 2).
- Produces: `filterFeatures(items: Feature[], state: { group: string; query: string }): { visible: Feature[]; groupsShown: string[] }`. Rules, as `master`'s `assets/site.js` has them:
  - `group` is `'all'` or a group id;
  - `query` is trimmed and lower-cased, and an empty query matches everything;
  - a feature matches when `(name + ' ' + summary).toLowerCase()` contains the query;
  - `groupsShown` lists the group ids that have a visible feature, and is empty unless `group === 'all'`.
- Produces: `FeatureExplorer` props `{ groups: FeatureGroup[]; items: Feature[]; appName: string }`:
  - filter buttons "All N", then each group with its count;
  - a search box with placeholder `Search features` and `aria-label` `` `Search ${appName} features` ``;
  - each feature is a `button` with `aria-expanded` and `aria-controls={id}`, and its panel has `id={id}`;
  - from 900 px up, exactly one panel is always open; below that, the list works as an accordion;
  - opening a feature writes `#<id>` with `history.replaceState`, and loading or a `hashchange` with `#<id>` opens that feature;
  - ArrowUp, ArrowDown, Home and End move between visible features;
  - the empty state reads `No features match <q>…</q>. Try another word, or <button>show all features</button>.` (master's words), and its button clears the search and the group.
  - **SSR:** every feature's name, summary and panel content is in the server-rendered HTML.

- [ ] **Step 1: Write the failing tests**

`tests/filterFeatures.test.ts`, with AppLock Ultra's real items:
```ts
expect(filterFeatures(items, { group: 'all', query: '' }).visible).toHaveLength(25)
expect(filterFeatures(items, { group: 'all', query: '  SELFIE ' }).visible.map(f => f.id)).toEqual(['intruder-selfie'])
expect(filterFeatures(items, { group: 'intruders', query: '' }).groupsShown).toEqual([])
expect(filterFeatures(items, { group: 'all', query: 'zzzz' }).visible).toEqual([])
```
(Use the real `id` of the "Intruder selfie" feature from the JSON if it differs.)
`tests/featureExplorer.test.ts`:
- typing `zzzz` shows the empty state with `zzzz` in its `<q>`, and clicking its button shows all 25 again with the "All" filter pressed;
- mounting with `location.hash = '#intruder-selfie'` opens that panel (`aria-expanded="true"`);
- `renderToString` output contains every feature name and every panel's text.

- [ ] **Step 2: Run them**

Run: `npx vitest run tests/filterFeatures.test.ts tests/featureExplorer.test.ts`
Expected: FAIL.

- [ ] **Step 3: Write `filterFeatures` and `FeatureExplorer`**

Tags show as small pills in the app's accent: `Premium`, `Pro`, `New in 2.0`, `Unlocks with ads`. Panel content is rendered with `v-html` from `detailsHtml`. This is safe because it is our own text, extracted from our own pages.

- [ ] **Step 4: Run the tests**

Run: `npx vitest run`
Expected: PASS.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "Feature list with search and deep links" && git push
```

---

### Task 7: App pages

**Files:**
- Create: `src/pages/AppPage.vue`, `src/components/app/AppHero.vue`, `PrivacySection.vue`, `FaqSection.vue`, `MoreApps.vue`, `Breadcrumbs.vue`
- Modify: `src/main.ts` (one route per app, `path: '/<id>/'`, built from `apps`)
- Test: `tests/appPage.test.ts`

**Interfaces:**
- Consumes: `apps`, `appById`; `FeatureExplorer` (Task 6); `BounceCards` (Task 3); `usePageHead` (Task 4).
- Produces: `AppPage` prop `id: string`. The page sets `--accent` and `--tint` from the app.

- [ ] **Step 1: Write the failing test**

`tests/appPage.test.ts`, for each of the three apps:
- one `h1`, whose `innerHTML` equals `content.hero.nameHtml`;
- the Play link equals `playUrl`, and the "Explore all N features" link points to `#features`, with N = 25 / 37 / 15;
- every fact term and value is shown;
- `#features`, `#privacy` and `#faq` exist;
- each privacy row and FAQ question is shown, and the FAQ items are `<details>`;
- breadcrumbs read `Home` `/`, `Apps` `/#apps`, then the app name with `aria-current="page"`;
- "More from AppCraft Digital" lists every other app (name, `related` line, icon) and not this one.

- [ ] **Step 2: Run it**

Run: `npx vitest run tests/appPage.test.ts`
Expected: FAIL.

- [ ] **Step 3: Build the page**

Order as on master: breadcrumbs, hero (icon, status, name, tagline, Play button, "Explore all N features", facts, BounceCards with the app's two screenshots), features, privacy, FAQ, more apps. Look C: the hero sits on the app's `--tint`, with headings in Bricolage Grotesque 800.

- [ ] **Step 4: Run the tests and look at the pages**

Run: `npx vitest run`; then `npm run dev` and open `/applock-ultra/`, `/encrypted-gallery/` and `/internet-velocity/` at 1440 px.
Expected: PASS; each page in its own tint.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "App pages in look C" && git push
```

---

### Task 8: 404 page, sitemap, and the full site check

**Files:**
- Create: `src/pages/NotFoundPage.vue`, `scripts/finish-build.mjs`
- Modify: `src/main.ts` (route `/404`), `vite.config.ts` (`ssgOptions.onFinished` calls `finishBuild({ outDir: 'dist', apps })`), `scripts/check-site.mjs`
- Test: new check groups in `scripts/check-site.mjs`

**Interfaces:**
- Consumes: `apps` (the `sitemap` values), `404.json` (Task 2).
- Produces: `node scripts/check-site.mjs --site https://appcraftdigital.co.in` runs the same groups against a live site, fetching each path over HTTPS instead of reading `dist/`. It is for the check after going live (spec 5.10). Without `--site` it reads `dist/`.
- Produces: `finishBuild({ outDir, apps }): Promise<void>` in `scripts/finish-build.mjs`. It moves `dist/404/index.html` to `dist/404.html` and removes `dist/404/`. It also writes `dist/sitemap.xml`: home (`1.0`, `weekly`) and then each app in list order with its `sitemap` values, `lastmod` = the build date `YYYY-MM-DD`, using master's URL format `https://appcraftdigital.co.in/<id>/`.

- [ ] **Step 1: Add the failing check groups**

Add these groups to `scripts/check-site.mjs`:
- **pages**: `dist/index.html`, `dist/applock-ultra/index.html`, `dist/encrypted-gallery/index.html`, `dist/internet-velocity/index.html` and `dist/404.html` exist.
- **head**: for each page, the `<title>`, description, canonical, robots, every `og:*` and `twitter:*` meta, and the parsed JSON-LD equal master's.
- **ids**: every `id` attribute on master's page exists in the new page. Leave out ids that belonged only to the dropped extras, listed in the script with a comment naming the extra.
- **text**: for each app page, every feature name, every panel's text (whitespace collapsed), every FAQ question and answer, and every privacy row is in the built HTML (no JavaScript run).
- **404**: `dist/404.html` contains master's `/my-professional-portfolio/` redirect script, character for character.
- **sitemap**: its `<loc>`s equal `https://appcraftdigital.co.in/` plus the three app addresses, in order.
- **no outside calls**: no `src=` or `href=` in `dist/**/*.html` (apart from the copied files) points to a host other than `appcraftdigital.co.in`, `play.google.com`, `sumant4ssm.github.io`, `mailto:`, or the same-page `#…`, and no `.css`/`.js` in `dist/assets/` names another host in `url(` or `import`.

- [ ] **Step 2: Run the check**

Run: `npm run build && npm run check`
Expected: FAIL on the 404 and sitemap groups.

- [ ] **Step 3: Write `NotFoundPage` and `finish-build.mjs`**

The 404 page uses look C with master's words and links from `404.json`. Its redirect script goes into the head through `usePageHead`'s script list, or `useHead`, as a raw inline script.

- [ ] **Step 4: Run the check again**

Run: `npm run build && npm run check && npx vitest run`
Expected: all PASS.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "404 page, sitemap and the full site check" && git push
```

---

### Task 9: Phones and touch: look, fix, check

**Files:**
- Modify: whichever component a check below shows is wrong
- Create: `docs/checks/2026-12-03-phones.md` (results)

**Interfaces:**
- Consumes: the built site, served by `npm run build && npm run preview` (port 4173).

- [ ] **Step 1: Check every page at 360, 375 and 768 px wide**

Use the browser pane: `resize_window` with the mobile preset, then custom 360×780 and 768×1024. On each page, run `document.scrollingElement.scrollWidth <= innerWidth`.
Expected: `true` on all 5 pages at all 3 widths.

- [ ] **Step 2: Touch behaviour**

At the mobile preset (it emulates touch):
- the app cards show in colour without a pointer;
- a folder opens on tap, and its plain policy link works;
- the menu button opens the 4 links;
- BounceCards show 3 cards and spread on tap;
- the feature list works as an accordion, and the search filters.

- [ ] **Step 3: Reduced motion**

With Chrome DevTools' emulation of `prefers-reduced-motion: reduce` (the chrome-devtools MCP `emulate` tool, or Chrome by hand), load `/` and `/applock-ultra/`.
Expected: nothing moves; all text and links present.

- [ ] **Step 4: Fix what failed, re-run Steps 1-3, and record the results**

Record each page × width × result in `docs/checks/2026-12-03-phones.md`.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "Phone and touch layout checked and fixed" && git push
```

---

### Task 10: Publishing workflow, docs, text for the owner, speed

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`, `docs/site-text-for-approval.md`, `docs/checks/2026-12-03-lighthouse.md`
- Modify: `SEO-NOTES.md` (Part A: the site is now built with Vue + vite-ssg; sitemap made at build time)

**Interfaces:**
- Produces: the workflow runs on `push` to `master` and `workflow_dispatch`. Steps: `actions/checkout`, `actions/setup-node` (Node 22, npm cache), `npm ci`, `npm test`, `npm run build`, `git fetch origin master:master` (the check needs it, and is skipped on `master` itself, where it compares with itself), `actions/upload-pages-artifact` with `path: dist`, then `actions/deploy-pages` in the `github-pages` environment. Permissions: `pages: write`, `id-token: write`.

- [ ] **Step 1: Write the workflow, then prove the build from a clean copy**

Run, in a scratch folder: `git clone --branch redesign/vue-bits-c <repo> c && cd c && git fetch origin master:master && npm ci && npm test && npm run build && npm run check`
Expected: all PASS from a fresh clone, so it will pass on GitHub and on another computer.

- [ ] **Step 2: README**

Cover:
- how to build, preview and check;
- how to add an app: add its entry to `src/data/apps.ts`, run the extractor or write `src/content/<id>.json` by hand to the `types.ts` shape, add two 540×1200 WebP screenshots to `public/assets/screens/`, add its icon and share image to `public/assets/icons/` and `public/assets/og/`, and add its legal redirect folder to `public/` if it has one;
- the go-live steps from spec 5.9, in their order, with the undo, followed by `node scripts/check-site.mjs --site https://appcraftdigital.co.in` once the new site is live.

- [ ] **Step 3: Text for the owner**

`docs/site-text-for-approval.md` lists every word on the new site that isn't on master: page, place, and the exact text. That covers board C's new headings, any changed button or menu label, and the count headings with "Three" shown as generated. It goes to the owner before going live.

- [ ] **Step 4: Speed and accessibility, before and after**

Run Lighthouse (mobile) on the live `https://appcraftdigital.co.in/` and `/applock-ultra/`, then on the same pages served by `npm run preview`. Use `npx lighthouse <url> --preset=perf --form-factor=mobile --output=json` plus `--only-categories=accessibility`, or Chrome DevTools' Lighthouse panel. Record the scores, LCP, CLS and total transfer size in `docs/checks/2026-12-03-lighthouse.md`.
Expected: performance and accessibility no worse than live, and CLS ≤ 0.1. If not, fix and re-measure.
Then paste each built app page's HTML (`dist/<id>/index.html`) into Google's Rich Results Test, using its "Code" tab, and record the results in the same file.
Expected: `SoftwareApplication`, `FAQPage` and `BreadcrumbList` are valid on all three, as they are on the live pages today.

- [ ] **Step 5: Commit and push**

```bash
git add -A && git commit -m "Publishing workflow, README, text list and Lighthouse results" && git push
```

After Task 10: offer the owner a Codex review of `master..redesign/vue-bits-c`, and show them `docs/site-text-for-approval.md`. Going live is the owner's decision (spec 5.9).
