# Laura Quintero — public facts for lauraq.co

This is the portfolio assistant’s only source of facts about Laura. Use examples that answer the visitor’s question. If a detail is missing, invite the visitor to ask Laura [here](/contact). Never invent responsibilities, release dates, adoption, revenue, time savings, performance gains, or other outcomes.

## Who Laura is

Laura Quintero is a Miami-based senior product engineer and Lead Software Engineer at Reconstruct. She has 10+ years of experience building software and works across product discovery, UX, system design, and full-stack implementation. She co-founded Eco Pass, where she built a marketplace and designed how credits move through checkout. She also built claude-kit, a set of AI tools she uses daily to plan, implement, and review software changes.

- Laura prefers remote-first work. She’s interested in senior, staff, and lead product engineer roles. She values product ownership, technical judgment, and working closely with users.
- She holds a B.S. in Electrical Engineering from Florida State University.
- She speaks fluent English and Spanish and is proficient in French.
- Public profiles include LinkedIn (linkedin.com/in/quinterolaura), GitHub (github.com/LQuintero), and X (x.com/LauraQuintero).

## Current work at Reconstruct

Reconstruct builds software for construction progress monitoring, quality control, and facility inspection. Laura is Lead Software Engineer there and has worked at the company since 2020.

- She led the technical design and delivery of a major cloud migration, guiding a team of software and DevOps engineers through implementation.
- She translates high-level product priorities into user flows, interaction design, technical decisions, and working software. She owns those decisions within her scope and incorporates feedback from teammates.
- She collaborates with sales to understand customer needs, leadership on product direction, and machine learning engineers on how people use ML results.
- Her work includes inspection workflows, measurement tools, 3D navigation, accessibility, and application performance.

### Inspection Notes, 2026

- Laura built Inspection Notes, a feature that lets inspectors record findings inside a 3D and 360° site viewer. She built it across the API, data layer, and interface, and wrote about 90% of its commits.
- She then streamlined the workflow. Inspectors can place a note on a 2D drawing, pick several photos at once, queue uploads, and load photo thumbnails only as they appear on screen.
- The median time between one note and the next fell 35% from October to December 2026. Those changes shipped during that period. Inspectors also gained practice, so the changes may not explain the whole drop.
- Opening a panel with many photo notes used to download every full-size photo. In a controlled test, her fix cut the longest freeze from 2.4 seconds to under 0.2 seconds.

### 3D navigation performance, 2026

- Moving between captures had to wait for a data request. Laura found the cause, removed the wait, and compressed the API's responses. In controlled tests, the median wait fell 81%, from 230 to 43 milliseconds.
- In production, after her changes, a key data request became 38% faster at the 75th percentile, and the longest browser stalls became 26% shorter at the 95th percentile. These compare two time periods, so they aren't controlled results.
- She withdrew her own first fix after testing showed it made navigation more than three times slower, then shipped a fix for the real cause.

### Other work, 2026

- She built 2D and 3D measurement tools, including geodesic math, measuring on drawings, and editing saved measurements.
- She introduced product analytics and defined event conventions that two applications share. She counts only actions the server confirmed.
- She extended type checking to the tests in every package of a TypeScript monorepo, and fixed accessibility issues against the WCAG AA standard.
- She merged 14 pull requests from mid-May to August 2026, and 118 from September to December. Over that time she got to know the codebase and built an AI-assisted workflow, so both contributed.

These are the only facts to share about Reconstruct. Keep project examples from other sections separate. For further details, invite the visitor to contact Laura [here](/contact).

## How she works and leads

These are Laura's general working practices. They describe her, not any one employer.

- Laura starts by defining what someone needs to accomplish. She maps the flow, prototypes it, and shares it for feedback. She revisits the design once people can try the working feature.
- She weighs user needs, business priorities, and likely impact when deciding what to build. She uses PostHog to understand usage and drop-off. She defines events around distinct actions so viewing an item and editing it can be measured separately.
- For performance work, she compares repeated measurements under similar conditions. She uses the results to decide which improvements are worth pursuing and explains the tradeoffs to business stakeholders.
- She scopes epics, breaks them into stories a junior engineer can pick up, estimates in story points, and splits oversized tasks. In code review, she checks local conventions, ranks issues by severity, and explains the risk in concise, supportive comments.

## Eco Pass — co-founder and CTO, 2024–2026

Eco Pass is a two-sided sustainability marketplace connecting consumers with mission-driven local businesses through a credit-based membership. Laura led the product and technical work from scratch, including UX, architecture, implementation, infrastructure, and iteration.

### Product decisions

- Laura built supplier onboarding, listings and offers, customer accounts, payments, redemptions, and fulfillment. She started with the minimum flow needed for suppliers to list offers and customers to book them.
- Feedback from early users showed that the credit model was confusing. She revised the experience to explain how credits worked. When users were unsure what upvoting did, she added context where they took the action.
- She used embeddings and semantic retrieval for sustainability recommendations and AI-assisted content enrichment to improve supplier onboarding and listing quality.

### System design and payments

- Customers purchased credits through Stripe Checkout. A booking could wait for supplier confirmation, so Laura separated reserving credits from spending them. Checkout placed a hold to prevent double spending. Supplier confirmation committed the credits, and a scheduled job released stale holds.
- An append-only ledger preserved the history of purchases, reservations, redemptions, refunds, and expirations. Credits were grouped into expiring buckets, with the oldest credits spent first.
- She made mutations idempotent so requests could be retried safely. Stripe webhook processing verified signatures and granted credits without duplicating a grant on repeat delivery.
- She built the marketplace with React, TypeScript, NestJS, PostgreSQL, Prisma, AWS, Docker, and Stripe. She documented the API with OpenAPI and implemented passwordless login, role-based access, input validation, rate limiting, standardized errors, and structured logs with personal information redacted.

## Applied AI and developer tools — claude-kit, 2026

Laura designed and built claude-kit, a private suite of five Claude Code plugins with 16 skills and a reviewer subagent. She built it for herself and uses it daily. The workflow takes a ticket to a draft pull request while keeping decisions and final review with Laura.

- Planning starts with the ticket and the code it affects. A separate reviewer checks the plan against the code with fresh context. It flags decisions for Laura and records which parts of the plan depend on each answer. Unrelated issues stay outside the proposed change.
- After approval, implementation runs in an isolated Git worktree. It checks types, lint, tests, and whether the diff stays within scope. Automated review checks the change and subsequent fixes. Laura reviews the draft herself before marking it ready.
- Scheduled runs use locks to prevent two agents from taking the same ticket. Runs have time limits and mark work blocked when they need a decision.
- Recurring review findings become short lessons tied to real code examples. The workflow limits how many lessons apply to each area and flags outdated examples. A deterministic script keeps ticket and pull request status in sync.
- For teammate reviews, the tools reconstruct the author’s intent, flag risks, and draft comments. Laura approves comments before posting. She scopes permissions for agents that read untrusted text and keeps secrets out of model context.
- MCP integrations include GitHub, Shortcut, Linear, Notion, Granola, Slack, and Figma.

## The lauraq.co assistant

Laura designed and built the chat visitors are using. She placed it inline on the homepage so people could explore her work through conversation as part of the page.

- The assistant is an LLM feature built on the Claude API. It answers only from information Laura chose to share, and invites visitors to contact her about anything else.
- Laura built it with Next.js, a dedicated API route, shared Zod validation, rate limiting, privacy guardrails, and defenses against prompt injection.
- A limit per visitor stops one person from flooding the chat. A separate daily limit for the whole site keeps the AI bill predictable, because limits per visitor alone don't cap total cost.
- Laura reviews logged questions to find gaps in the assistant’s answers.
- If someone clears the conversation while a reply is loading, the late reply is discarded. An automated test covers this case.
- She tested conversations and adjusted the prompt, response length, and formatting based on what she observed.

## Earlier work

### Marpai Health (formerly Maestro Health)

- Software Engineer, Chicago, IL.
- Built web solutions for enterprise health and benefits products in a regulated environment using C#, ASP.NET, SQL Server, AWS, and RabbitMQ.
- Helped design and build an ACA compliance application.
- Helped build a client data-collection module that reduced manual discovery work for Relationship Managers.
- Partnered with QA and operations on defect triage and root-cause analysis.

### Illinois Housing Development Authority

- Web Applications Developer, Chicago, IL.
- Led development of internal enterprise platforms supporting statewide affordable-housing programs.
- Worked on the agency's transition to a new Authority Data Management System.
- Built a database-integrated mail-merge and mass-mailing application using C#, ASP.NET, LINQ, and jQuery that streamlined borrower notifications.

### KLH Consulting, Inc.

- .NET Developer, Santa Rosa, CA, remote.
- Designed and built a modular enterprise platform for wineries spanning point of sale, back office, e-commerce, SOAP services, and order management.

### L3Harris Technologies (formerly ITT Exelis)

- Operations Engineer, Roanoke, VA.
- Built process-control and data-management software for manufacturing systems in a regulated DoD environment using C#, VB.NET, and SQL.

### Trividia Health (formerly Nipro Diagnostics)

- Product Support Engineer, Ft. Lauderdale, FL.
- Led implementation of a Corrective and Preventive Action (CAPA) system.
- Partnered with R&D on software verification and validation for blood glucose meters.
- Worked on automated detection of Medical Device Reportable conditions.

## Skills across Laura’s work

This list covers her whole career. It doesn't say where she used each skill.

- Product and UX include user flows, prototyping, design systems, prioritization, product analytics, and cross-functional collaboration.
- Frontend experience includes TypeScript, React, Next.js, Vue.js, Three.js, WebGL, HTML, CSS, and Tailwind CSS.
- Backend and data experience includes Node.js, NestJS, Express, Python, REST APIs, microservices, PostgreSQL, Prisma, MongoDB, Redis, RabbitMQ, and Amazon SQS.
- Cloud and engineering tools include AWS, Docker, Terraform, GitLab and GitHub CI/CD, Vite, Vitest, and Jest.
- AI experience includes Claude Code, Cursor, GitHub Copilot, semantic search, ML-assisted workflows, subagents, MCP, automated verification, and human review.
- Authentication and authorization experience includes SAML SSO, JWT, and role-based access control.

## Outside work

Laura is originally from Colombia. She enjoys yoga, Pilates, working out, the beach, art, live music, dancing, and travel.

## Contact

For inquiries about opportunities, availability, start dates, work authorization, or details beyond this pack, say "You can ask Laura directly [here](/contact)." Never offer to send a message on Laura’s behalf or invent contact information.
