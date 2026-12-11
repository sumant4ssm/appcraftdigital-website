# appcraftdigital.co.in

The AppCraft Digital website: a home page, one page per app, and a 404 page.
Built with Vue 3 + Vite, turned into plain HTML pages at build time by
vite-ssg, so every word is in the page before any script runs. Animations are
Vue Bits components (`src/components/vue-bits/`). GitHub Pages serves the
built pages.

Design: `docs/superpowers/specs/2026-12-03-vue-bits-redesign-design.md`.

## Build, preview, check

Needs Node 22 or newer.

```sh
npm ci              # install, exactly as package-lock.json says
npm run dev         # work on the site at http://localhost:5173
npm test            # the tests
npm run build       # the finished site in dist/
npm run preview     # serve dist/ at http://localhost:4173
npm run check       # compare dist/ with the old site (after a build)
```

`npm run build` also writes `dist/404.html` and `dist/sitemap.xml` (from the
apps list, with today's date).

## Where things are

| What | Where |
|---|---|
| The apps, in the order the site shows them | `src/data/apps.ts` |
| Each app page's words (features, privacy, questions, head tags) | `src/content/<id>.json` |
| Home page words | `src/data/home.ts`, `src/content/home-head.json` |
| 404 page words | `src/data/notFound.ts`, `src/content/404.json` |
| Pages | `src/pages/` |
| Files served as they are (legal redirects, portfolio, Sheetfox, icons, share images, screenshots) | `public/` |
| Publishing | `.github/workflows/deploy.yml` |

## Add an app

1. Write its page's words in `src/content/<id>.json`, in the shape of
   `AppContent` in `src/data/types.ts`. Start from a copy of an existing app's
   file. The head needs the canonical address
   `https://appcraftdigital.co.in/<id>/` and the structured data
   (`SoftwareApplication`, `FAQPage`, `BreadcrumbList`). The extractor
   (`scripts/extract-content.mjs`) only reads the old site's three pages, so a
   new app is written by hand.
2. Add its entry to `src/data/apps.ts`, where you want it in the order: name,
   Google Play link, colours, card words, screenshots, privacy policy link and
   sitemap settings, as the other entries have them.
3. Add its files to `public/`:
   - two screenshots, 540×1200 WebP, in `public/assets/screens/`;
   - its icon in `public/assets/icons/<id>.png`;
   - its share image (1200×630) in `public/assets/og/<id>.png`;
   - a legal redirect folder `public/<id>-legal/`, only if old links to one
     exist (see `public/applock-ultra-legal/`).
4. The app's page, its card, its folder, its document links, the sitemap, the
   grids (`src/data/grid.ts`: rows of three, four apps two by two) and the
   counts ("Four free Android apps") follow from the list. An app whose
   documents aren't the usual three next to its policy lists them in
   `documents` (Sheetfox: only its privacy policy, on this site).
   Words that name the apps are written by hand: the headline and the apps
   intro in `src/data/home.ts`, the principles if they stop being true for
   every app, and the home description and share texts in
   `src/content/home-head.json`. `scripts/check-site.mjs` compares the
   home head with the old site, except what `CHANGED_HEAD` names.
   `tests/home.test.ts` checks today's count ("Four free Android apps"):
   change it there.
5. Show the owner every new word before it is published.
6. `npm test`, `npm run build`, `npm run preview`, and look at the pages.

## Publishing

Every push runs `.github/workflows/deploy.yml` on GitHub: install, tests,
build, and the no-outside-calls check (`npm run check:privacy`: no page loads
anything from another server). On `master` it then publishes `dist/` to GitHub
Pages. On any other
branch it publishes nothing; on the redesign branch `redesign/vue-bits-c` it
also compares the built site with the old site. Only `master` may publish (the `github-pages` environment's rule).

## Going live (once)

Today the live site is the old hand-written one, published from `master` by
"Deploy from a branch". Going live takes two steps on GitHub, in this order,
one right after the other:

1. In the repo's **Settings › Pages › Build and deployment › Source**, choose
   **GitHub Actions** (skip the workflow templates GitHub offers: the site has
   its own). The custom domain `appcraftdigital.co.in` and Enforce HTTPS are
   settings and stay.
2. Merge this branch into `master` with a merge commit, and push:

   ```sh
   git checkout master
   git pull
   git merge --no-ff redesign/vue-bits-c -m "New site: Vue + Vite, look C"
   git push
   ```

   The push runs the workflow, which publishes the new site in about two
   minutes (the repo's **Actions** tab, "Build and publish the site").

The order matters. Merged first, "Deploy from a branch" would publish the raw
source folder of `master` (no finished pages) until the switch.

Will the old site stay up between the two steps? GitHub's documentation
doesn't say. The site served today is already a deployment of the
`github-pages` environment (made by GitHub's built-in "pages-build-deployment"
workflow), and the switch only changes what makes the next deployment, so it
should stay up. Doing step 2 right after step 1 keeps any gap to the two
minutes of the first build either way.

Then, once the new pages show (GitHub's cache may take up to 10 minutes):

```sh
node scripts/check-site.mjs --site https://appcraftdigital.co.in
```

It should end with "all checks passed". (Run before going live, its "apps"
group fails for Sheetfox, which the live site doesn't have yet: that's expected.)

If `master` changes before going live (a privacy policy edited there, say),
merge `master` into this branch first and set `OLD_SITE` in
`scripts/old-site.mjs` to `master`'s new last commit, so the checks compare
with the latest old site.

### Undo

1. Revert the merge commit on `master`, and push:

   ```sh
   git checkout master
   git revert -m 1 <merge commit> --no-edit
   git push
   ```

   This also removes the workflow, so nothing is published by this push; the
   new site stays up until step 2.
2. In **Settings › Pages › Source**, choose **Deploy from a branch**,
   branch `master`, folder `/ (root)`. GitHub publishes the old site from
   `master` again. If no build starts within a few minutes, push any commit
   to `master`.

Not the other way round: switched back first, "Deploy from a branch" would
publish the Vue source folder.

## Checks that compare with the old site

The old site is the last commit of the hand-written pages, named in
`scripts/old-site.mjs` (`OLD_SITE`) by its commit, so it stays readable after
the merge. Two checks compare with it, to prove the move lost nothing:

- `tests/migration/`: every feature, question, head tag and policy link of the
  three app pages, and the 404 page's portfolio redirect;
- `scripts/check-site.mjs`: the built site (or the live one with `--site`)
  against the old site: files copied byte for byte, pages, head tags, ids for
  old `#links`, words, the 404 page, the sitemap's addresses, every app in
  today's list (its page and its sitemap entry), and no calls to other
  servers. What changed on purpose is named in the script (`CHANGED_HEAD`,
  `REWORDED`).

`npm run check` runs both. `npm test` leaves them out, and the workflow runs
them only on the redesign branch `redesign/vue-bits-c`: after going live, a
branch that changes an app's words or adds an app differs from the old site
on purpose, and that must not fail it. They
need the whole git history (a shallow clone lacks the old site's commit).
