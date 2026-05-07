import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getPenaltiesByMember, getEventById, getPaymentsByPenalty } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const penalties = getPenaltiesByMember(session.user.id);
    
    // Enrich with event data
    const penaltiesWithEvents = penalties.map(penalty => ({
      ...penalty,
      event: penalty.event_id ? getEventById(penalty.event_id) : undefined,
    }));

    // Sort by date, most recent first
    penaltiesWithEvents.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    // Calculate stats
    const total = penalties.reduce((sum, p) => sum + p.amount, 0);
    const paid = penalties
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);
    const pending = penalties
      .filter(p => p.status === 'pending' || p.status === 'partial')
      .reduce((sum, p) => sum + p.amount, 0);

    return NextResponse.json({
      success: true,
      data: {
        penalties: penaltiesWithEvents,
        stats: {
          total,
          paid,
          pending,
        },
      },
    });
  } catch (error) {
    console.error('Member penalties error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch penalties' },
      { status: 500 }
    );
  }
}
