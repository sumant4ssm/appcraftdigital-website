# Speed-check tools

Used for `docs/checks/2026-12-03-lighthouse.md`. They are not part of the site
and need packages the site doesn't have, so run them from a separate folder:

```sh
mkdir lh && cd lh && npm init -y && npm i lighthouse@13.7.0   # brings puppeteer-core too
```

- **Lighthouse, 3 runs per page** (mobile, simulated throttling, performance +
  accessibility), one JSON per run named `<page>-<n>.json`:
  `npx lighthouse <url> --form-factor=mobile --only-categories=performance,accessibility --output=json --output-path=out/<page>-<n>.json --chrome-flags="--headless=new"`
- **Medians per page:** `node summarize.mjs out` (scores, FCP, LCP, CLS, TBT,
  transfer size, the LCP element and failed accessibility checks).
- **Where the main thread goes:** `node profile.mjs <url> 4` loads the page in
  a phone-sized Chrome with the CPU slowed 4x and prints paints, long tasks and
  the functions with the most time. Profile an unminified build to see names:
  build a copy of the repo with `build: { minify: false }` in `vite.config.ts`.

Both scripts expect Google Chrome at
`C:/Program Files/Google/Chrome/Application/chrome.exe` (profile.mjs); change
the path on another computer. Antivirus that injects scripts into pages (this
PC's Kaspersky adds 188 KB to every page) affects live and local alike.
