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
