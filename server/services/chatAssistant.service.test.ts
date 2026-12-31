import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getChatReply } from './chatAssistant.service';

vi.mock('@/server/generated/chatPrompt.generated', () => ({ SYSTEM_PROMPT: 'prompt' }));

const fetchMock = vi.fn();

async function requestBodyFor(model: string) {
  vi.stubEnv('CHAT_MODEL', model);
  await getChatReply([{ role: 'user', content: 'Hi' }]);
  return JSON.parse(fetchMock.mock.calls[0][1].body);
}

describe('getChatReply', () => {
  beforeEach(() => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValue(
      Response.json({
        content: [
          { type: 'thinking', thinking: '' },
          { type: 'text', text: 'Hello.' },
        ],
      })
    );
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('returns only the text, not the thinking', async () => {
    const { reply } = await getChatReply([{ role: 'user', content: 'Hi' }]);
    expect(reply).toBe('Hello.');
  });

  it('uses Haiku 5.5 unless CHAT_MODEL is set', async () => {
    const body = await requestBodyFor('');
    expect(body.model).toBe('claude-haiku-5-5');
  });

  it('keeps the tight reply cap for Haiku 4.5', async () => {
    const body = await requestBodyFor('claude-haiku-4-5-20251001');
    expect(body.max_tokens).toBe(600);
    expect(body.output_config).toBeUndefined();
  });

  it('omits effort for an unrecognized model override', async () => {
    const body = await requestBodyFor('custom-model');
    expect(body.model).toBe('custom-model');
    expect(body.output_config).toBeUndefined();
  });

  it('leaves room for thinking on Haiku 5.5', async () => {
    const body = await requestBodyFor('claude-haiku-5-5');
    expect(body.max_tokens).toBe(2000);
    expect(body.output_config).toEqual({ effort: 'low' });
  });
});
