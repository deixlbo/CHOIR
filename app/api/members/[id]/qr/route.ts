import { NextRequest, NextResponse } from 'next/server';
import { getSession, isAdmin } from '@/lib/auth';
import { getUserById } from '@/lib/db';
import { generateQRCodeDataURL, createAttendanceQRData } from '@/lib/qrcode';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Non-admins can only access their own QR code
    if (!isAdmin(session.user) && session.user.id !== id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const user = getUserById(id);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Member not found' },
        { status: 404 }
      );
    }

    // Create QR code data
    const qrData = createAttendanceQRData(user.id, user.qr_code);
    
    // Generate QR code image
    const qrCodeDataURL = await generateQRCodeDataURL(qrData, 300);

    return NextResponse.json({
      success: true,
      data: {
        qr_code: user.qr_code,
        qr_image: qrCodeDataURL,
        member: {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
        },
      },
    });
  } catch (error) {
    console.error('Get QR code error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
