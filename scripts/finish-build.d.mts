import type { AppEntry } from '../src/data/types'

export function finishBuild(options: {
  outDir: string
  apps: Pick<AppEntry, 'id' | 'sitemap'>[]
  date?: Date
}): Promise<void>
