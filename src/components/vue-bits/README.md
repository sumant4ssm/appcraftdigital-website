# Vue Bits components

Six components from [Vue Bits](https://vue-bits.dev), copied on 2026-12-03 from
its registry (`https://vue-bits.dev/r/<Name>.json`, the `files[0].content` of
each) with `node scripts/fetch-vue-bits.mjs <Name...>`:

| Component | Used for |
|---|---|
| `GooeyNav.vue` | the header menu |
| `GradientText.vue` | the home page headline |
| `BounceCards.vue` | the app screenshots in the home page hero |
| `ChromaGrid.vue` | the app cards (grey until the pointer is near; in colour on touch screens) |
| `Folder.vue` | the privacy policy folders |
| `StarBorder.vue` | the "Suggest an app" button |

None of them needs another npm package. All six render on the server as they
are (`tests/vue-bits-ssr.test.ts`), so no `MountedOnly` wrapper is used.

## Licence

MIT + Commons Clause, copyright (c) 2025 David Haz: the full text is in
[`LICENSE.md`](LICENSE.md) next to the components, as the licence asks. It
allows using the components as part of a website, including a commercial one,
but not selling or redistributing the components themselves (alone, in a
bundle, a template or a port). Keep them inside this site.

## Local changes

These copies are ours now. Re-fetching a component overwrites it, so redo the
changes below afterwards (and run `npm test`).

- `ChromaGrid.vue`: a scoped slot `#info="{ item, index }"`. When given, it
  replaces the built-in `.chroma-info` text block; the image pair, the spotlight
  and the rims stay. Cards without `url` render as `<article>`, so the links go
  in the slot. Test: `tests/chroma-grid-slot.test.ts`.
- `StarBorder.vue`: `inheritAttrs: false` and the attributes passed on by hand
  to the element it renders. Upstream renders through an inner function
  component, which Vue gives only `class`, `style` and listeners, so an `href`
  on `as="a"` was dropped. Test: `tests/star-border-attrs.test.ts`.
- `Folder.vue`: `parseColor` reads hex and `rgb()` colours directly
  (`directColor`). Upstream drew each colour on a canvas and read the pixel
  back: on the server (no canvas) every folder got the fallback blue, and in
  the browser it took about 0.8 s of a phone's main thread. Other CSS colours
  still go through a canvas's `fillStyle`. Test: `tests/vue-bits-ssr.test.ts`
  ("Folder, in its own colour").
- `Folder.vue`, keyboard: in `openOn: 'hover'` mode a click still does
  nothing, but Enter and Space open the folder (`toggle(true)`; the template
  calls `toggle()` so the click event isn't taken for a key). Upstream ignored
  both, so keyboard users never reached the papers. A held key's repeats are
  ignored (only the first press toggles). Test:
  `tests/folder-keyboard.test.ts`.
- `Folder.vue`, reduced motion: the engine's `integrate` jumps every spring to
  its target (upstream only took the bounce out, so the folders still glided
  open).
- `BounceCards.vue`, reduced motion: the whole pose jumps (upstream snapped
  only the scale, so a hover still slid and turned the cards).
- `BounceCards.vue`, hit test: uses each card's laid-out width and height
  (`offsetWidth`/`offsetHeight`) instead of a `cardSize` square; this site's
  cards are 9:20, so taps on the top or bottom of a screenshot were missed.
  The motion and hit-test changes are checked in a real browser (Codex
  review 1, `docs/checks/2026-12-11-codex-review-1.md`).
- `GooeyNav.vue`: the effect starts once the browser is idle
  (`requestIdleCallback`, at most 1.5 s; `setTimeout` 200 ms where there is
  none), not in `onMounted` itself. Upstream built the WebGL surface and
  measured the menu inside the mount, about 1.7 s of a 4x-slowed phone's main
  thread before the page could first appear. Until it starts, the menu shows
  as built (current link in ink, no pill). Test: `tests/gooey-nav-start.test.ts`.
