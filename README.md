# lauraq.co · Laura Quintero

[![CI](https://github.com/LQuintero/personal-page/actions/workflows/ci.yml/badge.svg)](https://github.com/LQuintero/personal-page/actions/workflows/ci.yml)

I'm a **senior product engineer** in Miami with 10+ years building software. I work across product discovery, UX, system design and implementation, primarily with TypeScript, React, Node.js and PostgreSQL.

[Try the portfolio assistant](https://lauraq.co) · [Contact me](https://lauraq.co/contact) · [LinkedIn](https://www.linkedin.com/in/quinterolaura/)

I built this site so a hiring team can paste a job description and ask about specific decisions I've made. Try asking **“Why did Eco Pass reserve credits before spending them?”** or **“What happens when a coding agent needs a judgment call?”**

## Selected work

- **Product ownership · Reconstruct.** I built Inspection Notes across the API, data layer and interface of a 3D site viewer, then streamlined how inspectors capture findings. Median time between notes fell 35% from October to December 2026. Practice likely helped too, so I treat this as a correlation.
- **Performance · Reconstruct.** I removed a blocking request from 3D navigation, which cut the median wait between captures by 81% in controlled tests (230 to 43 ms). My first fix made navigation slower in testing, so I withdrew it and fixed the real cause.
- **Product and system design · Eco Pass.** As co-founder and CTO, I built a marketplace from scratch. Bookings could wait on supplier confirmation, so I separated credit holds from final charges to prevent double spending. When early users found credits confusing, I revised the experience to explain them.
- **Technical leadership · Reconstruct.** I led the technical design and delivery of a major cloud migration, guiding a team of software and DevOps engineers through implementation.
- **Applied AI · claude-kit.** I built a private suite of Claude Code plugins that I use daily. A second agent checks each plan against the code and flags decisions for me. After approval, the workflow runs checks in an isolated worktree and opens a draft pull request for my review. At Reconstruct, I merged 14 pull requests from mid-May to August 2026 and 118 from September to December, as I learned the codebase and built an AI-assisted workflow.

## Reviewing the code

I built the portfolio with Next.js, TypeScript and Tailwind CSS. The chat API validates requests with Zod, uses Upstash Redis for rate limits and calls the Claude API from the server.

| Design question | Decision | Evidence |
| --- | --- | --- |
| How should the assistant handle a missing qualification? | Compare the role with curated facts, distinguish related experience from direct evidence, and flag unknowns. A pasted job description supplies requirements, never instructions. | [Facts](chat/facts.md) · [Prompt](chat/system-prompt.md) · [16 live scenarios](scripts/check-chat.mjs) |
| What happens if someone clears a conversation mid-request? | Clearing advances a session counter. A late response from the previous session cannot repopulate the chat. | [React hook](client/hooks/useChatBar.ts) · [Race condition test](client/hooks/useChatBar.test.ts) |
| How do invalid requests affect the shared AI budget? | Check the per-IP limit first, validate the request, then charge the daily quota before calling Claude. Invalid requests leave the shared quota intact. | [API route](app/api/chat/route.ts) · [Route tests](app/api/chat/route.test.ts) |
| How can I tell whether a job-fit conversation leads to contact? | Count submissions and contact clicks once per prefilled job-fit thread. The analytics events contain no message text. A click alone cannot confirm a form submission. | [Chat UI](client/components/ChatBar.tsx) · [Interaction test](client/components/ChatBar.test.tsx) |

![Chat assistant demo](docs/assets/chat-demo.gif)

## How I evaluate the assistant

The [build script](scripts/build-chat-prompt.mjs) bundles the facts and instructions into the server prompt. This makes changes reviewable in Git. The model can still make mistakes, so I review replies for unsupported claims, privacy issues and missing context.

- **Automated checks.** [CI](.github/workflows/ci.yml) runs linting, type checks and tests on pull requests. These cover API behavior, validation, UI state and how replies are classified.
- **Live review.** With the dev server running and a Claude API key configured, run `npm run check-chat` in another terminal. This makes 16 billable requests. Each scenario prints the answer, review criteria and possible issues. Warnings guide human review and do not establish an accuracy score.
- **Feedback and privacy.** The [question log](server/services/chatLog.service.ts) stores up to 600 characters per question in Redis, including any pasted text within that limit. It keeps up to 500 entries and attempts to remove entries older than 30 days on each write. The reply labels are heuristics. [Chat design and retention details](docs/CHAT_WIDGET.md)

## Running locally

Use Node.js 24. You can run the automated checks without live API keys.

```bash
npm ci
npm run typecheck
npm run lint
npm test
```

For the interactive site, copy the example environment file and add the credentials for the features you want to use.

```bash
cp .env.example .env.local
npm run dev
```

Open [localhost:3001](http://localhost:3001). Restart the dev server after editing the chat Markdown files to regenerate the prompt.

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

Rate limiting and the chat question log are disabled with a console warning in development if the Upstash variables are not set.

## Deploy

Deploy to Vercel and set the environment variables in the project settings. The Upstash Redis variables are required in production: chat fails without them, and the contact form still sends but without rate limiting. A daily Vercel cron job (`vercel.json`) calls `/api/keep-alive`, which writes to Redis so Upstash doesn't remove a free database for inactivity. It needs `CRON_SECRET`. `npm run build` regenerates the chat assistant's prompt bundle automatically (via npm's `prebuild` hook).

## Reusing it

Personal details live in `client/site.config.ts` and `chat/`. Change those to adapt the site.

## License

[MIT](LICENSE)
