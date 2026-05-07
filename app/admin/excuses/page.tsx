'use client';

import { useEffect, useState } from 'react';
import { 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  XCircle,
  FileText,
  Calendar,
  User,
  Filter,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import type { Event, Excuse, ExcuseType, User as UserType } from '@/lib/types';

interface ExcuseWithDetails extends Excuse {
  event?: Event;
  member?: Omit<UserType, 'password_hash'>;
}

const excuseTypes: Record<ExcuseType, string> = {
  sick: 'Sick / Medical',
  family_emergency: 'Family Emergency',
  work: 'Work Commitment',
  school: 'School / Academic',
  travel: 'Travel / Out of Town',
  other: 'Other',
};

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

export default function AdminExcusesPage() {
  const { toast } = useToast();
  const [excuses, setExcuses] = useState<ExcuseWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedExcuse, setSelectedExcuse] = useState<ExcuseWithDetails | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchExcuses = async () => {
    try {
      const response = await fetch('/api/admin/excuses');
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

  useEffect(() => {
    fetchExcuses();
  }, []);

  const handleReview = async (status: 'approved' | 'rejected') => {
    if (!selectedExcuse) return;

    setProcessing(true);
    try {
      const response = await fetch('/api/admin/excuses', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          excuse_id: selectedExcuse.id,
          status,
          admin_notes: adminNotes.trim() || undefined,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: `Excuse ${status === 'approved' ? 'Approved' : 'Rejected'}`,
          description: `The excuse has been ${status}.`,
        });
        setSelectedExcuse(null);
        setAdminNotes('');
        fetchExcuses();
      } else {
        toast({
          title: 'Action Failed',
          description: result.error || 'Failed to process excuse.',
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
      setProcessing(false);
    }
  };

  const pendingExcuses = excuses.filter(e => e.status === 'pending');
  const approvedExcuses = excuses.filter(e => e.status === 'approved');
  const rejectedExcuses = excuses.filter(e => e.status === 'rejected');

  const getFilteredExcuses = () => {
    switch (activeTab) {
      case 'pending': return pendingExcuses;
      case 'approved': return approvedExcuses;
      case 'rejected': return rejectedExcuses;
      default: return excuses;
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Excuse Management</h1>
        <p className="text-muted-foreground">Review and manage member absence excuses</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className={pendingExcuses.length > 0 ? 'border-yellow-500/50' : ''}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-yellow-500/10">
                <Clock className="h-5 w-5 text-yellow-700" />
              </div>
              <div>
                <div className="text-2xl font-bold">{pendingExcuses.length}</div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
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
                <div className="text-2xl font-bold">{approvedExcuses.length}</div>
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
                <div className="text-2xl font-bold">{rejectedExcuses.length}</div>
                <p className="text-sm text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Excuses List */}
      <Card>
        <CardHeader>
          <CardTitle>Excuses</CardTitle>
          <CardDescription>Review and process member excuses</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="pending" className="relative">
                Pending
                {pendingExcuses.length > 0 && (
                  <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500 text-xs text-white">
                    {pendingExcuses.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>

            <div className="space-y-4">
              {getFilteredExcuses().length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-lg">No Excuses</h3>
                  <p className="text-muted-foreground text-sm">
                    {activeTab === 'pending' 
                      ? 'No pending excuses to review.'
                      : `No ${activeTab} excuses found.`
                    }
                  </p>
                </div>
              ) : (
                getFilteredExcuses().map(excuse => {
                  const StatusIcon = getStatusIcon(excuse.status);
                  const typeLabel = excuseTypes[excuse.excuse_type] || excuse.excuse_type;
                  
                  return (
                    <div 
                      key={excuse.id}
                      className="p-4 rounded-lg border bg-card"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                        <div className={`p-2.5 rounded-full ${getStatusColor(excuse.status)} self-start`}>
                          <StatusIcon className="h-5 w-5" />
                        </div>
                        
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">
                              {excuse.member?.first_name} {excuse.member?.last_name}
                            </p>
                            <Badge variant="outline" className={getStatusColor(excuse.status)}>
                              {excuse.status}
                            </Badge>
                            <Badge variant="secondary">{typeLabel}</Badge>
                          </div>
                          
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {excuse.event?.title} - {excuse.event?.date ? new Date(excuse.event.date).toLocaleDateString() : ''}
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5" />
                              {excuse.member?.voice_part || 'No voice part'}
                            </span>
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

                        {excuse.status === 'pending' && (
                          <div className="flex gap-2 self-start">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-green-700 border-green-200 hover:bg-green-50"
                              onClick={() => {
                                setSelectedExcuse(excuse);
                                setAdminNotes('');
                              }}
                            >
                              <CheckCircle2 className="mr-1 h-4 w-4" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-red-700 border-red-200 hover:bg-red-50"
                              onClick={() => {
                                setSelectedExcuse(excuse);
                                setAdminNotes('');
                              }}
                            >
                              <XCircle className="mr-1 h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Tabs>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={!!selectedExcuse} onOpenChange={(open) => !open && setSelectedExcuse(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Excuse</DialogTitle>
            <DialogDescription>
              Review and respond to this excuse request from {selectedExcuse?.member?.first_name} {selectedExcuse?.member?.last_name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedExcuse && (
            <div className="space-y-4 py-4">
              <div className="p-3 rounded-lg bg-muted/50 space-y-2">
                <p className="font-medium">{selectedExcuse.event?.title}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedExcuse.event?.date ? new Date(selectedExcuse.event.date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }) : ''}
                </p>
                <Badge variant="secondary">{excuseTypes[selectedExcuse.excuse_type]}</Badge>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Reason</Label>
                <p className="text-sm mt-1">{selectedExcuse.reason}</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Admin Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add a note for the member..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSelectedExcuse(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => handleReview('rejected')}
              disabled={processing}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Reject
            </Button>
            <Button 
              onClick={() => handleReview('approved')}
              disabled={processing}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
