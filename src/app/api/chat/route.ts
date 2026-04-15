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
    const { messages, conversation_id, model } = body;
    const backendKey = process.env.BACKEND_API_KEY || 'zimshire-dev-secret';

    const payload = {
      messages,
      model,
      user_id: session.user.id,
      conversation_id: conversation_id || null,
      stream: true,
    };

    const res = await fetch(`http://localhost:8000/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'x-api-key': backendKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Backend Error: ${res.status} ${text}` }, { status: res.status });
    }

    // Proxy the OpenAI-compatible stream directly back to Vercel AI SDK
    return new Response(res.body, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      }
    });

  } catch (error) {
    console.error('[API] Chat proxy error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
