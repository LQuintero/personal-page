import { NextRequest, NextResponse } from 'next/server';
import { handleError } from '@/server/utils/errorHandler';
import { getRedisClientOrNull } from '@/server/utils/redis';

export const dynamic = 'force-dynamic';

const KEEP_ALIVE_KEY = 'keep-alive';

/**
 * Called daily by the Vercel cron in vercel.json. Upstash removes free
 * databases that sit unused, and this site only touches Redis when someone
 * uses the chat or contact form, so one small write a day keeps it active.
 *
 * Vercel sends CRON_SECRET as a bearer token. Without the secret configured,
 * every request is refused.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const redis = getRedisClientOrNull();
    if (!redis) {
      throw new Error('Redis is not configured');
    }

    await redis.set(KEEP_ALIVE_KEY, new Date().toISOString());
    return NextResponse.json({ ok: true });
  } catch (err) {
    // A 500 marks the cron run as failed in Vercel's logs.
    const { message } = handleError(err, 'Keep-alive cron');
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
