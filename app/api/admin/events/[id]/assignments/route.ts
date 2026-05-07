import { NextRequest, NextResponse } from 'next/server';
import { getSession, isAdmin } from '@/lib/auth';
import { 
  getEventById,
  getEventAssignmentsByEvent,
  getUserById,
  getUsers,
  bulkAssignMembersToEvent,
  clearEventAssignments,
  createNotification,
} from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    
    if (!session || !isAdmin(session.user)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id: eventId } = await params;
    
    const event = getEventById(eventId);
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    const assignments = getEventAssignmentsByEvent(eventId);
    const assignedMembers = assignments.map(a => ({
      ...a,
      member: getUserById(a.member_id),
    }));

    // Get all members for selection
    const allMembers = getUsers().filter(u => u.role === 'member' && u.is_active);

    return NextResponse.json({
      success: true,
      data: {
        event,
        assignments: assignedMembers,
        allMembers,
        assignAll: assignments.length === 0, // Default to all members if none assigned
      },
    });
  } catch (error) {
    console.error('Get event assignments error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch assignments' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    
    if (!session || !isAdmin(session.user)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id: eventId } = await params;
    const body = await request.json();
    const { member_ids, assign_all } = body;

    const event = getEventById(eventId);
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    // Clear existing assignments
    clearEventAssignments(eventId);

    if (assign_all) {
      // No specific assignments means all members are expected
      return NextResponse.json({
        success: true,
        message: 'All members assigned to event',
        data: { assignAll: true },
      });
    }

    if (!Array.isArray(member_ids) || member_ids.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No members assigned to event',
        data: { assignments: [] },
      });
    }

    // Create new assignments
    const assignments = bulkAssignMembersToEvent(eventId, member_ids, session.user.id);

    // Send notifications to assigned members
    for (const memberId of member_ids) {
      createNotification({
        user_id: memberId,
        type: 'event_reminder',
        title: 'Event Assignment',
        message: `You have been assigned to: ${event.title} on ${new Date(event.date).toLocaleDateString()}`,
        link: '/member/attendance',
        is_read: false,
      });
    }

    return NextResponse.json({
      success: true,
      message: `${assignments.length} members assigned to event`,
      data: { assignments },
    });
  } catch (error) {
    console.error('Update event assignments error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update assignments' },
      { status: 500 }
    );
  }
}
