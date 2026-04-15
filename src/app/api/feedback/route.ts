import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const backendKey = process.env.BACKEND_API_KEY || 'zimshire-dev-secret';

    // In FastAPI, primitive arguments without a pydantic model default to query params!
    const url = new URL(`http://localhost:8000/v1/feedback`);
    if (body.message_id) url.searchParams.append('message_id', body.message_id);
    url.searchParams.append('rating', body.positive ? '1' : '-1');
    url.searchParams.append('user_id', session.user.id);

    const res = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'x-api-key': backendKey,
      }
    });

    if (!res.ok) {
      throw new Error(`Feedback failed`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API] Feedback error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
