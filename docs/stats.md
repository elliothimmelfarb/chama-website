# /stats

`/stats` is a live control center of what Elliot ships with agents, for recruiters and clients who follow "Live stats" from his resume. Its numbers come from the resume's own scanners (`~/code/resume/src/{claude,git,ci,github,vercel}-stats.js` and `loadStats()` in `src/build.js`), so the PDF and the page never disagree.

| Panel | Counted as | Scanner |
|---|---|---|
| Pull requests merged, opened | Pull requests Elliot authored, by creation day | `github-stats.js` |
| Deploys | Deployments Elliot created on every Vercel team; production and project counts | `vercel-stats.js` |
| Commits, lines of code, languages, projects | Non-merge commits on each repo's default branch; lines without lockfiles or build output | `git-stats.js` |
| Tests written, tests now, test files | Test cases added in those commits; tests in each suite today | `git-stats.js` |
| CI runs passed | GitHub Actions runs on Elliot's repos | `ci-stats.js` |
| Agent sessions, subagents, actions, hours, models, tokens, most at once | Claude Code transcripts on the Mac, plus cloud routine runs | `claude-stats.js`, `data/cloud.json` |
| Contributions | GitHub's contribution calendar, up to today | `github-stats.js` |
| Vercel Wrapped | Vercel Wrapped 2026 | resume data |

Every series covers the 60 days up to today; the calendar starts at its first day of data. Nothing is drawn past today.

## How the numbers get here

```
launchd, hourly ──> collect.mjs ──POST /api/stats (Bearer STATS_INGEST_SECRET)──> Blob stats/snapshot.json
                                                                                       │
                                     /stats ──GET /api/stats (edge-cached 60s)─────────┘
```

- `scripts/stats/collect.mjs` runs on the Mac every hour (`com.chamainteligente.stats`, installed by `scripts/stats/install.sh`, which copies it and `numbers.js` to `~/Library/Application Support/chama-stats/bin`). Rerun the installer after changing either. It runs the five resume scanners (a failing one keeps its last data), loads them with `loadStats()`, and builds the snapshot. Its log and caches are in that folder; `snapshot.json` there is exactly what was sent.
- The snapshot is built by `toSnapshot()` in `scripts/stats/numbers.js`, tested by `numbers.test.js`. It holds aggregates only. A repository is named only when it is public on GitHub (checked with `gh`, cached a day); every other one is "Private repository".
- Cloud routine runs have no API a script can call, so the desktop scheduled task "Stats: read cloud routine runs" calls `RemoteTrigger list_runs` every 4 hours. The collector reads those raw results from the transcripts and adds runs newer than the last count to the resume's `data/cloud.json`.
- `api/stats.js` accepts a snapshot only with the secret (in the Keychain as `chama-stats-ingest`, and in Vercel's env), and keeps only the fields, labels and shapes it knows; anything else is dropped or the snapshot is refused.
- Each source carries its own "as of" time, which the page lists in its footer.

To run it by hand: `node scripts/stats/collect.mjs` (`--dry-run` skips sending, `--no-scan` reuses the scanners' last data).

The end-to-end test is `npm run e2e` (local, against `test/fixtures/stats-snapshot.json`), or `node test/e2e/stats.mjs --base https://chamainteligente.com` against the live site.
