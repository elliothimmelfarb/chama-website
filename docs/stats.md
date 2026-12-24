# /stats

`/stats` is a live control center of what Elliot ships with agents, for recruiters and clients who follow "Live stats" from his resume. Its numbers come from the resume's own scanners (`~/code/resume/src/{claude,git,ci,github,vercel}-stats.js` and `loadStats()` in `src/build.js`), so the PDF and the page agree. Tool calls and prompts are the exception: the page counts them itself.

| Panel | Counted as | Scanner |
|---|---|---|
| Pull requests merged, opened | Pull requests Elliot authored, by creation day | `github-stats.js` |
| Deploys | Releases that went live: production deployments Elliot created, on every Vercel team, that finished. About one per merged pull request in a project that deploys. Finished previews are counted apart, as test builds; cancelled, failed and blocked builds are not counted | `vercel-stats.js` |
| Lines of code, languages | Non-merge commits on each repo's default branch; lines without lockfiles or build output | `git-stats.js` |
| Tests written, tests now, test files | Test cases added in those commits; tests in each suite today | `git-stats.js` |
| CI runs passed | GitHub Actions runs on Elliot's repos | `ci-stats.js` |
| Tool calls, tool calls per prompt | Every tool call once, even where a forked session copied it. Per prompt: tool calls after a message Elliot typed, his subagents' included, until his next one or another session's; work nobody typed a prompt for is left out of the average | `scripts/stats/prompts.js` |
| Projects | Merged pull requests per repo, same days | `collect.mjs`, GitHub search |
| Cloud sessions | Cloud routine runs. Cloud sessions Elliot starts by hand are not listed anywhere a script or tool can read, so they are missing | `mergeCloudRuns()`, `data/cloud.json` |
| Local sessions, subagents, hours, models, tokens, most at once | Claude Code transcripts on the Mac. A transcript copied to another project folder counts once, and the task that lists cloud runs is left out | `claude-stats.js` |
| How long sessions run | Local: time the session or its subagents were at work, with gaps over 10 minutes left out, so a session picked up over several days adds up. Cloud: from the start until the run first goes quiet; a run still going has no time yet, and one that only looks longer than 24 hours was reopened later and is left out. Averages are total minutes over sessions timed, by the day they started | `claude-stats.js`, `mergeCloudRuns()` |
| Contributions | GitHub's contribution calendar, up to today | `github-stats.js` |
| Vercel Wrapped | Vercel Wrapped 2026 | resume data |

Every series covers the same 60 days, ending today, and every 60-day total is the sum of its daily series over those days (`statsFrom()` in the resume's `src/build.js`), so a number shown twice is the same number, on the page and in the PDF. Lines of code count code files only; added plus removed equals the total. The calendar starts at its first day of data. Nothing is drawn past today.

## How the numbers get here

```
launchd, hourly ──> collect.mjs ──POST /api/stats (Bearer STATS_INGEST_SECRET)──> Blob stats/snapshot.json
                                                                                       │
                                     /stats ──GET /api/stats (edge-cached 60s)─────────┘
```

- `scripts/stats/collect.mjs` runs on the Mac every hour (`com.chamainteligente.stats`, installed by `scripts/stats/install.sh`, which copies it, `numbers.js` and `prompts.js` to `~/Library/Application Support/chama-stats/bin`). Rerun the installer after changing either. It runs the five resume scanners (a failing one keeps its last data), renewing the Vercel CLI's short-lived login before the Vercel one, loads them with `loadStats()`, and builds the snapshot. Its log and caches are in that folder; `snapshot.json` there is exactly what was sent.
- The snapshot is built by `toSnapshot()` in `scripts/stats/numbers.js`, tested by `numbers.test.js`. It holds aggregates only. Projects are labelled from `~/code/resume/data/project-labels.json`, which stays on the Mac because it holds private repo names: Chama products by name, client work as "Client project", plus game prototypes and internal tools. A public repo without a label shows its own name; a private one without a label shows as "Side project", and the collector logs it. LA Metal is always "Client project". When a new repo appears, add it to the labels file.
- Cloud routine runs have no API a script can call, so the desktop scheduled task "Stats: read cloud routine runs" calls `RemoteTrigger list_runs` every hour. The collector reads those raw results from the transcripts and `mergeCloudRuns()` keeps every run by its id in the resume's `data/cloud.json`, so a run listed late, or by any other session, is still counted once. `floors` there holds the daily counts from before runs were kept by id.
- `api/stats.js` accepts a snapshot only with the secret (in the Keychain as `chama-stats-ingest`, and in Vercel's env), and keeps only the fields, labels and shapes it knows; anything else is dropped. It refuses a snapshot whose totals don't equal the sum of their daily series.
- Each source carries its own "as of" time, which the page lists in its footer.

To run it by hand: `node scripts/stats/collect.mjs` (`--dry-run` skips sending, `--no-scan` reuses the scanners' last data).

The end-to-end test is `node test/e2e/stats.mjs`, which `npm run e2e` runs too (local, against `test/fixtures/stats-snapshot.json`), or `node test/e2e/stats.mjs --base https://chamainteligente.com` against the live site.
