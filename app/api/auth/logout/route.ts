import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { logoutUser, clearSessionCookie } from '@/lib/auth';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('hic_session')?.value;

    if (token) {
      await logoutUser(token);
    }

    await clearSessionCookie();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Logout error:', error);
    // Even if there's an error, clear the cookie
    await clearSessionCookie();
    return NextResponse.json({ success: true });
  }
}
