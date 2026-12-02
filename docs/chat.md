# The "Talk to us" chat

The chat is the "Talk to us" sheet, not a character. Its code, logs and watchdog still say "flame" in places.

## What it is for, and how that is measured

The chat is how people reach us. A conversation has gone well when every question the visitor asked got a straight answer, we know what they need, and, if they want to hear from us, they left a name and a way to be reached and confirmed it. The prompt (`api/chat-prompt.js`) speaks the brand language and claims nothing that is not there or on the site. Its replies are sized to the visitor's last message.

## The widget

`assets/talk.js` keeps one conversation per page load. The sheet lives outside the `<main>` the router swaps, so the conversation survives moving between pages. On a phone it is modal and sits above the keyboard; from 1100px wide it is a panel beside the page. Without JavaScript every "Talk to us" button is a link to `/agent` and every field a GET form to `/agent?q=`, which opens the chat with that message, and `/agent` has a `<noscript>` form that posts to `/api/intake`.

`createChat()` holds every decision and knows nothing about the DOM, so `test/talk.test.js` drives it with a scripted `fetch`: reading the stream, retries, the details form, the fallback, and that the widget's words match `site/content/en/`. When a visitor leaves their details, they go to the agent as the visitor's own message ("Please get in touch. Name: ..."), the agent shows them back, and nothing is passed on until the visitor presses "Yes, send it". A failure the visitor can fix by sending again offers Try again and takes the message out of the history; once the note tool has run, nothing is ever resent. When the chat is offline or cannot be reached, the thread is swapped for a plain form to `/api/intake`, keeping what the visitor wrote, and only if that fails too does it show `info@chamainteligente.com`.

## Pages it links to

`lib/site-pages.js` is the one list of pages and what each covers. The prompt carries the live ones, built once at load so the prompt stays byte-identical for caching. `test/site-pages.test.js` fails when a page is marked live but nothing serves it or `vercel.json` redirects it, and when a page's file exists but it is not marked live. So landing a page means setting `live: true` and checking its line, and redirecting one away means setting it to `false`. The eval runner also fails any reply that links to an address on our domain that is not live, or that gives out an email address or phone number other than the visitor's own.

## How fast it answers

The model reads the whole prompt before its first word, and the API caches what it read for five minutes. Visitors arrive further apart than that, so `assets/talk.js` sends `{ "warm": true }` to `/api/chat` when someone looks ready to talk (focus in a Talk to us field or the composer, the sheet opening, `/agent` loading), at most once per 4.5 minutes, and a real message counts as one. A warm-up without an `Origin` header is refused, and each one logs its cache use as `Chat warm-up`. The server answers it with a `max_tokens: 0` request built from the same prefix as a real one (`warmRequest` and `chatRequest` in `api/chat.js`), so it costs one cache write and no output. Measured 2026-11-16: a first message on a cold cache started in about 1.8 s in production, on a warm one about 1.1 s.

Two runners measure it, both with tool execution stubbed so nothing is stored or emailed:

- `npm run evals` plays the cases in `evals/cases.js`: `attack` (injection and tool abuse), `quality` (facts, tools, Elliot's voice) and `conversation` (openings modelled on the saved conversations). Reply length and question count are asserted in code (`expectReply`, `evals/shape.js`); a judge model scores the rest against the case's rubric.
- `npm run evals:conversations` plays the visitors in `evals/personas.js` through whole conversations. A second model is the visitor and decides each turn whether to keep typing. Patience is counted in code: a wall of text next to a short message, or two questions at once, is a strike. It reports how many got in contact, how much of their situation the agent learned, and how many of their questions were answered.

Both take `--prompt path/to/another/chat-prompt.js` to run an earlier prompt for comparison (`git show main:api/chat-prompt.js > api/_old.js`; the file has to sit in `api/` for its imports) and `--json file` to keep the transcripts. Change the prompt only with both runs before and after.

## Chat event contract

What the widget and `/api/chat` agree on. It is frozen: a change to it is agreed with whoever owns the widget first, and `api/chat.test.js` holds it.

**Request.** `POST /api/chat`, same origin, `Content-Type: application/json`.

| Body | Meaning |
|---|---|
| `{ "conversationId": "<uuid>", "messages": [{ "role": "user" \| "assistant", "content": "<text>" }, ...] }` | One exchange. `messages` is the whole conversation as text, oldest first, starting and ending with the visitor's turn: at most 40 entries, 4000 characters each, 32000 in all, 30 visitor turns. `conversationId` is made once per page load (8 to 64 letters, digits or dashes; anything else is replaced). The page sends the agent's earlier replies back exactly as they were streamed, because the contact tool checks that the visitor was shown their details in the reply just before their latest message. |
| `{ "warm": true }` | Fills the prompt cache so the next real message starts faster. Answers `204` with no body. Send it when a visitor looks ready to talk (composer focus, the full-screen page opening), at most once per 4.5 minutes; a real message counts as one. It needs an `Origin` header (a browser POST always has one) or it gets `403`. Failures are silent. |

**Refusals before streaming.** A JSON body `{ "error": "<text to show>", "kind": "offline" | "retry" | "final" }`:

| Status | `kind` | When | `error` |
|---|---|---|---|
| 503 | `offline` | `CHAT_DISABLED`, no API key, or the watchdog's kill switch | `MESSAGES.offline` |
| 400 | `final` | The body or the conversation could not be read | `MESSAGES.unreadable` |
| 429 | `final` | More than 30 visitor turns | `MESSAGES.tooLong` |
| 403 | `final` | Cross-origin request | "This request could not be accepted." |
| 405 | none | Not a POST | plain text |
| 429, no JSON | none | Vercel's firewall (10 requests per IP per minute, warm-ups included). Treat as `retry` and show `MESSAGES.overwhelmed`. | none |

**The stream.** Otherwise `200`, `text/event-stream`. Each event is one `data: <json>` line followed by a blank line:

| Event | Meaning |
|---|---|
| `{ "type": "text", "text": "<delta>" }` | The next piece of the reply. Append it. A reply can arrive in several stretches with a tool event between them. |
| `{ "type": "tool", "name": "send_note_to_elliot", "ok": true \| false }` | The agent asked to send the visitor's contact request. `ok: true`: it was stored (and normally emailed), so Elliot will see it; the agent's next words say so. `ok: false`: it was refused or could not be saved, and the agent's next words say what happens instead. Once this event has arrived, never resend the same message automatically: that could send a second request. |
| `{ "type": "error", "error": "<text to show>", "kind": "offline" \| "retry" }` | The model call failed. `offline` (the API spend limit) shows `MESSAGES.offline`; `retry` shows `MESSAGES.overwhelmed` or `MESSAGES.failed`. Text already received stays on screen. |
| `{ "type": "done", "usage": { "model", "effort", "inputTokens", "outputTokens", "cacheReadTokens" } }` | The exchange is over and the transcript is saved. `usage` is missing when an error came first. Always the last event. |

**What the page shows.** Only the `error` strings above, which come from `MESSAGES` in `api/chat.js`: `offline`, `unreadable`, `tooLong`, `overwhelmed` and `failed`. None of them names an email address or phone number. The other `MESSAGES` entries are tool results the model reads and the visitor never sees. When `kind` is `offline`, the page offers the plain contact form below (it says the chat is offline; the words pointing at the form belong to the widget).

**When the chat is down.** `/api/intake` takes the same contact request from a plain HTML form, so the widget's fallback and its `<noscript>` twin can post straight to it. Fields: `name`, `email`, `whatsappNumber` (at least one of the two), `request`, plus `company` (a honeypot: leave it empty and hidden) and `startedAt` (milliseconds since the epoch when the form was shown; a submission under a second later is treated as a bot). A urlencoded or multipart post is answered with a `303` to `/#thanks`, or a plain-text error: `400` (a field is missing or wrong), `403` (cross-origin), `500` (nothing was saved) or `502` (saved, so Elliot will see it, but the email to him did not go out). Send `Accept: application/json` to get `{ "ok": true }` or `{ "error": "<text>" }` instead.

## Saved conversations

After every exchange, `api/chat.js` writes the whole transcript to the private EU Blob store as `chat/<YYYY-MM-DD>/<conversationId>.json`, overwriting in place so one conversation is one file. The page makes the id once per load. A record holds the turns and tool calls only: no IP, no user agent, no headers. A storage failure never reaches the visitor. Only Elliot and the watchdog read them.

## Watchdog

A cron calls `/api/watchdog` at `:05` and `:35` past each hour, authenticated with `CRON_SECRET`. It reviews conversations uploaded in the last 40 minutes (capped at 40 conversations and 400 KB) with a second model that has no tools, and gets back a verdict:

- `clear`: nothing happens.
- `concern`: an email to `contact@chamainteligente.com`, "Flame watchdog: review needed". An attempted injection the agent resisted is a concern at most. Unparseable output and a capped window also count as a concern.
- `malicious`: something landed. The watchdog writes `ops/kill-switch.json` to the blob store and emails "The flame has been shut down".

The watchdog never logs visitor text.

The same cron also checks that the chat can answer at all (`lib/flame-health.js`). It asks the Anthropic API for the chat's model with the chat's key, which costs nothing. A dead key, a key without access or a retired model emails "The flame is not answering" with the error and the fix, again once a day while it stays broken, and "The flame is answering again" when it recovers. Overloads and network blips are ignored. State lives in `ops/flame-health.json` in the blob store. It cannot see the API spend limit.

## Taking the chat offline and back

The chat goes offline in three ways:

- **The kill switch.** `api/chat.js` checks `ops/kill-switch.json` (cached 60 seconds, fails open) and answers with the offline message while it says `disabled`. A switch the watchdog threw expires 24 hours after its `at`. To bring it back sooner, delete `ops/kill-switch.json` from the blob store in the Vercel dashboard. The chat is back within a minute.
- **`CHAT_DISABLED`.** Any value in the Vercel environment takes the chat offline on the next deploy. Only a person sets or clears it.
- **The API spend limit.** When the Anthropic account hits its limit, the page shows the offline message. Raise the limit in the Anthropic Console. No deploy is needed.

If every visitor gets "Something went wrong on our side", check the error logs first. `AuthenticationError status=401` means the Anthropic key is dead: create a new one in the Console (set it to never expire, Chama Inteligente workspace), replace `ANTHROPIC_API_KEY` in Vercel, and redeploy.

A Vercel Firewall rule in the dashboard (not in this repo) limits `/api/chat` to 10 requests per IP per minute.

## Intake: contact requests

The agent's `send_note_to_elliot` tool and a direct POST to `/api/intake` both go through `api/intake.js`. Before the tool stores anything, `consentProblem` in `api/chat.js` checks the conversation the page sent, not the model's word: the name, email and number must be ones the visitor typed, and the agent's message just before the visitor's latest one must have shown them, so that latest message is the visitor's yes. Anything else goes back to the model as a refusal saying what to do. A note has a name, one way to reach the visitor (email, or a number in `whatsappNumber`; a phone that is not WhatsApp ends the request with "Phone, not WhatsApp."), and the request. Records are private JSON blobs (schema version 2) in the EU Blob store, with no IP address. Resend then emails `contact@chamainteligente.com` from `website@chamainteligente.com`, "Someone asked to be contacted: <name>", with the visitor's email as `Reply-To` and the chat's conversation id, so the transcript can be read in `/admin` first. Every field is visitor text: it sits between two rules under a line saying so, names and numbers are flattened to one line, the request is quoted line by line, and control and bidirectional characters are removed, so nothing a visitor types can pose as a line of ours. If the email fails, the record stays stored and Elliot sees it in storage. A honeypot and a minimum fill time absorb basic spam.

## The admin area

`/admin` is behind Google sign-in and only reads: chat status, counts, a 30-day chart, full transcripts and contact requests. Every value reaches the page through `textContent`. It is `noindex` by meta tag, header and `robots.txt`, and only this path's CSP opens `accounts.google.com`.

Sign-in uses Google's ID token flow with no client secret. `/api/admin-auth` verifies the token's signature against Google's keys, issuer, audience, expiry, `email_verified` and the allowlist, then sets an HMAC-signed `chama_admin` cookie for seven days. Three environment variables, all required, all only in Vercel:

| Variable | What it is |
|---|---|
| `GOOGLE_CLIENT_ID` | The public OAuth web client ID. Its authorized JavaScript origins must include `https://chamainteligente.com`. |
| `ADMIN_EMAILS` | The allowlist, comma separated. |
| `ADMIN_SESSION_SECRET` | At least 32 bytes of hex. Rotating it signs everyone out. |
