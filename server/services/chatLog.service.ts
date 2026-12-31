import type { Redis } from '@upstash/redis';
import { getRedisClientOrNull } from '@/server/utils/redis';

const CHAT_LOG_KEY = 'chat:log';
const CHAT_LOG_MAX_ENTRIES = 500;
const CHAT_LOG_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

// Lazy so importing this module never throws when Upstash env vars are
// missing (the normal state in local dev, where logging just no-ops —
// same degradation as rate limiting).
let redis: Redis | null | undefined;
function getRedis(): Redis | null {
  if (redis === undefined) {
    redis = getRedisClientOrNull();
  }
  return redis;
}

export type ChatLogEntry = {
  ts: string; // ISO timestamp
  question: string;
  answered: boolean;
  outcome?: ReplyOutcome; // Historical entries only have the boolean.
};

type ReplyOutcome = 'answered' | 'partial' | 'redirected' | 'unanswered';

// Heuristic for reviewing the question log. Keep these phrases in sync with
// chat/system-prompt.md. A contact link alone doesn't imply a missing answer.
export function classifyReply(reply: string): ReplyOutcome {
  const text = reply.trim().replace(/[‘’]/g, "'").toLowerCase();
  if (!text || /i'm not sure about that one|i don't have an answer for that one/.test(text)) {
    return 'unanswered';
  }
  const gap = text.search(/i don't have (?:a year count|information)|i can't confirm/);
  if (gap >= 0) return gap === 0 ? 'unanswered' : 'partial';

  const redirect = text.search(/i stick to laura's work|that's a little outside my lane|laura can discuss|you can ask laura directly|you can reach laura \[here\]/);
  if (redirect >= 0) return redirect === 0 ? 'redirected' : 'partial';
  return 'answered';
}

// One round trip. Entries are JSON from Date#toISOString, so the timestamp
// strings sort in time order and the cutoff uses that same format.
const PRUNE_EXPIRED_CHAT_LOG_SCRIPT = `
local key = KEYS[1]
local cutoff = ARGV[1]
local entries = redis.call('LRANGE', key, 0, -1)
for _, raw in ipairs(entries) do
  if type(raw) == 'string' then
    local ok, decoded = pcall(cjson.decode, raw)
    if ok and type(decoded) == 'table' and type(decoded.ts) == 'string' and decoded.ts < cutoff then
      redis.call('LREM', key, 1, raw)
    end
  end
end
return 0
`;

/** Drops questions older than 30 days. Newer entries written alongside them stay. */
async function pruneExpiredChatLog(client: Redis): Promise<void> {
  const cutoff = new Date(Date.now() - CHAT_LOG_MAX_AGE_MS).toISOString();
  await client.eval(PRUNE_EXPIRED_CHAT_LOG_SCRIPT, [CHAT_LOG_KEY], [cutoff]);
}

export async function logChatMessage(entry: ChatLogEntry): Promise<void> {
  try {
    const client = getRedis();
    if (!client) return;

    await client
      .pipeline()
      .lpush(CHAT_LOG_KEY, JSON.stringify(entry))
      .ltrim(CHAT_LOG_KEY, 0, CHAT_LOG_MAX_ENTRIES - 1)
      .exec();

    await pruneExpiredChatLog(client);
  } catch {
    // Logging must never break the chat — swallow and move on.
  }
}
