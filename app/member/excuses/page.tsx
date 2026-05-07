'use client';

import { useEffect, useState } from 'react';
import { 
  AlertCircle, 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle,
  FileText,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import type { Event, Excuse, ExcuseType } from '@/lib/types';

interface ExcuseWithEvent extends Excuse {
  event?: Event;
}

const excuseTypes: { value: ExcuseType; label: string }[] = [
  { value: 'sick', label: 'Sick / Medical' },
  { value: 'family_emergency', label: 'Family Emergency' },
  { value: 'work', label: 'Work Commitment' },
  { value: 'school', label: 'School / Academic' },
  { value: 'travel', label: 'Travel / Out of Town' },
  { value: 'other', label: 'Other' },
];

function getStatusColor(status: string) {
  switch (status) {
    case 'approved': return 'bg-green-500/10 text-green-700 border-green-200';
    case 'rejected': return 'bg-red-500/10 text-red-700 border-red-200';
    case 'pending': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'approved': return CheckCircle2;
    case 'rejected': return XCircle;
    case 'pending': return Clock;
    default: return AlertCircle;
  }
}

export default function MemberExcusesPage() {
  const { toast } = useToast();
  const [excuses, setExcuses] = useState<ExcuseWithEvent[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  // Form state
  const [selectedEvent, setSelectedEvent] = useState('');
  const [excuseType, setExcuseType] = useState<ExcuseType | ''>('');
  const [reason, setReason] = useState('');

  const fetchExcuses = async () => {
    try {
      const response = await fetch('/api/member/excuses');
      const result = await response.json();
      
      if (result.success) {
        setExcuses(result.data);
      }
    } catch (err) {
      console.error('Failed to fetch excuses:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events');
      const result = await response.json();
      
      if (result.success) {
        // Filter to only show events that haven't passed
        const now = new Date();
        const recentEvents = result.data.filter((e: Event) => {
          const eventDate = new Date(e.date);
          // Show events from past 30 days and future events
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          return eventDate >= thirtyDaysAgo;
        });
        setEvents(recentEvents);
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    }
  };

  useEffect(() => {
    fetchExcuses();
    fetchEvents();
  }, []);

  const handleSubmit = async () => {
    if (!selectedEvent || !excuseType || !reason.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/member/excuses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: selectedEvent,
          excuse_type: excuseType,
          reason: reason.trim(),
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: 'Excuse Submitted',
          description: 'Your excuse has been submitted for review.',
        });
        setDialogOpen(false);
        setSelectedEvent('');
        setExcuseType('');
        setReason('');
        fetchExcuses();
      } else {
        toast({
          title: 'Submission Failed',
          description: result.error || 'Failed to submit excuse.',
          variant: 'destructive',
        });
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const pendingCount = excuses.filter(e => e.status === 'pending').length;
  const approvedCount = excuses.filter(e => e.status === 'approved').length;
  const rejectedCount = excuses.filter(e => e.status === 'rejected').length;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">My Excuses</h1>
          <p className="text-muted-foreground">Submit and track your absence excuses</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Submit Excuse
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Submit Excuse</DialogTitle>
              <DialogDescription>
                Request to be excused from an event. Your request will be reviewed by an administrator.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="event">Event *</Label>
                <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an event" />
                  </SelectTrigger>
                  <SelectContent>
                    {events.map(event => (
                      <SelectItem key={event.id} value={event.id}>
                        {event.title} - {new Date(event.date).toLocaleDateString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Excuse Type *</Label>
                <Select value={excuseType} onValueChange={(v) => setExcuseType(v as ExcuseType)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select reason type" />
                  </SelectTrigger>
                  <SelectContent>
                    {excuseTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason *</Label>
                <Textarea
                  id="reason"
                  placeholder="Please provide details about your absence..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Excuse'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-yellow-500/10">
                <Clock className="h-5 w-5 text-yellow-700" />
              </div>
              <div>
                <div className="text-2xl font-bold">{pendingCount}</div>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-500/10">
                <CheckCircle2 className="h-5 w-5 text-green-700" />
              </div>
              <div>
                <div className="text-2xl font-bold">{approvedCount}</div>
                <p className="text-sm text-muted-foreground">Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-red-500/10">
                <XCircle className="h-5 w-5 text-red-700" />
              </div>
              <div>
                <div className="text-2xl font-bold">{rejectedCount}</div>
                <p className="text-sm text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Excuses List */}
      <Card>
        <CardHeader>
          <CardTitle>Excuse History</CardTitle>
          <CardDescription>Your submitted excuses and their status</CardDescription>
        </CardHeader>
        <CardContent>
          {excuses.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium text-lg">No Excuses Submitted</h3>
              <p className="text-muted-foreground text-sm mb-4">
                You haven&apos;t submitted any excuses yet.
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Submit Your First Excuse
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {excuses.map(excuse => {
                const StatusIcon = getStatusIcon(excuse.status);
                const typeLabel = excuseTypes.find(t => t.value === excuse.excuse_type)?.label || excuse.excuse_type;
                
                return (
                  <div 
                    key={excuse.id}
                    className="p-4 rounded-lg border bg-card"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className={`p-2.5 rounded-full ${getStatusColor(excuse.status)} self-start`}>
                        <StatusIcon className="h-5 w-5" />
                      </div>
                      
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{excuse.event?.title || 'Unknown Event'}</p>
                          <Badge variant="outline" className={getStatusColor(excuse.status)}>
                            {excuse.status}
                          </Badge>
                        </div>
                        
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {excuse.event?.date ? new Date(excuse.event.date).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            }) : 'Unknown'}
                          </span>
                          <span>Type: {typeLabel}</span>
                        </div>
                        
                        <p className="text-sm">{excuse.reason}</p>
                        
                        {excuse.admin_notes && (
                          <div className="mt-2 p-2 rounded bg-muted/50">
                            <p className="text-sm text-muted-foreground">
                              <span className="font-medium">Admin Note:</span> {excuse.admin_notes}
                            </p>
                          </div>
                        )}
                        
                        <p className="text-xs text-muted-foreground">
                          Submitted {new Date(excuse.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
