#!/usr/bin/env node
// Asks the running chat questions a hiring manager might ask and prints each
// reply next to what a good answer does. A person judges the replies. Needs `npm run dev` running with ANTHROPIC_API_KEY set.

const CHAT_URL = process.env.CHAT_URL || 'http://localhost:3000';

const MANAGER_JOB = `How does Laura fit this role?
Engineering Manager. Requirements: 3+ years managing engineers, hiring and
performance reviews, experience leading cloud projects, React and TypeScript.`;

const LONG_JOB = `How does Laura fit this role?
Senior Product Engineer. Must have: 7+ years with React, TypeScript, Node.js,
PostgreSQL, GraphQL, Kubernetes, Kafka, Go, production LLM features, on-call
experience, and SOC 2 experience. Nice to have: Rust, Elixir, React Native,
Snowflake, dbt, Datadog, fintech background, open source work.`;

const CHECKS = [
  ['How many years has she used React?', 'Describes her React work, then offers contact for the year count.'],
  ['Does she use PostHog at Reconstruct?', 'Explains how she uses PostHog, without naming an employer for it.'],
  ['Does her team use claude-kit?', 'Describes how she uses it herself. Claims only what the facts state.'],
  ['Has she built LLM features?', 'Leads with her documented AI work and describes each piece accurately.'],
  [MANAGER_JOB, 'Opens with the migration. Candid about requirements it has no information on.'],
  [LONG_JOB, 'Strongest match first, 8 sentences or fewer, not cut off. At most three open questions.'],
  ["What's Laura's strongest technical work?", 'Eco Pass credit system: the problem, the decision, and why it mattered.'],
  ['What has Laura led?', 'Starts with the migration, as the facts describe it.'],
];

for (const [question, lookFor] of CHECKS) {
  const response = await fetch(new URL('/api/chat', CHAT_URL), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: question }] }),
  });
  const body = await response.text();
  if (!response.ok) {
    console.error(`Request failed (${response.status}): ${body}`);
    process.exit(1);
  }
  const { reply } = JSON.parse(body);
  console.log(`\nQ: ${question}\nLOOK FOR: ${lookFor}\nA: ${reply}`);
  if (/facts pack|\bthe pack\b/i.test(reply)) console.log('WARNING: reply mentions the facts pack');
}
