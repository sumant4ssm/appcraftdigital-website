import type { AppEntry } from './types'

/** Each app's three documents, as master's app-page footers linked them. */
export const LEGAL_DOCS = [
  { title: 'Privacy policy', file: 'privacy-policy.html' },
  { title: 'Terms of service', file: 'terms.html' },
  { title: 'Support', file: 'support.html' },
] as const

/** The app's documents, next to its privacy policy. */
export function legalLinks(app: AppEntry): { title: string; href: string }[] {
  if (app.documents) return app.documents
  const base = app.policyUrl.replace(/privacy-policy\.html$/, '')
  return LEGAL_DOCS.map((d) => ({ title: d.title, href: base + d.file }))
}
