import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/server/services/email.service';
import { handleError } from '@/server/utils/errorHandler';
import {
  checkContactDailyLimit,
  checkRateLimit,
  rateLimitHeaders,
  retryAfterSeconds,
  type RateLimitResult,
} from '@/server/utils/rateLimiter';
import { contactDailyLimitMessage } from '@/shared/formatRetryAfter';
import { validateContactForm } from '@/shared/validators/contact.validator';

function rateLimited(result: RateLimitResult, error: string, scope: 'ip' | 'site') {
  const retryAfter = retryAfterSeconds(result);
  return NextResponse.json(
    { ok: false, error, retryAfter, scope },
    {
      status: 429,
      headers: {
        ...rateLimitHeaders(result),
        'Retry-After': retryAfter.toString(),
      },
    }
  );
}

/**
 * Runs a limit check, or returns null when Redis can't be reached. Losing a
 * visitor's message is worse than briefly not limiting the form. The chat
 * route has no such fallback, because its limits bound the Anthropic bill.
 */
async function checkOrNull(
  check: (request: Request) => Promise<RateLimitResult>,
  request: Request
): Promise<RateLimitResult | null> {
  try {
    return await check(request);
  } catch (err) {
    handleError(err, 'Contact rate limit (request allowed)');
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Per-address window first, so a blocked address cannot burn the daily cap.
    const rateLimitResult = await checkOrNull(checkRateLimit, request);

    if (rateLimitResult && !rateLimitResult.success) {
      return rateLimited(
        rateLimitResult,
        'Too many requests. Please try again later.',
        'ip'
      );
    }

    const body = await request.json();

    // Validate the request body using Zod schema
    const validation = validateContactForm(body);
    
    if (!validation.success) {
      const firstError = validation.error.issues[0];
      return NextResponse.json(
        { 
          ok: false, 
          error: firstError.message,
          field: firstError.path[0], // Include which field has the error
        },
        { status: 400 }
      );
    }

    const { name, email, message } = validation.data;

    const fromEmail = process.env.RESEND_FROM_EMAIL;
    const recipientEmail = process.env.RESEND_TO_EMAIL;

    if (!fromEmail || !recipientEmail) {
      throw new Error('RESEND_FROM_EMAIL and RESEND_TO_EMAIL environment variables are required');
    }

    // After validation and config checks, so a rejected body cannot spend
    // the shared daily allowance. The per-IP window above still runs first.
    // Skipped if that check failed, so an outage costs one wait, not two.
    const dailyLimitResult = rateLimitResult
      ? await checkOrNull(checkContactDailyLimit, request)
      : null;

    if (dailyLimitResult && !dailyLimitResult.success) {
      return rateLimited(
        dailyLimitResult,
        contactDailyLimitMessage(retryAfterSeconds(dailyLimitResult)),
        'site'
      );
    }

    await sendEmail({
      from: fromEmail,
      to: recipientEmail,
      replyTo: email,
      subject: `New message from ${name || 'someone fancy'}`,
      text: message,
    });

    return NextResponse.json(
      { ok: true },
      { headers: rateLimitResult ? rateLimitHeaders(rateLimitResult) : {} }
    );
  } catch (err) {
    const { message: errorMessage } = handleError(err, 'Contact API');
    return NextResponse.json(
      { ok: false, error: errorMessage },
      { status: 500 }
    );
  }
}

