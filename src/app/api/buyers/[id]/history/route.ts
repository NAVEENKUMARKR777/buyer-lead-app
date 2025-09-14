import { NextRequest, NextResponse } from 'next/server';
import { getBuyerHistory } from '@/lib/db/operations';
import { requireAuth } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '5');
    
    const history = await getBuyerHistory(params.id, limit);
    
    return NextResponse.json(history);
  } catch (error) {
    console.error('Error fetching buyer history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch buyer history' },
      { status: 500 }
    );
  }
}
