import type { Feature } from '../data/types'

export interface FilterState {
  /** 'all', or a group id. */
  group: string
  /** The search box's words, as typed. */
  query: string
}

export interface FilterResult {
  visible: Feature[]
  /** Group ids that still have a visible feature; empty unless every group is listed. */
  groupsShown: string[]
}

/**
 * The feature list's search and category rules, as master's assets/site.js had
 * them. The words are trimmed and lower-cased; a feature matches when its title
 * (name and tag labels, as master's `<b>` held both) or its one-line summary
 * contains them.
 */
export function filterFeatures(items: Feature[], state: FilterState): FilterResult {
  const query = state.query.trim().toLowerCase()
  const visible = items.filter((f) => {
    if (state.group !== 'all' && f.group !== state.group) return false
    if (!query) return true
    return [f.name, ...f.tags, f.summary].join(' ').toLowerCase().includes(query)
  })
  const groupsShown =
    state.group === 'all' ? [...new Set(visible.map((f) => f.group))] : []
  return { visible, groupsShown }
}
