# lauraq.co

[![CI](https://github.com/LQuintero/personal-page/actions/workflows/ci.yml/badge.svg)](https://github.com/LQuintero/personal-page/actions/workflows/ci.yml)

**Live at [lauraq.co](https://lauraq.co)**

I'm Laura Quintero, a senior product engineer and Lead Software Engineer with 10+ years of experience building software. I work across product discovery, UX, system design, and full-stack implementation. I'm interested in senior, staff, and lead product engineer roles.

**[Ask my AI assistant about my work](https://lauraq.co)** or paste in a job description to see how I fit. You can also [get in touch](https://lauraq.co/contact) or find me on [LinkedIn](https://www.linkedin.com/in/quinterolaura/).

## What I bring

1. **End-to-end product ownership.** I co-founded Eco Pass and built its two-sided marketplace from scratch, from UX and architecture to payments and iteration. At Reconstruct, I turn product priorities into inspection, measurement, and 3D navigation tools.
2. **Applied AI and agent workflows.** I built claude-kit, a suite of Claude Code plugins that takes a ticket to a draft pull request, with an independent plan review and my approval at each decision. I also built the assistant in this repo, and semantic retrieval for Eco Pass.
3. **System design.** The Eco Pass credit system reserves credits before spending them, so a booking can wait for a supplier without double spending. It keeps an append-only ledger, and operations are safe to retry.
4. **Technical leadership.** At Reconstruct, I led the technical design and delivery of a major cloud migration, guiding a team of software and DevOps engineers through implementation. I also scope projects and review code.
5. **Product and business judgment.** Early users found Eco Pass credits confusing, so I revised the product to explain how they worked.
6. **Technical depth.** TypeScript, React, Node.js, PostgreSQL, and AWS.

## What this repo shows

| Ability | Where to look |
| --- | --- |
| **Product judgment** | The chat is [part of the page](client/components/ChatBar.tsx), with starter questions and a [job description prompt](client/components/SuggestedQuestions.tsx) for hiring managers |
| **Applied AI** | A [curated facts file](chat/facts.md) and [prompt](chat/system-prompt.md) keep answers grounded, and a [script](scripts/check-chat.mjs) prints real replies for review |
| **System design** | [Rate limits](server/utils/rateLimiter.ts) per visitor stop abuse, and a daily limit for the whole site keeps AI costs predictable |
| **Security and privacy** | The API key stays on the server, input is [validated](shared/validators/chat.validator.ts), and [logged questions](server/services/chatLog.service.ts) are capped at 600 characters. Each new log write triggers a cleanup attempt for entries older than 30 days |
| **Reliability** | [Tests](client/hooks/useChatBar.test.ts) cover race conditions and failure paths, and [CI](.github/workflows/ci.yml) runs lint, type checks, and tests on every pull request |

## About this site

The centerpiece is an AI chat assistant I designed and shipped end-to-end: grounded prompting, build-time codegen, rate limiting, shared validation, and a deliberate UX that treats the conversation as part of the page rather than a widget bolted onto it.

![Chat assistant demo](docs/assets/chat-demo.gif)

## The AI chat assistant

Visitors can ask the assistant about my work directly on the homepage. It's built as a real product feature, not a wrapper around an API call:

- **Grounded in a curated facts pack.** The assistant only answers from `chat/facts.md` — information I chose to share. If a fact isn't there, it says so rather than inventing one. Voice and guardrails live in `chat/system-prompt.md`.
- **Build-time codegen pipeline.** `chat/facts.md` and `chat/system-prompt.md` are the source of truth. A build script (`scripts/build-chat-prompt.mjs`) bundles them into a generated TypeScript constant via npm `prebuild`/`predev` hooks — editing a markdown file is all it takes to change the assistant's knowledge or behavior, with no runtime file reads and no separate build step to remember.
- **Inline conversation, not a floating bubble.** The chat is a pill input embedded between the title block and social links. The thread grows downward while the header stays fixed — a product decision to make the conversation read as part of the page.
- **Production concerns handled.** Per-IP rate limiting via Upstash Redis (keyed by the address Vercel sets, separate from the contact form's limiter) plus a site-wide daily cap, shared Zod validation on client and server, prompt-injection resistance, and a frontend safety net that strips stray markdown from responses.
- **Iterated from live testing.** Prompt shape, formatting rules, and response length were all tuned based on real conversations, with worked good/bad examples baked into the system prompt.

Full write-up: [docs/CHAT_WIDGET.md](docs/CHAT_WIDGET.md)

## Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **AI chat**: Claude API, called directly from a dedicated API route
- **Email**: Resend
- **Rate limiting**: Upstash Redis
- **Validation**: Zod (shared between client and server)
- **Font**: Oswald (Google Fonts)

## React patterns

- Custom hooks (`useContactForm`, `useChatBar`) each encapsulate all state, validation, and submission logic for their feature — the same pattern applied consistently across the contact form and the chat assistant
- Shared Zod schemas validate the same rules on both client (before fetch) and server (API route), for both the contact form and chat requests
- A `(main)` route group scopes the `Footer` to the home page via its own layout, so `/contact` never renders it — no client-side pathname check needed
- `ParticleScripts` sequences dependent script loading via `next/script` and state

## Project structure

```
app/          Next.js routes and API handlers (contact, chat)
chat/         Source of truth for the chat assistant's behavior
  facts.md          The only facts the assistant can draw from
  system-prompt.md  Voice and guardrails
client/       React components, hooks, types, and site config
  components/
  hooks/
  types/
  site.config.ts   ← personal data lives here
scripts/      Build-time codegen (bundles chat/*.md into a TS constant)
server/       Server-only utilities (email service, chat service, rate limiter, error handler)
shared/       Code shared between client and server (Zod validators)
public/       Static assets (particle background: soulwire's sketch.js, MIT)
docs/         Feature documentation (chat widget)
```

## Testing

Unit tests cover the Zod validation schemas, both API routes' rate-limit/validation/success branches (contact and chat), the chat question log's answered heuristic, and the `useChatBar` hook — including the race guard that keeps an in-flight reply from repopulating a cleared thread:

```bash
npm test         # run once
npm run test:watch
```

## Running it locally

```bash
npm install
cp .env.example .env.local   # fill in your values
npm run dev
```

`npm run dev` regenerates the chat assistant's bundled prompt from `chat/*.md` automatically before starting. Open [http://localhost:3001](http://localhost:3001).

### Environment variables

| Variable                   | Required   | Description                                                                                         |
| -------------------------- | ---------- | --------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`           | Yes        | Resend API key                                                                                      |
| `RESEND_FROM_EMAIL`        | Yes        | Sender address (must be a Resend-verified domain), e.g. `Your Name <you@yourdomain.com>`            |
| `RESEND_TO_EMAIL`          | Yes        | Where contact form submissions go                                                                   |
| `ANTHROPIC_API_KEY`        | Yes        | Anthropic API key, powers the chat assistant                                                        |
| `CHAT_MODEL`               | No         | Overrides the default chat model                                                                    |
| `UPSTASH_REDIS_REST_URL`   | Production | Upstash Redis URL for rate limiting (shared by the contact form and chat) and the chat question log |
| `UPSTASH_REDIS_REST_TOKEN` | Production | Upstash Redis token                                                                                 |
| `CRON_SECRET`              | Production | Long random string that lets only Vercel call the daily Redis keep-alive                            |

Rate limiting and the chat question log are silently disabled in development if the Upstash variables are not set.

## Deploy

Deploy to Vercel and set the environment variables in the project settings. The Upstash Redis variables are required in production: chat fails without them, and the contact form still sends but without rate limiting. A daily Vercel cron job (`vercel.json`) calls `/api/keep-alive`, which writes to Redis so Upstash doesn't remove a free database for inactivity. It needs `CRON_SECRET`. `npm run build` regenerates the chat assistant's prompt bundle automatically (via npm's `prebuild` hook).

## Reusing it

Personal details live in `client/site.config.ts` and `chat/`. Change those to adapt the site.

## License

[MIT](LICENSE)
