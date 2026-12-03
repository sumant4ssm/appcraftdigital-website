# AppCraft Digital website: look C, rebuilt with Vue + Vite and Vue Bits

Date: 2026-12-03. Status: approved by the owner on 2026-12-03 ("Approve, plan it").
Plan: `docs/superpowers/plans/2026-12-03-vue-bits-redesign.md`.
Branch: `redesign/vue-bits-c`. The live site (branch `master`) does not change
until the owner says it may go live.

## 1. What and why

appcraftdigital.co.in is the company site for the owner's Android apps
(AppLock Ultra, Encrypted Gallery, Internet Velocity). Today it is hand-written
HTML, CSS and one script, served by GitHub Pages straight from `master`.

The owner wants it rebuilt in look **C, "Bright and playful"**, with animations
from **Vue Bits** (vue-bits.dev, the Vue version of React Bits). The look is
board "AppCraft · C · Bright and playful" on the mock canvas:
https://claude.ai/artifact/TubxLKhFBWxJUkanbgWHTf (page "AppCraft Digital").
A copy of the board and its screenshots is in `docs/design/appcraft-c/`.

Why C (owner, 2026-12-03): more apps are coming. In C, a new app is one more
card in a grid that wraps and one more privacy-policy folder. Look B (one
full-screen section per app) gets longer with every app.

Success looks like this:
- the site looks and moves like board C, on computers and phones;
- every address that works today still works and shows the same thing;
- Google still reads every word, title and structured-data block as today;
- adding an app means adding one entry to one list, plus its pictures.

## 2. Goals, non-goals, anti-goals

**Goals**
- Home page, the three app pages and the 404 page in look C.
- Real Vue Bits components where board C uses them: GooeyNav (top menu),
  GradientText (home headline), BounceCards (screenshots), ChromaGrid (app
  cards), Folder (privacy policies), StarBorder ("Suggest an app" button).
- One list of apps (`src/data/apps.ts`) that every place listing apps reads:
  the home cards, the screenshots, the folders, the menu, the footer, "More
  from AppCraft Digital" on app pages, the sitemap and the structured data.
- Pages turned into finished HTML when the site is built, so they read without
  JavaScript and Google sees the full text.

**Non-goals**
- The portfolio site (the next project, after this one).
- New words, features or sections beyond what board C shows (section 6 lists
  every new or changed piece of text).
- The privacy policies themselves: they live in their own repos
  (`sumant4ssm.github.io/<app>-legal/`); this site only links to them and keeps
  its redirect pages to them.
- The Sheetfox privacy page: kept exactly as it is.

**Anti-goals** (failure even if everything else works)
- Any address that works today stops working or shows something else. Google
  Play listings and app-ads.txt checks depend on them.
- Google sees an empty page that only fills in after JavaScript runs.
- The site gets slow on a mid-range phone, or the page jumps while it loads.
- The site starts calling other servers: no Google Fonts, no analytics, no
  trackers, no cookies. Today it calls none, and the apps' promise is privacy.
- Animation that can't be turned off: visitors who ask their device for less
  motion get the still version.

## 3. Constraints (from the project as it is)

- **Hosting:** GitHub Pages, custom domain `appcraftdigital.co.in` (also
  `www.`), HTTPS enforced, custom 404 page. Pages builds today from `master`,
  folder `/` ("legacy" build). Checked with the GitHub API on 2026-12-03.
- **Addresses that must keep working** (all files in the repo today):

  | Address | What it is | How it is kept |
  |---|---|---|
  | `/` and `/index.html` | home | rebuilt in look C |
  | `/applock-ultra/`, `/encrypted-gallery/`, `/internet-velocity/` | app pages | rebuilt in look C, same words |
  | `/404.html` | not-found page, incl. its script that sends old `/my-professional-portfolio/...` addresses to the portfolio | rebuilt in look C, script kept |
  | `/applock-ultra-legal/`, `/encrypted-gallery-legal/`, `/internet-velocity-legal/` (each `index.html`, `privacy-policy.html`, `support.html`, `terms.html`) | 12 redirect pages to the policies on `sumant4ssm.github.io` | copied byte for byte |
  | `/my-professional-portfolio/` | redirect to the portfolio | copied byte for byte |
  | `/sheetfox/privacy-policy.html` and `/sheetfox/privacy-policy/` | Sheetfox privacy policy (a full page) | copied byte for byte |
  | `/app-ads.txt`, `/robots.txt`, `/CNAME`, `/google94f6fcb52610b6b2.html` | ad-network file, crawler file, domain, Google Search Console check | copied byte for byte |
  | `/assets/og/*.png`, `/assets/icons/*.png`, `/assets/brand/*.png`, `/assets/brand-icon.png` | share images, app icons, logo | copied byte for byte (other sites and old shares may link them) |
  | `/sitemap.xml` | sitemap | made at build time from the apps list |
  | `/assets/style.css`, `/assets/site.js`, `/assets/fonts/*` | today's styling and script | no longer used; see section 7 |

- **Search:** today's work in `SEO-NOTES.md` stays: one `<h1>` per page,
  titles and descriptions, canonical links, Open Graph and Twitter tags,
  JSON-LD (`Organization` + `WebSite` on the home page; `SoftwareApplication`,
  `FAQPage` and `BreadcrumbList` on each app page), breadcrumbs, internal links.
  Same text, same values.
- **No outside calls:** fonts are files in the repo.

## 4. Approaches considered

1. **Vue 3 + Vite, pages made into finished HTML at build time (picked by the
   owner, 2026-12-03: "Yes, Vue + Vite").** Real Vue Bits components; one apps
   list; the unchanged files go into Vite's `public/` folder and come out
   untouched. Cost: the site needs a build step, and a GitHub Action publishes
   it instead of Pages serving `master` directly.
2. **Keep plain HTML and copy each effect by hand** in plain JavaScript and
   CSS. Hosting stays as it is, but it isn't Vue Bits (only hand-made copies of
   the effects), and each new app means editing several pages by hand.
   Rejected: the point is Vue Bits.
3. **Vue only on the home page.** Rejected: two setups in one small site.

## 5. The design

### 5.1 Build and structure
- Vue 3 + Vite + TypeScript (the Vue Bits components are written in
  TypeScript), npm, Node 22 (the version on the owner's computer: 22.23.4).
- Pages made into finished HTML with **vite-ssg** (Vue Router; one route per
  page). Trailing-slash addresses as today: the build writes
  `applock-ultra/index.html` and so on.
- Vue Bits components added with the shadcn command
  (`npx shadcn@latest add https://vue-bits.dev/r/<Name>.json`). Their code lands
  in the repo (e.g. `src/components/vue-bits/`) and is ours from then on: no
  runtime package to update. All six need nothing besides Vue (checked
  2026-12-03). Some touch `window`/`document`; where that would break the
  build-time render, the component only starts in the browser, and the built
  HTML holds a still version of the same size, so nothing jumps when it starts.
- Everything in section 3's table marked "copied byte for byte" lives in
  `public/` with the same path.

### 5.2 The apps list
`src/data/apps.ts` holds, per app: id and address (`applock-ultra`), name,
Play Store link, icon, accent colour and soft tint (from board C: AppLock
`#b01d5a` / `#fde3ee`, Encrypted Gallery `#5a2fd0` / `#ece5ff`, Internet
Velocity `#ad4306` / `#ffe7d8`), one-line summary, screenshots, privacy-policy
link, share image, and the page content (features, FAQ, privacy section,
structured data). Order in the list = order on the site.

Headings that count the apps ("Three apps · Android · No account", "Three apps.
One promise.", board C's "Three free Android apps") take the number from the
list, written as a word, so a fourth app makes them read "Four" on its own.

### 5.3 Home page (as board C)
Top to bottom: GooeyNav menu; GradientText headline "Lock your apps. / Encrypt
your photos. / Watch your data." with the app colours flowing through;
BounceCards with app screenshots (they bounce in; hovering one spreads them);
ChromaGrid of app cards (grey until the pointer brings the colour back, each
card links to its app page and to Google Play); the four principle tiles;
"Privacy policies, one per app." with one Folder per app (opening on hover,
each links to that app's policy, the same links as today's footer); the dark
contact card with the StarBorder "Suggest an app" button (the `mailto:` with
subject "App idea", as today) and "Email us"; footer.

### 5.4 App pages
The words, sections and order of today's app pages, in look C: an app header
in the app's own tint (icon, name, Google Play button, two or three
screenshots as BounceCards); the feature list **with its search box and
expandable rows, working as today** (Premium and "New in 2.0" tags kept);
"Privacy, ads and permissions"; the FAQ (`<details>` rows); "More from
AppCraft Digital" from the apps list; footer. Breadcrumbs and all structured
data as today.

### 5.5 404 page
Look C, today's words and links, and today's script that sends
`/my-professional-portfolio/...` addresses to the portfolio.

### 5.6 Phones and touch
Board C is drawn for computers only, so these are design calls (section 7):
- Below about 720 px the GooeyNav becomes a menu button that opens a plain
  list of links.
- ChromaGrid cards stack in one column; on touch screens (no pointer to bring
  the colour back) they show in full colour.
- BounceCards show three screenshots, smaller; a tap spreads them.
- Folders open on tap; under each folder the policy is also a plain link, so
  it is never hidden behind the animation.

### 5.7 Motion and accessibility
- With "reduce motion" on, nothing moves: every component shows its finished,
  still state.
- Without JavaScript, every page is fully readable and every link works.
- Real links and buttons, visible keyboard focus, text contrast at least WCAG
  AA (4.5:1 for body text) on every tint.

### 5.8 Fonts and files
- Bricolage Grotesque (board C's font) as a self-hosted variable font file
  (e.g. from the `@fontsource-variable/bricolage-grotesque` package, SIL Open
  Font License). Only the weights and widths used.
- Screenshots: the six real ones used on board C (two per app), already in
  `docs/design/appcraft-c/screens/` as 540×1200 WebP; the build uses those.
  A new app brings its own two.
- Vite fingerprints the new CSS/JS file names, so the old `?v=` query strings go.

### 5.9 Publishing
- A GitHub Actions workflow builds the site on every push to `master` and
  publishes it to GitHub Pages (`actions/deploy-pages`).
- Going live needs two steps on GitHub that change the live site, in this
  order, and only when the owner says:
  1. in the repo's Settings › Pages, switch "Source" from "Deploy from a
     branch" to "GitHub Actions" (the custom domain and HTTPS stay; the site
     already published keeps being served until the next deployment);
  2. merge `redesign/vue-bits-c` into `master`, which runs the workflow and
     publishes the new site.
  The order matters: merged while Pages still serves `master` as it is, the
  live site would show the raw source folder (no finished pages) until the
  switch. The builder confirms on GitHub's documentation that step 1 keeps the
  old site up.
- To undo: revert the merge on `master` and switch "Source" back to "Deploy
  from a branch" (`master`, `/`).
- Before going live, the owner checks the built site on this computer
  (`npm run build` + `npm run preview`).

### 5.10 Checks before going live
- A script fetches every address in section 3's table from the built site and
  checks: it exists, the copied files are byte for byte the same as on
  `master`, and the rebuilt pages keep their `<title>`, description, canonical
  link, Open Graph tags and JSON-LD (compared with today's pages).
- Google's Rich Results Test on each app page (FAQ and SoftwareApplication
  still valid).
- Lighthouse on the home page and one app page, mobile: no worse than today's
  pages for performance and accessibility. Today's numbers are measured
  first, so the comparison is real.
- After going live: the same address script against appcraftdigital.co.in.

## 6. Words

Every word comes from today's site or board C. New or changed text, shown to
the owner word for word before going live:
- "Three free Android apps" (board C, home): the number comes from the list.
- "Privacy policies, one per app." (board C, home).
- "Have an idea for the next one?" and "Suggest an app" (board C, contact card).
- Any menu or button label that changes from today's, listed when the pages
  are built.

## 7. Calls I made (for the owner to check)

1. **No dark mode.** Look C is built on light tints, and both C boards are
   light only. Today's light/dark switch goes.
2. **Today's scroll extras go:** the side ruler with the flying title, the
   gliding mouse-wheel scrolling and the reading-progress line. They belong to
   today's look, board C doesn't use them, and the gliding wheel overrides how
   the visitor's own scrolling works.
3. **Phone and touch behaviour** as in 5.6 (board C has no phone layout).
4. **Feature search on app pages kept**, restyled.
5. **Old `/assets/style.css`, `/assets/site.js` and `/assets/fonts/` are not
   kept.** Nothing outside this site should load them; if a page in another
   repo does, it is found in the address check and the file comes back.
6. **Fonts self-hosted**, no Google Fonts, to keep the site calling no other
   server.
7. **vite-ssg** for the build-time HTML.

## 8. Known limits

- The home headline names what the three apps do ("Lock your apps. Encrypt
  your photos. Watch your data."). When a fourth app comes, the owner rewrites
  it; it can't follow the list by itself.
- Visitors with JavaScript off see the still versions of the animations.

## 9. Left to the builder

File and folder layout, component names, breakpoints, exact animation timings
within the look of board C, how the still versions are made, the address-check
script, and the workflow file's details.
