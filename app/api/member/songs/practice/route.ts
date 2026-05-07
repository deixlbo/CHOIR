import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { 
  getSongById,
  getSongProgressByMemberAndSong,
  createSongProgress,
  updateSongProgress,
} from '@/lib/db';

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
    const { song_id } = body;

    if (!song_id) {
      return NextResponse.json(
        { success: false, error: 'Missing song_id' },
        { status: 400 }
      );
    }

    // Check if song exists
    const song = getSongById(song_id);
    if (!song) {
      return NextResponse.json(
        { success: false, error: 'Song not found' },
        { status: 404 }
      );
    }

    const memberId = session.user.id;
    
    // Check if progress record exists
    const existingProgress = getSongProgressByMemberAndSong(memberId, song_id);
    
    if (existingProgress) {
      // Update existing progress
      const updated = updateSongProgress(existingProgress.id, {
        practice_confirmed: true,
        practice_confirmed_at: new Date().toISOString(),
      });
      return NextResponse.json({
        success: true,
        data: updated,
        message: 'Practice confirmed',
      });
    } else {
      // Create new progress record
      const progress = createSongProgress({
        song_id,
        member_id: memberId,
        progress_percentage: 100,
        practice_confirmed: true,
        practice_confirmed_at: new Date().toISOString(),
      });
      return NextResponse.json({
        success: true,
        data: progress,
        message: 'Practice confirmed',
      });
    }
  } catch (error) {
    console.error('Confirm practice error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to confirm practice' },
      { status: 500 }
    );
  }
}
