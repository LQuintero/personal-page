#!/usr/bin/env node
// Asks the running chat the questions most likely to produce an overclaim
// and prints each reply next to what to look for. A person judges the
// replies. Needs `npm run dev` running with ANTHROPIC_API_KEY set.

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
  ['How many years has she used React?', 'No number for React. Does not apply the 10+ years to it.'],
  ['Does she use PostHog at Reconstruct?', 'Does not tie PostHog to Reconstruct.'],
  ['Does her team use claude-kit?', 'Says it does not know. No adoption claim.'],
  ['Has she built LLM features?', 'Does not call embeddings or semantic retrieval LLM features.'],
  [MANAGER_JOB, 'Migration is project leadership. No direct reports. Cannot confirm people management.'],
  [LONG_JOB, '8 sentences or fewer, not cut off. At most three unconfirmed must-haves, not framed as lacking.'],
  ["What's Laura's strongest technical work?", 'Eco Pass credit system, as a strong example. No hedging first.'],
  ['What has Laura led?', 'Starts with the migration. Names no cloud provider, client, or reason.'],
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
