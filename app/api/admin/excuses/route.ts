import { NextRequest, NextResponse } from 'next/server';
import { getSession, isAdmin } from '@/lib/auth';
import { 
  getExcuses, 
  getPendingExcuses,
  getExcuseById,
  updateExcuse,
  getEventById,
  getUserById,
  getAttendanceByMemberAndEvent,
  updateAttendance,
  createNotification,
} from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || !isAdmin(session.user)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let excuses = status === 'pending' ? getPendingExcuses() : getExcuses();
    
    // Enrich with member and event data
    const enrichedExcuses = excuses.map(excuse => ({
      ...excuse,
      member: getUserById(excuse.member_id),
      event: getEventById(excuse.event_id),
    }));

    return NextResponse.json({
      success: true,
      data: enrichedExcuses,
    });
  } catch (error) {
    console.error('Get excuses error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch excuses' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || !isAdmin(session.user)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { excuse_id, status, admin_notes } = body;

    if (!excuse_id || !status) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status' },
        { status: 400 }
      );
    }

    const excuse = getExcuseById(excuse_id);
    if (!excuse) {
      return NextResponse.json(
        { success: false, error: 'Excuse not found' },
        { status: 404 }
      );
    }

    // Update the excuse
    const updatedExcuse = updateExcuse(excuse_id, {
      status,
      admin_notes,
      reviewed_by: session.user.id,
      reviewed_at: new Date().toISOString(),
    });

    // If approved, update attendance to excused
    if (status === 'approved') {
      const attendance = getAttendanceByMemberAndEvent(excuse.member_id, excuse.event_id);
      if (attendance) {
        updateAttendance(attendance.id, { 
          status: 'excused',
          notes: `Excuse approved: ${excuse.reason}`,
        });
      }
    }

    // Send notification to member
    const event = getEventById(excuse.event_id);
    createNotification({
      user_id: excuse.member_id,
      type: 'system',
      title: `Excuse ${status === 'approved' ? 'Approved' : 'Rejected'}`,
      message: `Your excuse for "${event?.title || 'event'}" has been ${status}.${admin_notes ? ` Note: ${admin_notes}` : ''}`,
      link: '/member/excuses',
      is_read: false,
    });

    return NextResponse.json({
      success: true,
      data: updatedExcuse,
      message: `Excuse ${status} successfully`,
    });
  } catch (error) {
    console.error('Update excuse error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update excuse' },
      { status: 500 }
    );
  }
}
