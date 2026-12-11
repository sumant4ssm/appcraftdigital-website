# Speed and accessibility: the new site against the live one

Plan Task 10's check: the new site (branch `redesign/vue-bits-c`) must be no
worse than the live appcraftdigital.co.in for performance and accessibility,
with layout shift (CLS) at most 0.1. First measured on 2026-12-03 (it failed,
so the causes were found and fixed), measured again on 2026-12-11 after the
fixes and the design pass. How to repeat it: [tools/README.md](tools/README.md).

**Result: passes.** Speed score 94-96 against 71-80, accessibility 100 against
92-93, CLS 0-0.006. One sub-measure, the time to first paint, is worse in
Lighthouse's simulation; see "First paint" below.

## How it was measured

- Lighthouse 13.7.0, phone settings (412 px, slowed network and 4x CPU),
  performance and accessibility, 3 runs per page, the median shown. Pages: the
  home page and the AppLock Ultra page (the other two app pages share its
  layout).
- The new site was built (`npm run build`) and served on this PC with
  `vite preview`; the live site from GitHub Pages.
- This PC runs Kaspersky, which injects a 188-192 KB script into web pages. On
  2026-12-11 it injected it into the local (http) pages only, not into the live
  (https) site, and Lighthouse counted it as 1.5-2.0 s of blocking. So the new
  site was also measured with that address blocked
  (`--blocked-url-patterns='*kaspersky-labs.com*'`); those are the fair numbers.

## 2026-12-03: before the fixes (failed)

| Page | Speed | Accessibility | First paint | Largest content | CLS | Blocking (TBT) | Transfer |
|---|---|---|---|---|---|---|---|
| live home | 72 | 92 | 2.7 s | 6.8 s | 0.020 | 0 ms | 1340 KB |
| live AppLock Ultra | 72 | 93 | 2.6 s | 6.8 s | 0.003 | 0 ms | 1057 KB |
| new home | 66 | 100 | 3.5 s | 6.8 s | 0 | 345 ms | 1619 KB |
| new AppLock Ultra | 65 | 100 | 3.5 s | 6.3 s | 0 | 359 ms | 1508 KB |

(Kaspersky's script was on every page that day, live and local alike.)

## What was slow, and the fixes

Found with CPU profiles of a page load in a phone-sized Chrome with the CPU
slowed 4x (`tools/profile.mjs`):

1. **The browser drew every page twice.** The pages are built as HTML, but
   vite-ssg's `hydration` setting is off by default, so the browser threw the
   built page away and rendered it again from scratch. Fixed in `src/main.ts`
   (`{ hydration: true }`). `tests/hydration.test.ts` checks that every page
   (home, each app, 404, an unknown address) on a mouse screen, a touch screen
   and with reduced motion is taken over with no mismatch; in real Chrome the
   built page's elements are now kept (they were replaced before).
2. **The privacy folders read their colour back from a canvas**, about 0.8 s,
   and the built pages had every folder in the fallback blue. Fixed in
   `Folder.vue` (colours read directly; `tests/vue-bits-ssr.test.ts`).
3. **The gooey menu built its WebGL surface and measured the menu inside the
   start-up**, about 1.7 s before the page could first appear (Chrome without a
   graphics card draws WebGL in software, which makes this larger than on a
   phone, but it blocked the first paint everywhere). It now starts once the
   browser is idle (`GooeyNav.vue`, `tests/gooey-nav-start.test.ts`); until
   then the menu shows as built, without its pill.

Effect on the 4x-slowed home page load: the main thread's block before the
first paint went from 2.7 s to 0.65-0.74 s; the menu's effect now starts in a
separate step after the page is up.

## 2026-12-11: after the fixes and the design pass

With Kaspersky's script blocked on the local pages (the fair comparison; the
live site didn't get it):

| Page | Speed | Accessibility | First paint | Largest content | CLS | Blocking (TBT) | Transfer |
|---|---|---|---|---|---|---|---|
| live home | 80 (73/80/81) | 92 | 1.2 s | 5.2 s | 0 | 119 ms | 1144 KB |
| live AppLock Ultra | 71 (71/59/76) | 93 | 0.9 s | 5.2 s | 0 | 393 ms | 846 KB |
| new home | **94** (97/87/94) | **100** | 2.1 s | **2.1 s** | 0.006 | 157 ms | 1430 KB |
| new AppLock Ultra | **96** (97/96/94) | **100** | 2.2 s | **2.2 s** | 0 | 70 ms | 1016 KB |

With Kaspersky's script left in (the local pages only): new home 86, new
AppLock Ultra 87, first paint and largest content 2.9-3.1 s.

The live site's accessibility misses: text contrast (`color-contrast`) and
links without a name (`link-name`). The new site has none.

## First paint

In the simulated runs above the new site paints first at 2.1-2.2 s against the
live site's 0.9-1.2 s. That is how Lighthouse's simulation treats a page
served from the same PC: the script arrives instantly, Chrome runs the app's
start-up before its first paint, and the simulation then adds the script's
slow-network download to the first paint. On a real slow connection the text
paints while the script is still on its way.

Checked with Lighthouse's other method, real network and CPU throttling
(`--throttling-method=devtools`, Kaspersky's script blocked, 2 runs each):

| Page | Speed | First paint | Largest content | CLS | Blocking (TBT) |
|---|---|---|---|---|---|
| live home | 87 | 2.3 s | 3.6 s | 0.056 | 59 ms |
| live AppLock Ultra | 92 | 2.0 s | 3.1 s | 0.019 | 109 ms |
| new home | 91 | **1.9 s** | **1.9 s** | 0.006 | 332 ms |
| new AppLock Ultra | 91 | **2.0 s** | **2.0 s** | 0 | 332 ms |

So with real throttling the new site paints first as early or earlier, and
shows its largest content 1.1-1.7 s sooner. Its blocking time is higher (the
menu's effect starting after the page is up, and Vue taking the page over):
the page answers a tap about a third of a second later while it starts.

## Structured data (rich results)

Google's Rich Results Test now asks to sign in, so the three built pages'
structured data (`SoftwareApplication`, `BreadcrumbList`, `FAQPage`) went
through Schema.org's validator instead: 0 errors and 0 warnings on all three
(2026-12-03). `npm run check` also proves the JSON-LD equal to the live pages'.
Google may want `aggregateRating` or `review` on `SoftwareApplication` for its
app rich result; the live site doesn't have them either. Running the Rich
Results Test signed in is left to the owner.
