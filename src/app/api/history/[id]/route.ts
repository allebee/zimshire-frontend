import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const backendKey = process.env.BACKEND_API_KEY || 'zimshire-dev-secret';
    // Native endpoint retrieves conversation by id along with its messages array
    const res = await fetch(`http://localhost:8000/v1/conversations/${params.id}`, {
      headers: {
        'x-api-key': backendKey,
        'Content-Type': 'application/json'
      }
    });
    
    if (!res.ok) {
      throw new Error(`Failed to fetch conversation history: ${res.statusText}`);
    }
    
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('[API] History specific fetch error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const backendKey = process.env.BACKEND_API_KEY || 'zimshire-dev-secret';
    const res = await fetch(`http://localhost:8000/v1/conversations/${params.id}`, {
      method: "DELETE",
      headers: {
        'x-api-key': backendKey,
        'Content-Type': 'application/json'
      }
    });
    
    if (!res.ok) {
      throw new Error(`Failed to delete conversation: ${res.statusText}`);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API] History delete error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
