'use client';

import { useEffect, useState } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertCircle,
  TrendingUp,
  DollarSign,
  Music,
  Bell,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import type { Event, Attendance, Announcement, Penalty, SongAssignment, Song } from '@/lib/types';

interface DashboardData {
  user: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    voice_part?: string;
    qr_code: string;
  };
  stats: {
    attendanceRate: number;
    totalEvents: number;
    eventsAttended: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    pendingPenalties: number;
    totalPenaltyAmount: number;
  };
  attendanceHistory: (Attendance & { event?: Event })[];
  upcomingEvents: Event[];
  announcements: Announcement[];
  assignedSongs: (SongAssignment & { song?: Song })[];
  penalties: Penalty[];
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  description,
  trend,
  className,
}: { 
  title: string; 
  value: string | number; 
  icon: React.ElementType;
  description?: string;
  trend?: { value: number; positive: boolean };
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div className={`flex items-center text-xs mt-1 ${trend.positive ? 'text-green-600' : 'text-red-600'}`}>
            <TrendingUp className={`h-3 w-3 mr-1 ${!trend.positive && 'rotate-180'}`} />
            {trend.value}% from last month
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getStatusColor(status: string) {
  switch (status) {
    case 'present': return 'bg-green-500/10 text-green-700 border-green-200';
    case 'late': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
    case 'absent': return 'bg-red-500/10 text-red-700 border-red-200';
    case 'excused': return 'bg-blue-500/10 text-blue-700 border-blue-200';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'present': return CheckCircle2;
    case 'late': return Clock;
    case 'absent': return XCircle;
    case 'excused': return AlertCircle;
    default: return Calendar;
  }
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case 'urgent': return 'bg-red-500/10 text-red-700 border-red-200';
    case 'high': return 'bg-orange-500/10 text-orange-700 border-orange-200';
    case 'normal': return 'bg-blue-500/10 text-blue-700 border-blue-200';
    case 'low': return 'bg-muted text-muted-foreground';
    default: return 'bg-muted text-muted-foreground';
  }
}

export default function MemberDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await fetch('/api/member/dashboard');
        const result = await response.json();
        
        if (result.success) {
          setData(result.data);
        } else {
          setError(result.error || 'Failed to load dashboard');
        }
      } catch (err) {
        setError('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 lg:p-8">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error || 'Failed to load dashboard'}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
          Welcome back, {data.user.first_name}!
        </h1>
        <p className="text-muted-foreground">
          {data.user.voice_part ? `${data.user.voice_part} Section` : 'Choir Member'} - 
          Here&apos;s your attendance summary and upcoming events.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Attendance Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.attendanceRate}%</div>
            <Progress value={data.stats.attendanceRate} className="mt-2 h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {data.stats.eventsAttended} of {data.stats.totalEvents} events
            </p>
          </CardContent>
        </Card>

        <StatCard
          title="Events Attended"
          value={data.stats.eventsAttended}
          icon={CheckCircle2}
          description={`${data.stats.present} on time, ${data.stats.late} late`}
        />

        <StatCard
          title="Absences"
          value={data.stats.absent}
          icon={XCircle}
          description={`${data.stats.excused} excused`}
        />

        <Card className={data.stats.pendingPenalties > 0 ? 'border-destructive/50' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Fines</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.stats.totalPenaltyAmount > 0 ? `₱${data.stats.totalPenaltyAmount.toFixed(2)}` : '₱0.00'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {data.stats.pendingPenalties} pending {data.stats.pendingPenalties === 1 ? 'fine' : 'fines'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Events */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Your next scheduled activities</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/member/attendance">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.upcomingEvents.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                No upcoming events scheduled
              </p>
            ) : (
              <div className="space-y-3">
                {data.upcomingEvents.map(event => (
                  <div 
                    key={event.id} 
                    className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex flex-col items-center justify-center min-w-[48px] h-12 rounded-lg bg-primary/10 text-primary">
                      <span className="text-xs font-medium">
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-lg font-bold leading-none">
                        {new Date(event.date).getDate()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{event.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {event.start_time} - {event.end_time}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{event.location}</p>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {event.event_type.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Attendance */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Attendance</CardTitle>
              <CardDescription>Your latest attendance records</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/member/attendance">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.attendanceHistory.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                No attendance records yet
              </p>
            ) : (
              <div className="space-y-3">
                {data.attendanceHistory.slice(0, 5).map(record => {
                  const StatusIcon = getStatusIcon(record.status);
                  return (
                    <div 
                      key={record.id}
                      className="flex items-center gap-3 p-3 rounded-lg border"
                    >
                      <div className={`p-2 rounded-full ${getStatusColor(record.status)}`}>
                        <StatusIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{record.event?.title || 'Unknown Event'}</p>
                        <p className="text-sm text-muted-foreground">
                          {record.event?.date ? new Date(record.event.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          }) : 'Unknown date'}
                        </p>
                      </div>
                      <Badge variant="outline" className={getStatusColor(record.status)}>
                        {record.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Announcements */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Announcements
              </CardTitle>
              <CardDescription>Latest news and updates</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/member/announcements">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.announcements.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                No announcements at this time
              </p>
            ) : (
              <div className="space-y-3">
                {data.announcements.slice(0, 3).map(announcement => (
                  <div 
                    key={announcement.id}
                    className="p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{announcement.title}</p>
                      {announcement.is_pinned && (
                        <Badge variant="secondary" className="shrink-0">Pinned</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {announcement.content}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className={getPriorityColor(announcement.priority)}>
                        {announcement.priority}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(announcement.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Assigned Songs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Music className="h-5 w-5" />
                Assigned Songs
              </CardTitle>
              <CardDescription>Songs you need to practice</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/member/songs">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.assignedSongs.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                No songs assigned yet
              </p>
            ) : (
              <div className="space-y-3">
                {data.assignedSongs.slice(0, 4).map(assignment => (
                  <div 
                    key={assignment.id}
                    className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                  >
                    <div className="p-2 rounded-full bg-primary/10">
                      <Music className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{assignment.song?.title || 'Unknown Song'}</p>
                      {assignment.song?.composer && (
                        <p className="text-sm text-muted-foreground truncate">
                          by {assignment.song.composer}
                        </p>
                      )}
                    </div>
                    {assignment.deadline && (
                      <Badge variant="outline" className="shrink-0">
                        Due {new Date(assignment.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/member/my-qr">
                <QrCode className="mr-2 h-4 w-4" />
                Show My QR Code
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/member/excuses">
                <AlertCircle className="mr-2 h-4 w-4" />
                Submit Excuse
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/member/attendance">
                <Calendar className="mr-2 h-4 w-4" />
                View Full History
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QrCode(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="5" height="5" x="3" y="3" rx="1" />
      <rect width="5" height="5" x="16" y="3" rx="1" />
      <rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
      <path d="M21 21v.01" />
      <path d="M12 7v3a2 2 0 0 1-2 2H7" />
      <path d="M3 12h.01" />
      <path d="M12 3h.01" />
      <path d="M12 16v.01" />
      <path d="M16 12h1" />
      <path d="M21 12v.01" />
      <path d="M12 21v-1" />
    </svg>
  );
}
