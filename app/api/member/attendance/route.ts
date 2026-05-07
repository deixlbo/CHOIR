import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getAttendanceByMember, getEventById } from '@/lib/db';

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

    // Get all attendance records with event details
    const attendanceRecords = getAttendanceByMember(memberId);
    const recordsWithEvents = attendanceRecords
      .map(record => ({
        ...record,
        event: getEventById(record.event_id),
      }))
      .sort((a, b) => {
        // Sort by event date, most recent first
        const dateA = a.event?.date ? new Date(a.event.date).getTime() : 0;
        const dateB = b.event?.date ? new Date(b.event.date).getTime() : 0;
        return dateB - dateA;
      });

    // Calculate stats
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(a => a.status === 'present').length;
    const late = attendanceRecords.filter(a => a.status === 'late').length;
    const absent = attendanceRecords.filter(a => a.status === 'absent').length;
    const excused = attendanceRecords.filter(a => a.status === 'excused').length;
    
    const attendanceRate = total > 0 
      ? Math.round(((present + late) / total) * 100) 
      : 100;

    return NextResponse.json({
      success: true,
      data: {
        records: recordsWithEvents,
        stats: {
          total,
          present,
          late,
          absent,
          excused,
          attendanceRate,
        },
      },
    });
  } catch (error) {
    console.error('Member attendance error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch attendance' },
      { status: 500 }
    );
  }
}
