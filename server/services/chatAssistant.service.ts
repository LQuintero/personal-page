import { SYSTEM_PROMPT } from '@/server/generated/chatPrompt.generated';
import type { ChatMessage } from '@/shared/validators/chat.validator';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';
// Chosen by comparing replies from `npm run check-chat`: it keeps to the facts
// more closely than Haiku 4.5 did, and costs less.
const DEFAULT_MODEL = 'claude-haiku-5-5';
// A backstop, not the primary control on answer length — that's the
// "Length" section in chat/system-prompt.md. This just guarantees a
// runaway answer can't get too long even if the model ignores that
// instruction; 600 tokens is generous enough that a well-behaved answer
// should rarely hit it (an abrupt mid-sentence cutoff is worse than a
// slightly-too-long answer, so don't set this too tight).
const MAX_TOKENS = 600;
// Newer models think before they answer, and thinking counts toward
// max_tokens, so they need more room for the same length of reply.
const MAX_TOKENS_WITH_THINKING = 2000;
const REQUEST_TIMEOUT_MS = 15_000;

function getModel(): string {
  return process.env.CHAT_MODEL || DEFAULT_MODEL;
}

function getLengthSettings(model: string) {
  // Only send optional parameters to models with verified support.
  if (model === DEFAULT_MODEL) {
    return { max_tokens: MAX_TOKENS_WITH_THINKING, output_config: { effort: 'low' } };
  }
  return { max_tokens: model.startsWith('claude-haiku-4-5') ? MAX_TOKENS : MAX_TOKENS_WITH_THINKING };
}

function getApiKey(): string {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY environment variable is not set');
  }
  return apiKey;
}

export interface GetChatReplyResult {
  reply: string;
}

/**
 * Sends the visitor's conversation to the Anthropic API, grounded by the
 * bundled system prompt + facts pack (see chat/system-prompt.md and
 * chat/facts.md, compiled into server/generated/chatPrompt.generated.ts by
 * scripts/build-chat-prompt.mjs). The API key never reaches the browser —
 * this runs server-side only, inside app/api/chat/route.ts.
 */
export async function getChatReply(messages: ChatMessage[]): Promise<GetChatReplyResult> {
  try {
    const apiKey = getApiKey();
    const model = getModel();

    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model,
        ...getLengthSettings(model),
        system: SYSTEM_PROMPT,
        messages: messages.map(({ role, content }) => ({ role, content })),
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Anthropic API responded with ${response.status}`, {
        cause: errorBody,
      });
    }

    const data = await response.json();
    const reply = (data.content || [])
      .filter((block: { type: string }) => block.type === 'text')
      .map((block: { text: string }) => block.text)
      .join('\n')
      .trim();

    return { reply: reply || "I don't have an answer for that one." };
  } catch (error) {
    console.error('Chat assistant service error:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      cause: error instanceof Error ? error.cause : undefined,
      messageCount: messages.length,
    });

    throw new Error('Chat assistant service failed to generate a reply', { cause: error });
  }
}
