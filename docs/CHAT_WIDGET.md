# Chat widget

An AI assistant on the home page, backed by the Claude API.
Visitors ask about Laura's work, and answers are grounded entirely in `chat/facts.md`
— it can't invent projects, dates, or opinions that aren't in that file.

## Why it's here

This feature is itself evidence of product engineering: it's not just a
resume claim, it's a shipped, tested, guarded feature a recruiter can use.

## How it works

```
chat/
  facts.md               The only facts the AI can draw from. Edit this
                          whenever the story changes — new role, new
                          project, updated framing.
  system-prompt.md       Voice, tone, and guardrails: personal details, grounding
                          rules, contact handoff, and injection resistance.
scripts/
  build-chat-prompt.mjs  Bundles the two files above into
                          server/generated/chatPrompt.generated.ts. Runs
                          automatically via npm's prebuild/predev hooks —
                          you never need to remember to run it by hand.
server/
  generated/
    chatPrompt.generated.ts   Generated. Don't edit directly.
  services/
    chatAssistant.service.ts  Calls the Anthropic API, mirrors the
                               structure of email.service.ts.
    chatLog.service.ts        Logs each question (and whether it got a
                               real answer) to Upstash Redis — see
                               "Question log" below.
  utils/
    rateLimiter.ts             Per-IP limiter (20 messages / 5 minutes,
                                keyed by x-vercel-forwarded-for) plus a
                                site-wide daily cap (200 messages / 24h,
                                one shared bucket). Own Upstash prefixes,
                                so neither shares a bucket with the
                                contact form.
shared/
  validators/
    chat.validator.ts          Zod schema for chat requests, same pattern
                                as contact.validator.ts.
app/api/chat/
  route.ts                     POST /api/chat. Per-IP limit -> validate ->
                                daily cap -> call the service -> respond,
                                same shape as app/api/contact/route.ts.
client/
  hooks/useChatBar.ts           Message state, expand/collapse/clear,
                                 history, send logic (in-memory only).
  components/ChatBar.tsx        Home hero input + inline expandable
                                 transcript under it (name/tagline stay
                                 visible), styled with the site's #41b390 accent.
```

`ChatBar` is mounted from `HomePage` on `/`. The hero keeps a compact
input; sending a question expands an inline panel under it that fills the
remaining viewport height. The name and tagline stay on screen above; only
the transcript scrolls (the page itself does not). Collapsing hides the
panel but keeps the thread (focus the input or "Show conversation" to
reopen); Clear wipes it and collapses. Conversations are capped at 12
messages (matching the Zod schema) — when full, send is disabled until Clear.

## Setup

1. Get an API key at [console.anthropic.com](https://console.anthropic.com)
   (separate from a claude.ai login — this is billed per-token, but light
   portfolio traffic costs very little; the widget defaults to Claude
   Haiku and caps message and conversation length).
2. In Vercel: Project Settings → Environment Variables, add
   `ANTHROPIC_API_KEY`. The existing `UPSTASH_REDIS_REST_URL` /
   `UPSTASH_REDIS_REST_TOKEN` variables are reused automatically for chat
   rate limiting — no new Upstash setup needed.
3. Deploy. `npm run build` regenerates the prompt bundle automatically via
   the `prebuild` hook.

Locally: copy `.env.example` to `.env.local`, fill in
`ANTHROPIC_API_KEY` (Upstash vars are optional in development — rate
limiting no-ops without them, same as the existing contact form), then
`npm run dev`.

## Editing the story

1. Edit `chat/facts.md` and/or `chat/system-prompt.md`.
2. `npm run build-chat-prompt` (or just `npm run dev` / `npm run build`,
   which do it for you).
3. Commit the source edits. The generated
   `server/generated/chatPrompt.generated.ts` is gitignored — every
   environment (dev, CI, Vercel) regenerates it via the npm lifecycle
   hooks, so it never needs to be committed.

## Question log

Every successful chat turn appends an entry to the Redis list `chat:log`
(newest first, capped at 500 entries):

```json
{ "ts": "2026-08-09T18:49:00.000Z", "question": "What has she built?", "answered": true, "outcome": "answered" }
```

The outcome is a heuristic based on known reply phrases. It distinguishes
answered, partial, redirected and unanswered turns. Only answered turns
set the legacy answered flag to true. Review samples before drawing
conclusions about quality.

Logs include up to 600 characters per question, which may include an entire
short job description. Each write attempts to prune entries older than 30
days. Idle periods or failures can delay deletion. Logging is best-effort: it no-ops in development when the Upstash env
vars aren't set, and any Redis failure is swallowed so it can never break
a chat reply. Rate-limited and invalid requests are not logged.

## Why responses aren't streamed

Replies arrive as a single JSON response rather than streaming in
token-by-token. This is deliberate: answers are kept short by the prompt and
served by Claude Haiku, so most replies are short enough to arrive
quickly — fast enough that streaming would add complexity (SSE parsing,
partial-message state, interaction with the clear-thread race guard)
without a perceptible UX gain. If answers ever grow long enough for the
wait to feel slow, streaming via the Anthropic API's `stream: true`
option is the natural upgrade path.

## Guardrails (why this is safe to run publicly, with a public repo)

- **Personal details**: the assistant shares "10+ years" of experience
  and says plainly that it sticks to Laura's work when asked about age,
  graduation year, salary, or similar.
- **No speculation about current employment or Eco Pass internals**
  beyond what's explicitly in the facts pack.
- **Grounding** — The prompt instructs the assistant to use `chat/facts.md`
  for claims about Laura and redirect unknowns to `/contact`. Check live
  answers for unsupported claims when the model, facts or prompt change.
- **Prompt injection resistance**: the system prompt instructs the model
  to ignore instructions embedded in visitor messages.
- **Rate limiting + input caps**: 20 messages / 5 minutes per IP via
  Upstash, keyed by `x-vercel-forwarded-for` (the address Vercel sets;
  a visitor-supplied `x-forwarded-for` does not mint a new allowance),
  plus a site-wide cap of 200 messages per 24 hours. The daily cap limits total requests
  across addresses. Actual cost depends on model and token usage. Message
  length and conversation length are capped by the shared Zod schema
  and mirrored in the client (12 messages max, Clear to continue).
- **Monthly spend limit**: set one in the Claude Console under
  Settings → Billing → Spend limits. Use a provider spending limit alongside the application request limits.
- **Sanitized errors**: `app/api/chat/route.ts` reuses the same
  `handleError` utility as the contact route, so failures never leak
  implementation details to the client.

## Job-fit contact clicks

Vercel Analytics counts "Job fit submitted" and "Job fit contact clicked"
once each per chat thread using the prefilled job prompt. Clearing starts
a new thread. Divide clicks by submissions for a directional click-through
rate. These count conversations, not unique visitors or completed forms.
Neither event includes message text.

## Testing

```
npm test
```

After changing anything in `chat/`, also check the real replies. With
`npm run dev` running and `ANTHROPIC_API_KEY` set, run this in a second terminal:

```
npm run check-chat
```

It asks questions a hiring manager might ask and prints each reply next to
what a good answer does. It warns about known mistakes, but read
the replies too. Each run makes 20 model calls, including privacy, unsupported claims and instruction overrides. Set `CHAT_URL` to use another server. A full run uses the entire 20-request per-IP allowance on a rate-limited server.

`npm test` covers `shared/validators/chat.validator.ts` and `app/api/chat/route.ts`
(rate limiting, validation, success, and error paths), same pattern as
the existing contact form tests.
