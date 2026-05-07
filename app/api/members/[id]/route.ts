import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession, hashPassword, isAdmin, isSuperAdmin } from '@/lib/auth';
import { getUserById, updateUser, deleteUser, createAuditLog, deleteUserSessions } from '@/lib/db';

const updateMemberSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  first_name: z.string().min(1, 'First name is required').optional(),
  last_name: z.string().min(1, 'Last name is required').optional(),
  role: z.enum(['member', 'assistant_admin', 'coordinator', 'super_admin'] as const).optional(),
  voice_part: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  is_active: z.boolean().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
});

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
    const user = getUserById(id);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Member not found' },
        { status: 404 }
      );
    }

    // Members can only view their own profile
    if (!isAdmin(session.user) && session.user.id !== id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const { password_hash, ...safeUser } = user;

    return NextResponse.json({
      success: true,
      data: safeUser,
    });
  } catch (error) {
    console.error('Get member error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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
    const user = getUserById(id);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Member not found' },
        { status: 404 }
      );
    }

    // Only admins can update other users, members can only update themselves
    if (!isAdmin(session.user) && session.user.id !== id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const result = updateMemberSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { password, ...updateData } = result.data;

    // Only super_admin can change roles to super_admin or coordinator
    if (updateData.role && ['super_admin', 'coordinator'].includes(updateData.role)) {
      if (!isSuperAdmin(session.user)) {
        return NextResponse.json(
          { success: false, error: 'Only super admins can assign admin roles' },
          { status: 403 }
        );
      }
    }

    // Non-admins cannot change their role or active status
    if (!isAdmin(session.user)) {
      delete updateData.role;
      delete updateData.is_active;
    }

    // Prepare update object
    const updates: Record<string, unknown> = { ...updateData };

    // Handle password change
    if (password) {
      updates.password_hash = await hashPassword(password);
    }

    // Store old values for audit log
    const oldValues = {
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
      voice_part: user.voice_part,
      is_active: user.is_active,
    };

    const updatedUser = updateUser(id, updates);

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, error: 'Failed to update member' },
        { status: 500 }
      );
    }

    // Create audit log
    createAuditLog({
      user_id: session.user.id,
      action: 'update',
      entity_type: 'user',
      entity_id: id,
      old_values: oldValues,
      new_values: updateData,
    });

    const { password_hash: _, ...safeUser } = updatedUser;

    return NextResponse.json({
      success: true,
      data: safeUser,
    });
  } catch (error) {
    console.error('Update member error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const { id } = await params;
    const user = getUserById(id);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Member not found' },
        { status: 404 }
      );
    }

    // Cannot delete yourself
    if (session.user.id === id) {
      return NextResponse.json(
        { success: false, error: 'You cannot delete your own account' },
        { status: 400 }
      );
    }

    // Only super_admin can delete admin accounts
    if (['super_admin', 'coordinator'].includes(user.role) && !isSuperAdmin(session.user)) {
      return NextResponse.json(
        { success: false, error: 'Only super admins can delete admin accounts' },
        { status: 403 }
      );
    }

    // Delete user sessions first
    deleteUserSessions(id);

    // Delete user
    const success = deleteUser(id);

    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete member' },
        { status: 500 }
      );
    }

    // Create audit log
    createAuditLog({
      user_id: session.user.id,
      action: 'delete',
      entity_type: 'user',
      entity_id: id,
      old_values: { email: user.email, first_name: user.first_name, last_name: user.last_name },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete member error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
