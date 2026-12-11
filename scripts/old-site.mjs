// The site as it was before the move to Vue: the last commit of `master` with
// the hand-written pages (2026-12-09, "Sheetfox privacy policy: which features are used and which look is chosen";
// moved here from 93195bc on 2026-12-11 when master's policy update was merged
// in). Tests and the site check compare the new site with it.
//
// It is named by its commit, not by `master`: once the new site is live,
// `master` holds the Vue source and no longer has these pages. The commit
// stays in the history for good, so the comparisons keep working. A clone
// needs the full history to have it (GitHub Actions: fetch-depth: 0).
import { execFileSync } from 'node:child_process'

export const OLD_SITE = '89f632a10900a6fd87f973b35266c2b0f6cd7a80'

/** The app pages the old site had, in its order. */
export const OLD_APP_IDS = ['applock-ultra', 'encrypted-gallery', 'internet-velocity']

function git(args, options) {
  try {
    return execFileSync('git', args, { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], ...options })
  } catch (error) {
    throw new Error(
      `git ${args.join(' ')} failed. The old site is commit ${OLD_SITE}; a shallow clone ` +
        `lacks it (clone with full history).\n${error.stderr ?? error.message}`,
    )
  }
}

/** A file of the old site, as stored in git (raw bytes). */
export function oldSiteFile(path) {
  return git(['show', `${OLD_SITE}:${path}`])
}

/** Every file path of the old site. */
export function oldSitePaths() {
  return git(['ls-tree', '-r', '--name-only', OLD_SITE], { encoding: 'utf8' }).split('\n').filter(Boolean)
}
