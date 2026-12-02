# Redirects and the Hearth

## Old site addresses

`/built`, `/clients` and every `/simple` address redirect to their new pages (`vercel.json`; `test/site.test.js` checks each lands on a real page in one step). They went live as temporary (307) on 2026-11-16, so a mistake could be undone without browsers remembering it. From 2026-11-23, if nothing needs undoing, make them permanent: set `"permanent": true` on every `/built*`, `/clients*` and `/simple*` entry (leave `/hearth` and `/hearth-public`, which are temporary on purpose; see below), merge, and check with `curl -sI https://chamainteligente.com/simple` that it answers `308`.

## The Hearth

The Hearth is its own product, in the private repo `chama-hearth` (`../chama-hearth`), served by its own Vercel project at https://hearth.chamainteligente.com, which has its own front page. This site holds none of it. The Members links in the header, menu and footer, the Hearth section on `/coaching` and the Hearth's line on `/work` all go straight to https://hearth.chamainteligente.com/.

`/hearth` and `/hearth-public`, which used to be this site's public page about the Hearth, redirect to https://hearth.chamainteligente.com/ with a temporary 307, so browsers do not remember it while the Hearth's move (2026-12-01) might still be rolled back. Once it is settled, make both permanent. The page, its sitemap entry and its line in the chat's page list are gone (`lib/site-pages.js` keeps `/hearth` with `live: false`, so the agent never links it).

Everything the Hearth's members area used to answer here leads there too, in `vercel.json`, because links in sent emails, calendar invites and agents' settings still carry the old addresses. `/hearth/*`, `/hearth-room`, `/api/hearth/*`, `/api/oauth/*` and the two OAuth documents under `/.well-known/` redirect permanently (308, which keeps a POST and its body). Their sources end in `/:path+`, since `/:path*` would also catch the bare `/hearth`, which has its own temporary redirect. `/mcp` and the public feed (`/feed`, `/feed.xml`, `/feed/<slug>`) are forwarded instead of redirected: a redirect would drop an agent's `Authorization` header, and the feed's address belongs to this site. The forward keeps agents with an API key working. An agent that signs in with OAuth has to use https://hearth.chamainteligente.com/mcp, because the Hearth names that address as the resource its tokens are for. `test/site.test.js` holds each of these.
