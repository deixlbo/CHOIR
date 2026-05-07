import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession, isAdmin } from '@/lib/auth';
import { 
  getAttendance, 
  getAttendanceByEvent, 
  createAttendance, 
  getEventById,
  getUserById,
  getUsers,
  createAuditLog,
  createPenalty,
  getActivePenaltyConfigs,
} from '@/lib/db';
import { isWithinGracePeriod } from '@/lib/date-utils';
import { isWithinRadius } from '@/lib/geo';
import type { AttendanceStatus } from '@/lib/types';

const markAttendanceSchema = z.object({
  event_id: z.string().min(1, 'Event ID is required'),
  member_id: z.string().min(1, 'Member ID is required'),
  status: z.enum(['present', 'late', 'absent', 'excused'] as const).optional(),
  check_in_method: z.enum(['qr_scan', 'manual', 'kiosk', 'selfie'] as const),
  selfie_url: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('event_id');
    const memberId = searchParams.get('member_id');

    let records;
    
    if (eventId) {
      records = getAttendanceByEvent(eventId);
    } else {
      records = getAttendance();
    }

    // Non-admins can only see their own attendance
    if (!isAdmin(session.user)) {
      records = records.filter(r => r.member_id === session.user.id);
    } else if (memberId) {
      records = records.filter(r => r.member_id === memberId);
    }

    // Enrich with user and event data
    const users = getUsers();
    const enrichedRecords = records.map(record => {
      const member = users.find(u => u.id === record.member_id);
      const event = getEventById(record.event_id);
      return {
        ...record,
        member: member ? {
          id: member.id,
          first_name: member.first_name,
          last_name: member.last_name,
          email: member.email,
          voice_part: member.voice_part,
        } : null,
        event: event ? {
          id: event.id,
          title: event.title,
          date: event.date,
          event_type: event.event_type,
        } : null,
      };
    });

    return NextResponse.json({
      success: true,
      data: enrichedRecords,
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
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
    const result = markAttendanceSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { event_id, member_id, check_in_method, selfie_url, latitude, longitude, notes } = result.data;

    // Verify event exists
    const event = getEventById(event_id);
    if (!event) {
      return NextResponse.json(
        { success: false, error: 'Event not found' },
        { status: 404 }
      );
    }

    // Verify member exists
    const member = getUserById(member_id);
    if (!member) {
      return NextResponse.json(
        { success: false, error: 'Member not found' },
        { status: 404 }
      );
    }

    // Non-admins can only mark their own attendance
    if (!isAdmin(session.user) && session.user.id !== member_id) {
      return NextResponse.json(
        { success: false, error: 'You can only mark your own attendance' },
        { status: 403 }
      );
    }

    // Check geo-location if enabled and coordinates provided
    if (event.latitude && event.longitude && event.geo_radius && latitude && longitude) {
      const withinRadius = isWithinRadius(
        latitude,
        longitude,
        event.latitude,
        event.longitude,
        event.geo_radius
      );
      
      if (!withinRadius) {
        return NextResponse.json(
          { success: false, error: 'You are not within the allowed location radius for this event' },
          { status: 400 }
        );
      }
    }

    // Determine attendance status
    const now = new Date();
    const checkInTime = now.toISOString();
    let status: AttendanceStatus;

    if (result.data.status) {
      // Manual override by admin
      status = result.data.status;
    } else {
      // Automatic determination
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const withinGrace = isWithinGracePeriod(event.start_time, now, event.grace_period_minutes);
      status = withinGrace ? 'present' : 'late';
    }

    // Create attendance record
    const attendance = createAttendance({
      event_id,
      member_id,
      status,
      check_in_time: checkInTime,
      check_in_method,
      selfie_url,
      latitude,
      longitude,
      notes,
      marked_by: isAdmin(session.user) && session.user.id !== member_id ? session.user.id : undefined,
    });

    // Create audit log
    createAuditLog({
      user_id: session.user.id,
      action: 'attendance_marked',
      entity_type: 'attendance',
      entity_id: attendance.id,
      new_values: { event_id, member_id, status },
    });

    // Auto-create penalty for late attendance if configured
    if (status === 'late') {
      const penaltyConfigs = getActivePenaltyConfigs();
      const lateConfig = penaltyConfigs.find(pc => pc.penalty_type === 'late');
      
      if (lateConfig) {
        createPenalty({
          member_id,
          event_id,
          penalty_type: 'late',
          amount: lateConfig.amount,
          reason: `Late arrival to ${event.title}`,
          status: 'pending',
          created_by: session.user.id,
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: attendance,
      message: status === 'present' 
        ? 'Attendance marked successfully!' 
        : `Attendance marked as ${status}. You arrived after the grace period.`,
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
