import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { 
  getSongs, 
  getSongById,
  getSongAssignmentsByMember,
  getSongProgressByMemberAndSong,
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

    // Get all active songs
    const allSongs = getSongs().filter(s => s.is_active);

    // Get member's song assignments
    const assignments = getSongAssignmentsByMember(memberId);
    
    // Build assigned songs with full details
    const assignedSongs = assignments.map(assignment => {
      const song = getSongById(assignment.song_id);
      const progress = song ? getSongProgressByMemberAndSong(memberId, song.id) : undefined;
      
      return {
        ...song,
        assignment,
        progress,
      };
    }).filter(s => s.id); // Filter out any with missing songs

    return NextResponse.json({
      success: true,
      data: {
        allSongs,
        assignedSongs,
      },
    });
  } catch (error) {
    console.error('Member songs error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch songs' },
      { status: 500 }
    );
  }
}
