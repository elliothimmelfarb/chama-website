# What the site is for, and what Elliot has decided

This file holds the site's purpose and Elliot's decisions and reactions, in his words where we have them. Sizes, timings and layouts live in the code. How to reach a goal is the designer's call. Where a session made a choice, this file says so, and those choices are open to change.

Sessions wrote parts of this file to explain the design to each other, not to visitors. On 2026-12-02 one of its sentences was found on /engineering-department word for word, during a cleanup of site copy Elliot said reads like AI wrote it.

## Who it's for

Elliot, 2026-11-16: the person who introduced LA Metal is about to refer more business owners. They need to see right away what Chama is, trust it, find the page for their need, and see that it's been done before. Coaching clients, executives, engineering leads and founders should find their way in just as fast. People choose by what they need, not by who they are.

He'll know it's working when first conversations start with more trust, sales and coaching sign-ups come in, and people look at the site and think "these people really know what they're doing".

## What it should feel like

- **As polished as the original site**, which is kept at `/original`. On the rebuild he said "I'm not seeing the quality and polish that was present in the iteration that we started with" (2026-11-19). The original is the bar for polish, not a design to go back to: it's "cool but not sacred", and he's "open to what's better".
- **Home's first view is the part he likes**: "the first page is awesome" (2026-11-19).
- **The animated scroll stays.** Visitors praise it.
- **Calm, quiet confidence.** "We can solve any software problem", never "almost".
- **Pictures do the explaining.** He named too much text as the original's main problem. Each area should hold a little focused text, with more for people who want it.
- **Real people you can reach.** We're a small family business.
- **No AI-default looks.**

## The pictures he picked

- **The business and its software** (2026-11-20, from three rounds of sketches). He picked the survey sheet: the business as an irregular shape, off-the-shelf software as boxes laid over it, and your own software as one ember line that fits the real shape and makes room as the business grows. The labels Unused, Missing and Paid twice were part of what he picked. He said no to sizes S, M and L, to growth rings, and to any figure with a flame in it. The sheet left the site on 2026-12-08 with /engineering-department, and its code is in git history before that change.
- **Home's headline and opening** (2026-11-19). He asked that "We're ready to solve any problem that can be solved with software" be the main line, with the ember pen marking it up. For the opening he picked "Big companies have their own engineers." then "Now your business can too." from five options.
- **The loop of three rings** is his picture of the engineering department offer: you, the software around you, and the AI system we run around that. You say what you need, it gets built, you use it, you find what's next.
- **From boards of samples** (2026-11-17), for openings he loved one continuous ember line, and said no to Swiss poster shapes. For diagrams he loved technical drawing, liked hand-inked drawings, and said no to soft solid objects and bold graphics. "The hand-drawn and the technical drawing are my two favorites."

## What he has decided

- **The flame is the logo and the name, not a character.** The flame chatbot felt gimmicky, so the chat is just "Talk to us", with no persona. Phrases cycle above it because the box does several jobs. The button's label stays the same while they cycle, an advisor's idea he approved.
- **The chat is how people reach us.** He said it's very important that no email address or phone number is offered for contact. He allowed info@chamainteligente.com "in any other places that make sense". A session put it in the legal line, on the privacy page and as the chat's last resort, because Portuguese law and GDPR require a contact.
- **Visitors choose light or dark**, and both are fully designed. Sections no longer flip between bright and dark on their own.
- **Low motion is designed in its own right.**
- **The fire between sections is gone** (2026-11-16): "it's almost like it doesn't fit anymore". On 2026-11-20 he said the site went too far removing the flame, and that the original's canvas fire looked better than any SVG flame. He hasn't said where the fire belongs yet.
- **No prices on the site.** Pricing happens in conversation. `/how-we-work` says a setup fee and a fixed monthly fee are quoted after a first conversation, and that the setup fee is due when you switch off your old system.
- **He decides what proof the site shows.** The plant stays unnamed until he says LA Metal can be named (`SITE.laMetalNamed`).
- **Rozalie and "Shama" appear only on /about.**
- **The first offer is called "Your own engineering department".** "Engineering" alone reads to a manufacturer as a discipline they already employ.
- **Members is in the header on every page** (2026-11-18), so coaching clients find the Hearth without scrolling.
- **Home below the first view is the questions people ask** (2026-11-19). From the "Chama Homepage Picks" artifact (https://claude.ai/artifact/H9Lzf2LDNrjTDGenNv9xmz) he chose: each section a visitor's question answered in a sentence, a plain background with no diagrams, a small round portrait, the five goals on rules with the two hopes in ember, one flowing scroll on phones, and the line "A small family business in Lisbon. You work with us directly." He left the number of sections open: don't overwhelm people, and complement the other pages. Four questions and a close was the session's call.
- **Home doesn't mention the metal stamping plant** (2026-11-27): "I don't like that being there." The logos and the link to /work answer "Who have you built for?" on their own.
- **Home shows three projects under "Who have you built for?"** (2026-12-05): Toraya Lisboa, the metal stamping shop and VSF, as pictures that open their case studies, with the logos kept underneath because Springlar is a coaching client with nothing on /work. He approved it from the same audit as /build: "Okay, I like this and I want to approve it." The shop appears by the name /work gives it, and the 88-person line stays off home. The three are `clients.projects` in `site/content/en/home.js`.
- **/engineering-department became /how-we-work** (2026-12-08). A fresh reader found the old page said most things twice and ran to thirteen phone screens, five of its eight parts about one client. A session drew a replacement as one loop drawing, four steps with the fees marked where they fall due, and four questions, about four phone screens, from a mockup in a report of that day. The header reads Work, How we work, Coaching, About. Home's first door keeps the title "Your own engineering department" and opens the new page, and the old address redirects there with a temporary 307. The shop's numbers and the recording of a request becoming a change left with the old page; the report proposed moving them to the shop's case study, which hasn't been done.
- **/build is folded into /work** (2026-12-05). Every project /build showed had become a case study on /work, so a session's audit proposed folding it in, with the five sentences only /build said moving to /work. Elliot: "Okay, I like this and I want to approve it." The header has four pages since, and home's third door, "Websites, apps and products", opens /work. The audit is https://claude.ai/artifact/EwWNpaxwZQnZuJwJozmV9C.
- **English first**, built so European and Brazilian Portuguese can be added.

## His reactions

- He chooses well from finished pictures and asks for them. On 2026-11-19 he wanted options to pick from, not another build.
- 2026-11-20, on fire sketches: the first ones were "a little bit too bright", "not warm", even "a little bit dangerous". A flame rising from the logo's spark looked like the C was "smoking something", and he preferred the flame sitting inside the C as its spark. The logs under one fire didn't work, and a calmer, dimmer round got a no too.
- 2026-11-20: the regular pentagon figure was "plain and boring and uninspiring", and in the loop the business never moved.
- 2026-11-19, on home below the first view: the moving coloured backgrounds were "too much", there was too much text, the family photo was too big, and he didn't connect with "You talk to a person, and AI does the heavy work behind us".
- 2026-11-17: home's first diagrams felt "amateur" and "low effort", and the opening's text "disappears too quickly to read". On his phone he saw "a lot of things bouncing up and down or weird kind of magnet points".
- 2026-11-16: "a lot of awkward empty space", diagrams that needed to be "seriously elevated", and transitions that "feel haphazard".
- 2026-11-19, on this file at 11,000 words: "There's too many rules. And what I want is truth and goals."

## Facts that are easy to miss

- Elliot's phone renders at about 364 by 610 CSS pixels with text at about 106%.
- White text on ember fails contrast for buttons (3.35 to 1). Ink on ember passes (5.5 to 1), which is why ember buttons carry ink.
- `--line-strong` is under 3 to 1 on the grid, tides and ember backgrounds, so it's only safe for decoration. A control's outline there needs `--fg-2` or a `--surface` fill.
- Funnel Display and Funnel Sans are self-hosted, because the public pages make no outside requests.
- A session, not Elliot, made only the uncovered parts of the business turn ember. In the sketch he approved, the whole business did.
- A session, not Elliot, gave each of the four backgrounds (the code calls them grounds) a subject: grid for proof and things we build, tides for coaching, ember for the loop and the people, paper for calm openings.
- The tests pin the site as it's built now. A redesign changes them too.

## Where the design lives

| What | Where |
|---|---|
| Colour, type, spacing and motion values | `assets/tokens.css`, `assets/base.css` |
| The backgrounds | `assets/sky.js` |
| Each page's sections and words | `site/pages/`, `site/content/en/` |
| The figures | `site/figures/`, starting with `kit.js` |
| How sections stick, arrive and leave | `assets/worlds.js`, `assets/worlds.css`, and the site skill |
| What each round looked like and what Elliot chose | `docs/reports/` |

The longer design spec this file replaced is in git history at commit `c5fae67`.
