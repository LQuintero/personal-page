import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getRedisClientOrNull, set } = vi.hoisted(() => ({
  getRedisClientOrNull: vi.fn(),
  set: vi.fn(),
}));

vi.mock('@/server/utils/redis', () => ({ getRedisClientOrNull }));

const { GET } = await import('./route');

function makeRequest(authorization?: string) {
  return new NextRequest('http://localhost/api/keep-alive', {
    headers: authorization ? { authorization } : {},
  });
}

describe('GET /api/keep-alive', () => {
  beforeEach(() => {
    vi.stubEnv('CRON_SECRET', 'test-secret');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    getRedisClientOrNull.mockReturnValue({ set });
    set.mockResolvedValue('OK');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('writes to Redis when the cron secret matches', async () => {
    const response = await GET(makeRequest('Bearer test-secret'));

    expect(response.status).toBe(200);
    expect(set).toHaveBeenCalledWith('keep-alive', expect.any(String));
  });

  it.each([undefined, 'Bearer wrong'])('refuses authorization %s', async (authorization) => {
    const response = await GET(makeRequest(authorization));

    expect(response.status).toBe(401);
    expect(set).not.toHaveBeenCalled();
  });

  it('refuses every request when CRON_SECRET is not set', async () => {
    vi.stubEnv('CRON_SECRET', '');

    const response = await GET(makeRequest('Bearer '));

    expect(response.status).toBe(401);
    expect(set).not.toHaveBeenCalled();
  });

  it('returns 500 when the write fails, so the cron run shows as failed', async () => {
    set.mockRejectedValue(new Error('redis down'));

    const response = await GET(makeRequest('Bearer test-secret'));

    expect(response.status).toBe(500);
  });

  it('returns 500 when Redis is not configured', async () => {
    getRedisClientOrNull.mockReturnValue(null);

    const response = await GET(makeRequest('Bearer test-secret'));

    expect(response.status).toBe(500);
  });
});
