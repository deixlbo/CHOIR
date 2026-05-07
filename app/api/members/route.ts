import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession, hashPassword, isAdmin } from '@/lib/auth';
import { getUsers, createUser, createAuditLog } from '@/lib/db';
import type { UserRole } from '@/lib/types';

const createMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  role: z.enum(['member', 'assistant_admin', 'coordinator', 'super_admin'] as const),
  voice_part: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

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
    const role = searchParams.get('role') as UserRole | null;
    const status = searchParams.get('status');
    const voicePart = searchParams.get('voice_part');
    const search = searchParams.get('search')?.toLowerCase();

    let users = getUsers();

    // Filter by role
    if (role) {
      users = users.filter(u => u.role === role);
    }

    // Filter by status
    if (status === 'active') {
      users = users.filter(u => u.is_active);
    } else if (status === 'inactive') {
      users = users.filter(u => !u.is_active);
    }

    // Filter by voice part
    if (voicePart) {
      users = users.filter(u => u.voice_part === voicePart);
    }

    // Search filter
    if (search) {
      users = users.filter(u => 
        u.first_name.toLowerCase().includes(search) ||
        u.last_name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search)
      );
    }

    // Remove password hashes from response
    const safeUsers = users.map(({ password_hash, ...user }) => user);

    return NextResponse.json({
      success: true,
      data: safeUsers,
    });
  } catch (error) {
    console.error('Get members error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session || !isAdmin(session.user)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = createMemberSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { password, ...memberData } = result.data;

    // Check if email already exists
    const existingUsers = getUsers();
    if (existingUsers.some(u => u.email.toLowerCase() === memberData.email.toLowerCase())) {
      return NextResponse.json(
        { success: false, error: 'A user with this email already exists' },
        { status: 400 }
      );
    }

    // Only super_admin can create super_admin or coordinator
    if (['super_admin', 'coordinator'].includes(memberData.role) && session.user.role !== 'super_admin') {
      return NextResponse.json(
        { success: false, error: 'Only super admins can create admin accounts' },
        { status: 403 }
      );
    }

    const password_hash = await hashPassword(password);

    const newUser = createUser({
      ...memberData,
      password_hash,
      is_active: true,
    });

    // Create audit log
    createAuditLog({
      user_id: session.user.id,
      action: 'create',
      entity_type: 'user',
      entity_id: newUser.id,
      new_values: { email: newUser.email, role: newUser.role },
    });

    const { password_hash: _, ...safeUser } = newUser;

    return NextResponse.json({
      success: true,
      data: safeUser,
    });
  } catch (error) {
    console.error('Create member error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
