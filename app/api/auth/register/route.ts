import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { hashPassword, setSessionCookie } from '@/lib/auth';
import { getUserByEmail, createUser, createSession, createAuditLog } from '@/lib/db';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirm_password: z.string(),
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  voice_part: z.string().optional(),
  phone: z.string().optional(),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { email, password, first_name, last_name, voice_part, phone } = result.data;

    // Check if email already exists
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const password_hash = await hashPassword(password);

    // Create user (new registrations are members by default)
    const user = createUser({
      email,
      password_hash,
      first_name,
      last_name,
      role: 'member',
      voice_part,
      phone,
      is_active: true,
    });

    // Create session
    const session = createSession(user.id);

    // Create audit log
    createAuditLog({
      user_id: user.id,
      action: 'create',
      entity_type: 'user',
      entity_id: user.id,
      new_values: { email, first_name, last_name, role: 'member' },
    });

    // Set session cookie
    await setSessionCookie(session.token);

    // Return user without password hash
    const { password_hash: _, ...safeUser } = user;

    return NextResponse.json({
      success: true,
      user: safeUser,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
