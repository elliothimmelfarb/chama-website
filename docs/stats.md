# /stats

`/stats` shows how much Elliot ships with agents, for recruiters and clients who follow "Live stats" from his resume. Its numbers use the same definitions as the resume (`~/code/resume/src/*-stats.js`), so the PDF and the page never disagree.

| Number | Counted as | Source |
|---|---|---|
| Deploys | Deployments whose creator is Elliot, on every Vercel team he belongs to | Vercel API. January to November 2026 come from Vercel Wrapped 2026 (3,311), because the API keeps only recent deployments |
| Pull requests | Pull requests he authored, by creation time | GitHub search, `author:<login> is:pr` |
| Claude Code sessions | Transcripts on his Mac that started in the range, plus cloud routine runs | `~/.claude/projects`, and the routines API |
| Subagents | Subagent transcripts that started in the range | `~/.claude/projects` |
| Tokens | Input + output + cache read + cache write, each assistant message once, on the day it was sent | `~/.claude/projects` |

"60 days" is the 60 days up to the moment of the sync, to the millisecond; cloud runs count from the first of those days. "This year" starts on 1 January UTC.

## How the numbers get here

```
launchd, hourly ──> collect.mjs ──POST /api/stats (Bearer STATS_INGEST_SECRET)──> Blob stats/snapshot.json
                                                                                       │
                                     /stats ──GET /api/stats (edge-cached 60s)─────────┘
```

- `scripts/stats/collect.mjs` runs on the Mac every hour (`com.chamainteligente.stats`, installed by `scripts/stats/install.sh`, which copies the script to `~/Library/Application Support/chama-stats/bin`). Rerun the installer after changing the script. Its log, ledger and caches are in that folder; `snapshot.json` there is exactly what was sent.
- The counting is in `scripts/stats/numbers.js`, tested by `numbers.test.js`.
- A ledger keeps every day it has ever counted and never lowers one, so numbers survive Vercel deleting old deployments and Claude Code deleting old transcripts.
- Cloud routine runs have no API a script can call, so the desktop scheduled task "Stats: read cloud routine runs" calls `RemoteTrigger list_runs` every 4 hours. The collector reads those raw results from that session's transcript and counts the runs by id. The task's model never counts anything.
- `api/stats.js` accepts a snapshot only with the secret (in the Keychain as `chama-stats-ingest`, and in Vercel's env), and keeps only the counts, dates and source lines it knows. Nothing else reaches the page: no repository names, session titles or prompts.
- If one source fails, the collector keeps its last good numbers and its old "as of" time, which the page shows.

To run it by hand: `node scripts/stats/collect.mjs` (add `--dry-run` to skip sending, or name parts: `vercel github claude`).

The end-to-end test is `node test/e2e/stats.mjs` (local, against a fixture), or `--base https://chamainteligente.com` against the live site.
