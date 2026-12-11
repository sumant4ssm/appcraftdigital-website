# Codex review 1 (2026-12-11): the whole redesign branch

Codex plugin 1.0.6, standard review of `redesign/vue-bits-c` against the old
site's commit `93195bc` (the whole branch, never reviewed before), at `5274105`.
Took about 6.5 minutes. Codex's summary: "The static migration checks pass, but
the built JavaScript turns existing explicit index.html URLs into 404 pages
after hydration. The patch also leaves mobile navigation unusable without
JavaScript and fails to honor reduced motion for several interactive effects."

Stopping rule for review rounds (the owner's): stop when a round finds nothing
that affects real visitors in real use; theoretical points become known limits.

| # | Codex | Checked | Who meets it, how often, what they see | New? | Verdict |
|---|---|---|---|---|---|
| 1 | P1 `/index.html` and `/<app>/index.html` become "This page doesn't exist" once the script runs | Reproduced in Chrome (built page right, then the 404 text) | Anyone with an old `index.html` link or bookmark; the spec lists `/index.html` as an address that must keep working | New (catch-all route + client rendering) | Fix: the two addresses as aliases of their pages |
| 2 | P2 phone menu does nothing until the script runs (or without it) | Code: links `hidden`, button needs Vue | Phone visitors tapping Menu in the first second or two on a slow connection; visitors without JavaScript | New | Fix: a native disclosure (`<details>`) that opens without the script |
| 3 | P2 keyboard can't open the privacy folders on screens with a mouse | Code: `toggle()` returns early in hover mode | Keyboard users on a computer: Terms of service and Support can't be reached from the home page folders (only the privacy policy link) | New | Fix: Enter/Space open the folder in any mode |
| 4 | P2 reduced motion still moves the fan on hover and animates the folders | Code: only the fan's scale snaps; the folder spring is only damped | Visitors who asked their phone or computer for less motion | New | Fix: snap to the final pose with reduced motion |
| 5 | P2 after going live, the old-site check fails any branch that changes app text or adds an app | Workflow runs `npm run check` on every branch but `master` | The owner's own future changes (not visitors) | New | Fix: run the old-site check only on the redesign branch |
| 6 | P3 without JavaScript the screenshot fan stays invisible | Code: cards start at `scale(0)` until the script | Visitors with JavaScript off (well under 1%); search engines run the script | New | Known limit (fixing it means reworking the copied component's start-up; the space is kept, alt text is there) |
| 7 | P3 on phones, taps near the top or bottom of a screenshot don't spread the fan | Code: tap area is a square of the card's width, cards are 9:20 | Phone visitors who tap the fan, most taps outside the middle third | New | Fix: use the card's real height |
| 8 | P3 a missing address under an app (`/applock-ultra/xyz`) shows that app's footer and "Apps" as current on the 404 page | Reproduced in Chrome | Rare mistyped links; looks inconsistent, nothing breaks | New | Fix: take the app from the matched page, not the address's start (same change as 1) |
| 9 | P3 Escape in the phone menu doesn't put focus back on the Menu button | Code: Escape only closes | Keyboard users on narrow screens | New | Fix with 2 |
| 10 | P3 the "no outside calls" check allows Play Store hosts for loaded resources too, not just links | Code: one allow-list for `href` and `src` | Nobody today (no such resource); it guards the site's no-cookies, no-outside-calls promise | New | Fix: allow outside hosts for links only (cheap, protects that promise) |

Recommended: fix 1-5 and 7-10; write 6 down as a known limit. The owner decides.

## Done (owner: "As recommended")

Points 1-5 and 7-10 fixed, each shown failing first:

- **1, 8** `src/routes.ts`: `/index.html` and `/<id>/index.html` are aliases of
  their pages (vite-ssg builds only the main paths, so no extra files), and
  each page says which it is (`meta`), which `App.vue` reads instead of the
  address's start. Tests: `tests/routes.test.ts`, `tests/hydration.test.ts`
  (22 failed before). Chrome: `/index.html` and `/applock-ultra/index.html`
  keep their page; `/applock-ultra/nonexistent` is a plain 404 page.
- **2, 9** `SiteHeader.vue`: the phone menu is a `<details>` disclosure
  (opens without the script; checked in Chrome with JavaScript off and on),
  a dropdown under the header; Escape closes it and puts focus back on Menu; a
  chosen link closes it; `id="site-menu"` kept (the old-site check caught its
  loss). Test: `tests/shell.test.ts`.
- **3** `Folder.vue`: Enter and Space open a folder in hover mode; a click
  still doesn't. Test: `tests/folder-keyboard.test.ts`; a planted
  `@click="toggle"` (the click event taken for a key) fails it.
- **4** `BounceCards.vue`, `Folder.vue`: with reduced motion everything jumps
  to its end pose. Chrome, reduced motion: fan 60 and folder 59 in-between
  poses before, 0 and 0 after; without it both still glide.
- **5** `.github/workflows/deploy.yml`: the old-site comparison runs on
  `redesign/vue-bits-c` only (README updated).
- **7** `BounceCards.vue`: the hit test uses the card's own size. Chrome at
  390 px: pointing 40% of its height above the middle of a 132x293 px
  screenshot did nothing before and spreads the fan now; far above it still
  doesn't.
- **10** `scripts/check-site.mjs`: links may go to Google Play and the
  policies; what the browser loads by itself must come from this site. A
  planted `<img src="https://play.google.com/...">` passed before and fails now.

Known limit (point 6): with JavaScript off, the screenshot fans stay empty (the
phones start at size 0 and grow in once the script runs). The space is kept and
the screenshots' descriptions are in the page; fixing it means reworking the
copied component's start-up for well under 1% of visitors.

Checked after the fixes: `npm test` 164/164, build, `npm run check` all
groups ok, no page wider than the screen at 17 widths x 5 pages.
