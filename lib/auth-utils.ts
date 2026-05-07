// Holy Infant Choir System - Client-safe Authentication Utilities
// These utilities can be safely imported in both Client and Server Components

import type { UserRole } from './types';

// Check if user has required role
export const hasRole = (user: { role: UserRole }, allowedRoles: UserRole[]): boolean => {
  return allowedRoles.includes(user.role);
};

// Check if user is admin (super_admin, coordinator, or assistant_admin)
export const isAdmin = (user: { role: UserRole }): boolean => {
  return hasRole(user, ['super_admin', 'coordinator', 'assistant_admin']);
};

// Check if user is super admin or coordinator
export const isCoordinatorOrAbove = (user: { role: UserRole }): boolean => {
  return hasRole(user, ['super_admin', 'coordinator']);
};

// Check if user is super admin
export const isSuperAdmin = (user: { role: UserRole }): boolean => {
  return user.role === 'super_admin';
};

// Role display names
export const getRoleDisplayName = (role: UserRole): string => {
  const names: Record<UserRole, string> = {
    super_admin: 'Super Administrator',
    coordinator: 'Choir Coordinator',
    assistant_admin: 'Assistant Administrator',
    member: 'Choir Member',
  };
  return names[role] || role;
};

// Role badge colors (Tailwind classes)
export const getRoleBadgeColor = (role: UserRole): string => {
  const colors: Record<UserRole, string> = {
    super_admin: 'bg-secondary text-secondary-foreground',
    coordinator: 'bg-primary text-primary-foreground',
    assistant_admin: 'bg-primary/80 text-primary-foreground',
    member: 'bg-muted text-muted-foreground',
  };
  return colors[role] || 'bg-muted text-muted-foreground';
};
