import { 
  Users, 
  Calendar, 
  DollarSign, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { AdminHeader } from '@/components/admin/admin-header';
import { StatCard } from '@/components/admin/stat-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { 
  getUsers, 
  getUpcomingEvents, 
  getAttendanceStats, 
  getFinancialStats,
  getRecentAuditLogs,
  getActiveAnnouncements,
} from '@/lib/db';
import { formatDate, formatTime, getRelativeTime } from '@/lib/date-utils';
import { AttendanceChart } from '@/components/admin/attendance-chart';
import { RecentActivity } from '@/components/admin/recent-activity';

export default function AdminDashboardPage() {
  const users = getUsers();
  const members = users.filter(u => u.role === 'member');
  const activeMembers = members.filter(m => m.is_active);
  const upcomingEvents = getUpcomingEvents(5);
  const attendanceStats = getAttendanceStats();
  const financialStats = getFinancialStats();
  const recentLogs = getRecentAuditLogs(10);
  const announcements = getActiveAnnouncements();

  const todayAttendanceRate = attendanceStats.total > 0 
    ? Math.round(((attendanceStats.present + attendanceStats.late) / attendanceStats.total) * 100)
    : 0;

  return (
    <div className="flex flex-col min-h-screen">
      <AdminHeader 
        title="Dashboard" 
        description="Welcome to Holy Infant Choir System"
      />
      
      <div className="flex-1 p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Members"
            value={activeMembers.length}
            description={`${members.length - activeMembers.length} inactive`}
            icon={Users}
            trend={{ value: 8, isPositive: true }}
          />
          <StatCard
            title="Upcoming Events"
            value={upcomingEvents.length}
            description="This week"
            icon={Calendar}
            iconClassName="bg-secondary/20"
          />
          <StatCard
            title="Attendance Rate"
            value={`${todayAttendanceRate}%`}
            description="Overall average"
            icon={TrendingUp}
            trend={{ value: 5, isPositive: true }}
            iconClassName="bg-success/20"
          />
          <StatCard
            title="Pending Fees"
            value={`PHP ${financialStats.pending.toLocaleString()}`}
            description={`${Math.round(financialStats.collectionRate)}% collected`}
            icon={DollarSign}
            iconClassName="bg-warning/20"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-7">
          {/* Attendance Chart */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Attendance Overview</CardTitle>
              <CardDescription>Weekly attendance statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <AttendanceChart />
            </CardContent>
          </Card>

          {/* Upcoming Events */}
          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Upcoming Events</CardTitle>
                <CardDescription>Next scheduled activities</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/events">View all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingEvents.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No upcoming events
                  </p>
                ) : (
                  upcomingEvents.slice(0, 4).map((event) => (
                    <div key={event.id} className="flex items-start gap-4 p-3 rounded-lg bg-muted/50">
                      <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
                        <span className="text-xs font-medium">
                          {formatDate(event.date, 'MMM')}
                        </span>
                        <span className="text-lg font-bold leading-none">
                          {formatDate(event.date, 'd')}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{event.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {formatTime(event.start_time)} - {formatTime(event.end_time)}
                          </span>
                        </div>
                        <Badge variant="outline" className="mt-2 text-xs">
                          {event.event_type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Grid */}
        <div className="grid gap-6 lg:grid-cols-7">
          {/* Recent Activity */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest system activities</CardDescription>
            </CardHeader>
            <CardContent>
              <RecentActivity logs={recentLogs} users={users} />
            </CardContent>
          </Card>

          {/* Quick Stats & Announcements */}
          <div className="lg:col-span-3 space-y-6">
            {/* Today's Attendance Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Today&apos;s Attendance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col items-center p-3 rounded-lg bg-success/10">
                    <CheckCircle className="w-5 h-5 text-success mb-1" />
                    <span className="text-2xl font-bold text-success">{attendanceStats.present}</span>
                    <span className="text-xs text-muted-foreground">Present</span>
                  </div>
                  <div className="flex flex-col items-center p-3 rounded-lg bg-warning/10">
                    <AlertCircle className="w-5 h-5 text-warning mb-1" />
                    <span className="text-2xl font-bold text-warning">{attendanceStats.late}</span>
                    <span className="text-xs text-muted-foreground">Late</span>
                  </div>
                  <div className="flex flex-col items-center p-3 rounded-lg bg-destructive/10">
                    <XCircle className="w-5 h-5 text-destructive mb-1" />
                    <span className="text-2xl font-bold text-destructive">{attendanceStats.absent}</span>
                    <span className="text-xs text-muted-foreground">Absent</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Latest Announcement */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Latest Announcement</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/admin/announcements">View all</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {announcements.length > 0 ? (
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      {announcements[0].is_pinned && (
                        <Badge variant="secondary" className="shrink-0">Pinned</Badge>
                      )}
                      <Badge 
                        variant={announcements[0].priority === 'urgent' ? 'destructive' : 'outline'}
                        className="shrink-0"
                      >
                        {announcements[0].priority}
                      </Badge>
                    </div>
                    <h4 className="font-medium">{announcements[0].title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {announcements[0].content}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getRelativeTime(announcements[0].created_at)}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No announcements
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
