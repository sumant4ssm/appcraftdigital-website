import { useHead, type ResolvableMeta } from '@unhead/vue'
import type { PageHead } from '../data/types'

/** Look C is light only: one theme-color for every page. */
export const THEME_COLOR = '#fbf7f1'

type Meta = { name?: string; property?: string; content: string }

/** Writes a page's <head> tags, as master had them, plus the one theme-color. */
export function usePageHead(head: PageHead): void {
  const meta: Meta[] = [
    { name: 'description', content: head.description },
    ...(head.robots ? [{ name: 'robots', content: head.robots }] : []),
    { name: 'theme-color', content: THEME_COLOR },
    ...head.meta,
  ]
  useHead({
    title: head.title,
    // unhead's types list only the names it knows (not og:site_name or
    // og:image:alt, which master uses); it writes any name or property.
    meta: meta as unknown as ResolvableMeta[],
    link: head.canonical ? [{ rel: 'canonical', href: head.canonical }] : [],
    script: head.jsonLd.map((data) => ({ type: 'application/ld+json', innerHTML: JSON.stringify(data) })),
  })
}
