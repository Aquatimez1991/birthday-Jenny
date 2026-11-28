import { birthdayStatus, DEFAULT_UNLOCK_AT } from '@/lib/birthday';

export const dynamic = 'force-dynamic';

export function GET() {
  try {
    return Response.json(birthdayStatus(Date.now(), process.env.BIRTHDAY_UNLOCK_AT || DEFAULT_UNLOCK_AT), {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  } catch {
    return Response.json({ error: 'La fecha todavía no está disponible.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
