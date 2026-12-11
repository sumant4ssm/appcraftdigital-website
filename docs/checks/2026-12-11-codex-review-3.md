# Codex review 3 (2026-12-11): everything since round 2

Codex plugin 1.0.6, standard review of `cc35402..96ed63e`: the round-2 fixes,
master's Sheetfox policy merged in, Sheetfox as the fourth app and the two
approved privacy corrections. About 4.5 minutes. Codex's summary: "The privacy
check misses resource loads it previously caught, and the post-deploy check can
pass without verifying Sheetfox." (225 tests and the checks passed for Codex;
three tests need temporary files its sandbox blocks; here all pass.)

Stopping rule: stop when a round finds nothing that affects real visitors.
None of these four does: 1-3 are about the site's own checks, 4 about wording.

| # | Codex | Checked | Who meets it | New? | Verdict |
|---|---|---|---|---|---|
| 1 | P2 the no-outside-calls scan skips `<noscript>` and `<pre>` contents (the HTML parser keeps them as text), which the old pattern caught | Yes: a planted image in each is missed; parsing them finds both | Nobody today; it is the safety net for the no-cookies, no-outside-calls promise | New (round 2's fix) | Fix: parse those two elements too (one option), with a planted test |
| 2 | P2 the post-deploy check (`--site`) only looks at the old site's pages, so it passes even if `/sheetfox/` is missing or not in the sitemap | Yes: in `--site` mode the pages are the old list | Only you, when checking the live site after going live | New | Fix: also check every app in today's list (page reachable, in the sitemap, scanned for outside calls); old-site word comparisons stay on the old pages |
| 3 | P3 the home page's head exception covers every share tag, not just the two descriptions that changed | Yes: `'social'` as a whole | Nobody; a later slip in `og:image` or `og:url` would pass the check | New | Fix: exempt only `og:description` and `twitter:description` |
| 4 | P3 the FAQ says everything works offline after setup, but the policy says a later failed check returns the app to how it worked before setup | The policy says that, yes | A failed check means Google doesn't confirm the app or phone as genuine (a changed app, a rooted phone), not being offline; the answer is about being offline, in the app's own approved words, and stays true | n/a | Decline: no change (the approved words are accurate about offline use) |

Recommended: fix 1-3 (small, the site's own checks), decline 4. As none of
the four reaches visitors, the stopping rule says this is the last round.

## Done (owner: "Yes, fix and stop")

Each shown with a planted mistake the check missed before and catches now:

- **1** `scripts/check-site.mjs`: the HTML reader parses `<noscript>` and
  `<pre>` (only scripts and styles stay unparsed). Planted outside images in
  both: missed before, both caught now.
- **2** New "apps" group: every app in today's list (`src/data/apps.ts`) has
  its page and its sitemap entry, and `--site` also scans those pages for
  outside calls. Planted sitemap without Sheetfox: caught. Run against
  today's live site (the old one), it fails on exactly Sheetfox's page and
  sitemap entry, as it should before going live (README says so).
- **3** Share tags compared one by one, plus the list of tags; the home page
  exempts only `og:description` and `twitter:description`. Planted wrong
  `og:image`: missed before, caught now.

Declined: point 4 (the approved offline answer stays). **Review rounds stopped
(owner, 2026-12-11).**
