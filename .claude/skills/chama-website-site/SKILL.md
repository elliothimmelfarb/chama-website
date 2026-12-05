---
name: chama-website-site
description: Read before changing chamainteligente.com's pages, words, figures or scroll behaviour, the "Talk to us" chat agent, Vercel config, or anything about search and link previews. Each file here covers one kind of task, so read only the one you need.
---

# What we've learned working on chamainteligente.com

The README says what each part of the repo is. These files hold what it doesn't: the traps we found the hard way and why things are built the way they are. Read the one that matches your task.

| When you're | Read |
|---|---|
| Writing or editing the site's words, or adding a client or logo | `copy.md` |
| Changing how sections stick, scroll, or move between pages | `engine.md` |
| Changing when things fade in and out, or chasing scroll jitter | `motion.md` |
| Making scrolling smoother, or measuring frame cost | `performance.md` |
| Fixing something that overflows, overlaps, or breaks at one width | `layout.md` |
| Working on a figure, home's opening, or /build's devices | `figures.md` |
| Changing the "Talk to us" chat, its prompt, or its watchdog | `flame.md`, and `docs/chat.md` for how it works |
| Touching `vercel.json` or `api/` | `vercel.md` |
| Working on SEO, sharing cards, or proving a redesign changed nothing for search | `search.md` |

What the site is for and what Elliot has decided about its design is in `docs/DESIGN.md`.

On 2026-11-19 Elliot said of the design docs, "there's too many rules. And what I want is truth and goals." So a new lesson here says what happened and why. A value stays in the code, and a line that tells a designer how to do something doesn't belong here.
