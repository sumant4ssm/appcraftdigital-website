// CPU profile of a page load on a throttled phone-sized Chrome: where the
// main thread spends its time, by function (self time) and by long task.
// Usage: node profile.mjs <url> [cpuRate=4]
import puppeteer from 'puppeteer-core'

const url = process.argv[2]
const rate = Number(process.argv[3] ?? 4)
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage()
await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true })
const cdp = await page.createCDPSession()
await cdp.send('Emulation.setCPUThrottlingRate', { rate })
await cdp.send('Profiler.enable')
await cdp.send('Profiler.setSamplingInterval', { interval: 200 })
await page.evaluateOnNewDocument(() => {
  window.__long = []
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)])
  }).observe({ type: 'longtask', buffered: true })
})
await cdp.send('Profiler.start')
await page.goto(url, { waitUntil: 'load' })
await new Promise((r) => setTimeout(r, 6000))
const { profile } = await cdp.send('Profiler.stop')
const longTasks = await page.evaluate(() => window.__long)
const paints = await page.evaluate(() => performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]))
await browser.close()

// Self time per node, from sample deltas.
const self = new Map()
const byId = new Map(profile.nodes.map((n) => [n.id, n]))
profile.samples.forEach((id, i) => {
  const dt = (profile.timeDeltas[i + 1] ?? 0) / 1000
  self.set(id, (self.get(id) ?? 0) + dt)
})
// Total (inclusive) time per function, summing each node's subtree.
const parent = new Map()
for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id)
const keyOf = (n) => {
  const f = n.callFrame
  return `${f.functionName || '(anonymous)'} ${f.url.replace(/^https?:\/\/[^/]+/, '')}:${f.lineNumber + 1}`
}
const selfBy = new Map()
const totalBy = new Map()
for (const [id, t] of self) {
  const n = byId.get(id)
  selfBy.set(keyOf(n), (selfBy.get(keyOf(n)) ?? 0) + t)
  const seen = new Set()
  for (let cur = id; cur !== undefined; cur = parent.get(cur)) {
    const k = keyOf(byId.get(cur))
    if (!seen.has(k)) totalBy.set(k, (totalBy.get(k) ?? 0) + t)
    seen.add(k)
  }
}
const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${v.toFixed(0).padStart(6)} ms  ${k}`)
console.log(`paints: ${JSON.stringify(paints)}`)
console.log(`long tasks (start, ms): ${JSON.stringify(longTasks)}`)
console.log('--- self time')
console.log(top(selfBy, 25).join('\n'))
console.log('--- total time')
console.log(top(totalBy, 40).join('\n'))
