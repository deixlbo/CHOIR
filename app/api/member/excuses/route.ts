import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { 
  getExcusesByMember, 
  createExcuse, 
  getEventById,
  getAttendanceByMemberAndEvent,
  updateAttendance,
} from '@/lib/db';
import type { ExcuseType } from '@/lib/types';

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const excuses = getExcusesByMember(session.user.id);
    const excusesWithEvents = excuses.map(excuse => ({
      ...excuse,
      event: getEventById(excuse.event_id),
    }));

    return NextResponse.json({
      success: true,
      data: excusesWithEvents,
    });
  } catch (error) {
    console.error('Get excuses error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch excuses' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { event_id, excuse_type, reason, supporting_document_url } = body;

    // Validation
    if (!event_id || !excuse_type || !reason) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if event exists
    const event = getEventById(event_id);
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    // Create the excuse
    const excuse = createExcuse({
      member_id: session.user.id,
      event_id,
      excuse_type: excuse_type as ExcuseType,
      reason,
      supporting_document_url,
    });

    return NextResponse.json({
      success: true,
      data: excuse,
      message: 'Excuse submitted successfully',
    });
  } catch (error) {
    console.error('Create excuse error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit excuse' },
      { status: 500 }
    );
  }
}
