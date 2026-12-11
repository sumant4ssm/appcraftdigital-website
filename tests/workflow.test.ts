// The publishing workflow runs the no-outside-calls check after every build, on
// every branch and before publishing; only the old-site comparison is limited
// to the redesign branch (Codex review 2, point 1).
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import pkg from '../package.json'

const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8')
/** Each step of the build job as its text, from "- " to the next step. */
const steps = workflow.split(/\n(?=\s*- (?:name|uses|run):)/)
const step = (run: string) => steps.find((s) => s.split('\n').some((line) => line.trim() === `run: ${run}`))

describe('publishing workflow', () => {
  it('runs the no-outside-calls check on every build, before publishing', () => {
    expect(pkg.scripts['check:privacy']).toBe('node scripts/check-site.mjs --privacy')
    const privacy = step('npm run check:privacy')
    expect(privacy).toBeDefined()
    expect(privacy).not.toMatch(/\bif:/)
    expect(workflow.indexOf('npm run check:privacy')).toBeLessThan(workflow.indexOf('upload-pages-artifact'))
  })

  it('compares with the old site on the redesign branch only', () => {
    expect(step('npm run check')).toMatch(/if: github\.ref == 'refs\/heads\/redesign\/vue-bits-c'/)
  })
})
