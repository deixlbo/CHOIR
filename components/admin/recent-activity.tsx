'use client';

import { 
  UserPlus, 
  LogIn, 
  LogOut, 
  Edit, 
  Trash2, 
  CheckCircle, 
  DollarSign,
  AlertTriangle,
  FileDown,
  Activity,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getRelativeTime } from '@/lib/date-utils';
import type { AuditLog, AuditAction, User } from '@/lib/types';
import { cn } from '@/lib/utils';

interface RecentActivityProps {
  logs: AuditLog[];
  users: User[];
}

const actionConfig: Record<AuditAction, { icon: typeof Activity; color: string; label: string }> = {
  create: { icon: UserPlus, color: 'text-success bg-success/10', label: 'Created' },
  update: { icon: Edit, color: 'text-primary bg-primary/10', label: 'Updated' },
  delete: { icon: Trash2, color: 'text-destructive bg-destructive/10', label: 'Deleted' },
  login: { icon: LogIn, color: 'text-success bg-success/10', label: 'Logged in' },
  logout: { icon: LogOut, color: 'text-muted-foreground bg-muted', label: 'Logged out' },
  attendance_marked: { icon: CheckCircle, color: 'text-primary bg-primary/10', label: 'Marked attendance' },
  payment_recorded: { icon: DollarSign, color: 'text-secondary bg-secondary/20', label: 'Recorded payment' },
  penalty_issued: { icon: AlertTriangle, color: 'text-warning bg-warning/10', label: 'Issued penalty' },
  export_data: { icon: FileDown, color: 'text-muted-foreground bg-muted', label: 'Exported data' },
};

export function RecentActivity({ logs, users }: RecentActivityProps) {
  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user ? `${user.first_name} ${user.last_name}` : 'Unknown User';
  };

  const getUserInitials = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return '??';
    return `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();
  };

  const getActionDescription = (log: AuditLog) => {
    const config = actionConfig[log.action];
    const entityType = log.entity_type.replace('_', ' ');
    
    switch (log.action) {
      case 'login':
        return 'signed in to the system';
      case 'logout':
        return 'signed out of the system';
      case 'create':
        return `created a new ${entityType}`;
      case 'update':
        return `updated a ${entityType}`;
      case 'delete':
        return `deleted a ${entityType}`;
      case 'attendance_marked':
        return 'marked attendance for an event';
      case 'payment_recorded':
        return 'recorded a payment';
      case 'penalty_issued':
        return 'issued a penalty';
      case 'export_data':
        return 'exported data';
      default:
        return config.label.toLowerCase();
    }
  };

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Activity className="w-12 h-12 text-muted-foreground/50 mb-3" />
        <p className="text-sm text-muted-foreground">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {logs.slice(0, 8).map((log) => {
        const config = actionConfig[log.action];
        const Icon = config.icon;

        return (
          <div key={log.id} className="flex items-start gap-3">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {getUserInitials(log.user_id)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium truncate">
                  {getUserName(log.user_id)}
                </span>
                <div className={cn("p-1 rounded", config.color)}>
                  <Icon className="w-3 h-3" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {getActionDescription(log)}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {getRelativeTime(log.created_at)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
