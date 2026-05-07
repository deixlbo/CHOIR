import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { 
  getAttendanceByMember, 
  getEventById, 
  getEvents, 
  getPenaltiesByMember,
  getAnnouncements,
  getSongAssignmentsByMember,
  getSongById,
} from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const memberId = session.user.id;

    // Get attendance records with event details
    const attendanceRecords = getAttendanceByMember(memberId);
    const attendanceWithEvents = attendanceRecords.map(record => ({
      ...record,
      event: getEventById(record.event_id),
    }));

    // Calculate attendance stats
    const totalRecords = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(a => a.status === 'present').length;
    const lateCount = attendanceRecords.filter(a => a.status === 'late').length;
    const absentCount = attendanceRecords.filter(a => a.status === 'absent').length;
    const excusedCount = attendanceRecords.filter(a => a.status === 'excused').length;
    
    const attendanceRate = totalRecords > 0 
      ? Math.round(((presentCount + lateCount) / totalRecords) * 100) 
      : 100;

    // Get upcoming events
    const now = new Date();
    const allEvents = getEvents();
    const upcomingEvents = allEvents
      .filter(e => e.is_active && new Date(e.date) >= now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);

    // Get penalties
    const penalties = getPenaltiesByMember(memberId);
    const pendingPenalties = penalties.filter(p => p.status === 'pending' || p.status === 'partial');
    const totalPenaltyAmount = pendingPenalties.reduce((sum, p) => sum + p.amount, 0);

    // Get announcements (visible to member role)
    const announcements = getAnnouncements()
      .filter(a => a.target_roles.includes('member') || a.target_roles.includes(session.user.role))
      .slice(0, 5);

    // Get assigned songs
    const songAssignments = getSongAssignmentsByMember(memberId);
    const assignedSongs = songAssignments.map(assignment => ({
      ...assignment,
      song: getSongById(assignment.song_id),
    }));

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: session.user.id,
          first_name: session.user.first_name,
          last_name: session.user.last_name,
          email: session.user.email,
          voice_part: session.user.voice_part,
          qr_code: session.user.qr_code,
        },
        stats: {
          attendanceRate,
          totalEvents: totalRecords,
          eventsAttended: presentCount + lateCount,
          present: presentCount,
          late: lateCount,
          absent: absentCount,
          excused: excusedCount,
          pendingPenalties: pendingPenalties.length,
          totalPenaltyAmount,
        },
        attendanceHistory: attendanceWithEvents.slice(0, 10),
        upcomingEvents,
        announcements,
        assignedSongs,
        penalties: pendingPenalties,
      },
    });
  } catch (error) {
    console.error('Member dashboard error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
