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
