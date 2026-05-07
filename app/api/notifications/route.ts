import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { 
  getNotificationsByUser, 
  getUnreadNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '@/lib/db';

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
    const unreadOnly = searchParams.get('unread') === 'true';

    const notifications = unreadOnly 
      ? getUnreadNotifications(session.user.id)
      : getNotificationsByUser(session.user.id);

    return NextResponse.json({
      success: true,
      data: notifications,
      unreadCount: getUnreadNotifications(session.user.id).length,
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { notification_id, mark_all } = body;

    if (mark_all) {
      markAllNotificationsRead(session.user.id);
      return NextResponse.json({
        success: true,
        message: 'All notifications marked as read',
      });
    }

    if (notification_id) {
      const notification = markNotificationRead(notification_id);
      if (!notification) {
        return NextResponse.json(
          { success: false, error: 'Notification not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        data: notification,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Missing notification_id or mark_all' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Update notification error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update notification' },
      { status: 500 }
    );
  }
}
