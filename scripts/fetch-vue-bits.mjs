// Copies Vue Bits components from the vue-bits.dev registry into
// src/components/vue-bits/. Run once per component; the copies are ours from
// then on (local changes are listed in that folder's README.md).
// Usage: node scripts/fetch-vue-bits.mjs ChromaGrid Folder ...
import { mkdirSync, writeFileSync } from 'node:fs'

const OUT = 'src/components/vue-bits'
const names = process.argv.slice(2)
if (names.length === 0) {
  console.error('usage: node scripts/fetch-vue-bits.mjs <Name...>')
  process.exit(2)
}

mkdirSync(OUT, { recursive: true })
let failed = false
for (const name of names) {
  const url = `https://vue-bits.dev/r/${name}.json`
  const res = await fetch(url)
  const body = await res.text()
  let entry
  try {
    // The site answers 200 with an HTML page for unknown names: only JSON counts.
    entry = JSON.parse(body)
  } catch {
    console.error(`${name}: ${url} did not answer with JSON (HTTP ${res.status}); is the name right?`)
    failed = true
    continue
  }
  const file = entry.files?.[0]
  if (!res.ok || !file?.content) {
    console.error(`${name}: no component source in ${url} (HTTP ${res.status})`)
    failed = true
    continue
  }
  writeFileSync(`${OUT}/${name}.vue`, file.content.endsWith('\n') ? file.content : file.content + '\n')
  const deps = [...(entry.dependencies ?? []), ...(entry.devDependencies ?? [])]
  const reg = entry.registryDependencies ?? []
  console.log(`${name}: written (${file.content.length} chars)${deps.length ? `, needs npm: ${deps.join(' ')}` : ''}${reg.length ? `, registry: ${reg.join(' ')}` : ''}`)
}
process.exit(failed ? 1 : 0)
