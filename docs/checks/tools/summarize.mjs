// Median of the Lighthouse runs per page: scores, LCP, CLS, TBT, transfer size.
// Usage: node summarize.mjs <folder of runs, named <page>-<n>.json> (default ./out/)
import { readdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const dir = process.argv[2] ? pathToFileURL(`${process.argv[2].replace(/[\\/]+$/, '')}/`) : new URL('./out/', import.meta.url)
const runs = {}
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const key = f.replace(/-\d+\.json$/, '')
  const r = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
  const a = r.audits
  ;(runs[key] ??= []).push({
    perf: Math.round(r.categories.performance.score * 100),
    a11y: Math.round(r.categories.accessibility.score * 100),
    fcp: a['first-contentful-paint'].numericValue,
    lcp: a['largest-contentful-paint'].numericValue,
    cls: a['cumulative-layout-shift'].numericValue,
    tbt: a['total-blocking-time'].numericValue,
    si: a['speed-index'].numericValue,
    kb: a['total-byte-weight'].numericValue / 1024,
    lcpEl: a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? '',
    a11yFails: Object.values(a)
      .filter((x) => r.categories.accessibility.auditRefs.some((ref) => ref.id === x.id && ref.weight > 0) && x.score === 0)
      .map((x) => x.id),
  })
}
const median = (xs) => [...xs].sort((p, q) => p - q)[Math.floor(xs.length / 2)]
for (const [key, list] of Object.entries(runs).sort()) {
  const m = (k) => median(list.map((x) => x[k]))
  console.log(
    `${key.padEnd(10)} runs=${list.length} perf=${m('perf')} (${list.map((x) => x.perf).join('/')}) a11y=${m('a11y')} ` +
      `FCP=${(m('fcp') / 1000).toFixed(1)}s LCP=${(m('lcp') / 1000).toFixed(1)}s CLS=${m('cls').toFixed(3)} ` +
      `TBT=${Math.round(m('tbt'))}ms SI=${(m('si') / 1000).toFixed(1)}s transfer=${Math.round(m('kb'))}KB`,
  )
  console.log(`           LCP element: ${list[0].lcpEl.slice(0, 120)}`)
  console.log(`           a11y failures: ${[...new Set(list.flatMap((x) => x.a11yFails))].join(', ') || 'none'}`)
}
