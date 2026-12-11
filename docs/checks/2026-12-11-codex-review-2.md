# Codex review 2 (2026-12-11): the fixes from review 1

Codex plugin 1.0.6, standard review of `3196df4..cc35402` (the fixes for
review 1). About 4.5 minutes. Codex's summary: "The patch removes
privacy-check coverage from regular feature branches and introduces routing,
HTML-checking, and keyboard edge cases." (It could not run the tests in its
sandbox; here they pass, 164/164.)

Stopping rule: stop when a round finds nothing that affects real visitors.

| # | Codex | Checked | Who meets it, how often, what they see | New? | Verdict |
|---|---|---|---|---|---|
| 1 | P2 the workflow now skips the whole site check off the redesign branch, including "no outside calls" | Yes: one condition gates all of `npm run check` | After launch, a change that adds a stylesheet, font or image from another server would reach visitors unnoticed (the site promises no cookies and no outside calls) | New (review 1's point 5 fix) | Fix: run the no-outside-calls check after every build (master too, before publishing); only the old-site comparisons stay on the redesign branch |
| 2 | P3 `/INDEX.HTML` and `/applock-ultra/index.html/` (capitals, extra slash) get GitHub's 404 page, then the app shows the home or app page | Yes: Vue Router ignores case and a trailing slash by default | Nobody types these; if someone did, they'd see the page they meant | New | Known limit |
| 3 | P3 the new resource scan stops at a `>` inside a quoted attribute, so `<img alt="Speeds > 50" src="https://...">` in page text would slip past | Yes: the pattern `[^>]*?` | Nobody today; it weakens the no-outside-calls guard (the old pattern found such a `src`) | New | Fix: read `src`/`href` with the HTML parser the script already uses |
| 4 | P3 holding Enter or Space on a folder opens and closes it again and again (key repeat) | Yes: no `event.repeat` check | Keyboard users who hold the key a moment; the folder ends up open or closed by chance | New | Fix: ignore repeats |

Recommended: fix 1, 3 and 4; write 2 down as a known limit. The owner decides.

## Done (owner: "As recommended")

- **1** `.github/workflows/deploy.yml`: a "No outside calls" step
  (`npm run check:privacy`, i.e. `check-site.mjs --privacy`) after every
  build, on every branch and on master before publishing; the old-site
  comparison stays on the redesign branch. New `tests/workflow.test.ts`
  (failed before; a planted branch condition on the step fails it).
- **3** `scripts/check-site.mjs`: page attributes are read with the HTML
  parser; the CSS and JS scan (`url()`, `import()`) now also requires this
  site (it used the links' allow-list, the same weakness). Planted
  `<img alt="Speeds > 50 Mbps" src="https://play.google.com/...">` and a CSS
  `url(https://play.google.com/...)` both passed before and fail now.
- **4** `Folder.vue`: a held key's repeats are ignored. Test in
  `tests/folder-keyboard.test.ts` (failed before).

Known limit (point 2): `/INDEX.HTML` or `/<app>/index.html/` (capitals, an
extra slash) get GitHub's 404 page and then the page they meant, as the router
ignores case and a trailing slash. Nobody types these, and they end on the
right page.
