import { birthdayStatus, DEFAULT_UNLOCK_AT } from '@/lib/birthday';
import { getLetter } from '@/lib/server/letter';

export const dynamic = 'force-dynamic';

export function GET() {
  const headers = { 'Cache-Control': 'no-store, max-age=0' };
  try {
    if (!birthdayStatus(Date.now(), process.env.BIRTHDAY_UNLOCK_AT || DEFAULT_UNLOCK_AT).unlocked) {
      return Response.json({ error: 'La historia comienza a medianoche.' }, { status: 403, headers });
    }
    return Response.json(getLetter(), { headers });
  } catch {
    return Response.json({ error: 'No se pudo abrir la carta.' }, { status: 503, headers });
  }
}
