// Holy Infant Choir System - Authentication Utilities

import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { 
  getUserByEmail, 
  getUserById, 
  createSession, 
  getSessionByToken, 
  deleteSession,
  createAuditLog,
} from './db';
import type { User, UserRole } from './types';

const SESSION_COOKIE_NAME = 'hic_session';

// Hash password
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};

// Verify password
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

// Login user
export const loginUser = async (
  email: string, 
  password: string,
  ipAddress?: string,
  userAgent?: string
): Promise<{ success: boolean; user?: Omit<User, 'password_hash'>; token?: string; error?: string }> => {
  const user = getUserByEmail(email);
  
  if (!user) {
    return { success: false, error: 'Invalid email or password' };
  }

  if (!user.is_active) {
    return { success: false, error: 'Your account has been deactivated. Please contact an administrator.' };
  }

  const isValidPassword = await verifyPassword(password, user.password_hash);
  
  if (!isValidPassword) {
    return { success: false, error: 'Invalid email or password' };
  }

  // Create session
  const session = createSession(user.id);

  // Create audit log
  createAuditLog({
    user_id: user.id,
    action: 'login',
    entity_type: 'session',
    entity_id: session.id,
    ip_address: ipAddress,
    user_agent: userAgent,
  });

  // Return user without password hash
  const { password_hash, ...safeUser } = user;
  
  return { 
    success: true, 
    user: safeUser,
    token: session.token 
  };
};

// Logout user
export const logoutUser = async (token: string): Promise<boolean> => {
  const session = getSessionByToken(token);
  
  if (session) {
    createAuditLog({
      user_id: session.user_id,
      action: 'logout',
      entity_type: 'session',
      entity_id: session.id,
    });
    
    return deleteSession(token);
  }
  
  return false;
};

// Get current session from cookies
export const getSession = async (): Promise<{ user: Omit<User, 'password_hash'>; token: string } | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  
  if (!token) {
    return null;
  }

  const session = getSessionByToken(token);
  
  if (!session) {
    return null;
  }

  // Check if session is expired
  if (new Date(session.expires_at) < new Date()) {
    deleteSession(token);
    return null;
  }

  const user = getUserById(session.user_id);
  
  if (!user || !user.is_active) {
    deleteSession(token);
    return null;
  }

  const { password_hash, ...safeUser } = user;
  
  return { user: safeUser, token };
};

// Set session cookie
export const setSessionCookie = async (token: string): Promise<void> => {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  });
};

// Clear session cookie
export const clearSessionCookie = async (): Promise<void> => {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
};

// Re-export client-safe utilities for backward compatibility in Server Components
export {
  hasRole,
  isAdmin,
  isCoordinatorOrAbove,
  isSuperAdmin,
  getRoleDisplayName,
  getRoleBadgeColor,
} from './auth-utils';
