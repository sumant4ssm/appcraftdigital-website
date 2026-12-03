// Site check: compares the built site in dist/ with today's site on `master`.
// Run after `npm run build`: `npm run check`. Prints one line per failure and
// exits 1 if there is any. Each group below is one kind of promise the new
// site keeps; later work adds groups to GROUPS.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist'

/** A file of `master`, as stored in git (raw bytes). */
function masterFile(path) {
  return execFileSync('git', ['show', `master:${path}`], { maxBuffer: 64 * 1024 * 1024 })
}

/** Every file path on `master`. */
function masterPaths() {
  return execFileSync('git', ['ls-tree', '-r', '--name-only', 'master'], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
}

// Files served today that the new site must serve unchanged, byte for byte.
const COPIED_PREFIXES = [
  'applock-ultra-legal/',
  'encrypted-gallery-legal/',
  'internet-velocity-legal/',
  'my-professional-portfolio/',
  'sheetfox/',
  'assets/og/',
  'assets/icons/',
  'assets/brand/',
]
const COPIED_FILES = [
  'CNAME',
  'app-ads.txt',
  'robots.txt',
  'google94f6fcb52610b6b2.html',
  'assets/brand-icon.png',
]

function copiedPaths() {
  return masterPaths().filter(
    (p) => COPIED_FILES.includes(p) || COPIED_PREFIXES.some((prefix) => p.startsWith(prefix)),
  )
}

function checkCopied() {
  const failures = []
  for (const path of copiedPaths()) {
    const built = join(DIST, path)
    if (!existsSync(built)) {
      failures.push(`copied: ${path} is missing from dist/`)
      continue
    }
    if (!readFileSync(built).equals(masterFile(path))) {
      failures.push(`copied: ${path} differs from master`)
    }
  }
  return failures
}

const GROUPS = [['copied', checkCopied]]

let failed = 0
for (const [name, check] of GROUPS) {
  const failures = check()
  for (const line of failures) console.log(`FAIL ${line}`)
  if (failures.length === 0) console.log(`ok   ${name}`)
  failed += failures.length
}
if (failed > 0) {
  console.log(`\n${failed} failure(s)`)
  process.exit(1)
}
console.log('\nall checks passed')
