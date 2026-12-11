// Shapes of the site's words. src/content/*.json (extracted from `master`)
// follow these; src/data/apps.ts adds what each app card needs.

export interface PageHead {
  title: string
  description: string
  canonical: string
  robots?: string
  /** Every <meta> on master except charset, viewport, description, robots, theme-color. */
  meta: { name?: string; property?: string; content: string }[]
  jsonLd: unknown[]
}

export interface FeatureGroup {
  id: string
  name: string
}

export interface Feature {
  /** The panel id on master, e.g. "lock-any-app"; old links use it as #hash. */
  id: string
  group: string
  name: string
  summary: string
  /** "Premium", "New in 2.0", "Pro", "Unlocks with ads", in master's order. */
  tags: string[]
  detailsHtml: string
}

export interface AppContent {
  head: PageHead
  hero: { status: string; nameHtml: string; tagline: string; facts: { term: string; value: string }[] }
  features: { heading: string; introHtml: string; groups: FeatureGroup[]; items: Feature[] }
  privacy: { heading: string; introHtml: string; rows: { term: string; html: string }[] }
  faq: { heading: string; items: { q: string; aHtml: string }[] }
}

export interface AppEntry {
  id: string
  name: string
  playUrl: string
  icon: string
  accent: string
  tint: string
  /** Board C's card line, e.g. "App locker · Free · Premium". */
  kind: string
  summary: string
  chips: string[]
  /** The app's line in "More from AppCraft Digital". */
  related: string
  screenshots: { src: string; alt: string }[]
  policyUrl: string
  /** The app's documents when they aren't the usual three next to its policy
   *  (Sheetfox has only a privacy policy, on this site). */
  documents?: { title: string; href: string }[]
  sitemap: { priority: string; changefreq: string }
  content: AppContent
}
