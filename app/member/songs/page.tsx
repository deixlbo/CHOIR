'use client';

import { useEffect, useState } from 'react';
import { Music, FileText, Headphones, Clock, CheckCircle2, Search } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import type { Song, SongAssignment, SongProgress } from '@/lib/types';

interface SongWithDetails extends Song {
  assignment?: SongAssignment;
  progress?: SongProgress;
}

function getDifficultyColor(level?: string) {
  switch (level) {
    case 'beginner': return 'bg-green-500/10 text-green-700 border-green-200';
    case 'intermediate': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
    case 'advanced': return 'bg-red-500/10 text-red-700 border-red-200';
    default: return 'bg-muted text-muted-foreground';
  }
}

export default function MemberSongsPage() {
  const { toast } = useToast();
  const [songs, setSongs] = useState<SongWithDetails[]>([]);
  const [assignedSongs, setAssignedSongs] = useState<SongWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const response = await fetch('/api/member/songs');
        const result = await response.json();
        
        if (result.success) {
          setSongs(result.data.allSongs);
          setAssignedSongs(result.data.assignedSongs);
        }
      } catch (err) {
        console.error('Failed to fetch songs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  const confirmPractice = async (songId: string) => {
    try {
      const response = await fetch('/api/member/songs/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ song_id: songId }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: 'Practice Confirmed',
          description: 'Your practice has been recorded.',
        });
        // Refresh data
        const refresh = await fetch('/api/member/songs');
        const refreshResult = await refresh.json();
        if (refreshResult.success) {
          setSongs(refreshResult.data.allSongs);
          setAssignedSongs(refreshResult.data.assignedSongs);
        }
      } else {
        toast({
          title: 'Failed',
          description: result.error || 'Failed to confirm practice.',
          variant: 'destructive',
        });
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred.',
        variant: 'destructive',
      });
    }
  };

  const filteredSongs = songs.filter(song =>
    song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    song.composer?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Song Library</h1>
        <p className="text-muted-foreground">Access sheet music, lyrics, and audio files</p>
      </div>

      <Tabs defaultValue="assigned" className="space-y-4">
        <TabsList>
          <TabsTrigger value="assigned" className="relative">
            Assigned to Me
            {assignedSongs.length > 0 && (
              <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {assignedSongs.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all">All Songs</TabsTrigger>
        </TabsList>

        {/* Assigned Songs */}
        <TabsContent value="assigned" className="space-y-4">
          {assignedSongs.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-lg">No Assigned Songs</h3>
                  <p className="text-muted-foreground text-sm">
                    You don&apos;t have any songs assigned to you yet.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {assignedSongs.map(song => (
                <Card key={song.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                          <Music className="h-5 w-5 text-primary" />
                          {song.title}
                        </CardTitle>
                        {song.composer && (
                          <CardDescription>by {song.composer}</CardDescription>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {song.difficulty_level && (
                          <Badge variant="outline" className={getDifficultyColor(song.difficulty_level)}>
                            {song.difficulty_level}
                          </Badge>
                        )}
                        {song.progress?.practice_confirmed && (
                          <Badge variant="outline" className="bg-green-500/10 text-green-700 border-green-200">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Practiced
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {song.assignment?.deadline && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        Learn by: {new Date(song.assignment.deadline).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    )}

                    {song.assignment?.notes && (
                      <p className="text-sm text-muted-foreground">{song.assignment.notes}</p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {song.sheet_music_url && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={song.sheet_music_url} target="_blank" rel="noopener noreferrer">
                            <FileText className="mr-2 h-4 w-4" />
                            Sheet Music
                          </a>
                        </Button>
                      )}
                      {song.audio_file_url && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={song.audio_file_url} target="_blank" rel="noopener noreferrer">
                            <Headphones className="mr-2 h-4 w-4" />
                            Audio
                          </a>
                        </Button>
                      )}
                      {!song.progress?.practice_confirmed && (
                        <Button 
                          size="sm"
                          onClick={() => confirmPractice(song.id)}
                        >
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          Mark as Practiced
                        </Button>
                      )}
                    </div>

                    {song.voice_parts && song.voice_parts.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {song.voice_parts.map(part => (
                          <Badge key={part} variant="secondary" className="text-xs">
                            {part}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* All Songs */}
        <TabsContent value="all" className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search songs..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {filteredSongs.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-lg">No Songs Found</h3>
                  <p className="text-muted-foreground text-sm">
                    {searchQuery ? 'No songs match your search.' : 'No songs in the library yet.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredSongs.map(song => (
                <Card key={song.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <CardTitle className="text-base">{song.title}</CardTitle>
                        {song.composer && (
                          <CardDescription className="text-xs">by {song.composer}</CardDescription>
                        )}
                      </div>
                      {song.difficulty_level && (
                        <Badge variant="outline" className={getDifficultyColor(song.difficulty_level)}>
                          {song.difficulty_level}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    {song.duration_minutes && (
                      <p className="text-xs text-muted-foreground">
                        Duration: {song.duration_minutes} minutes
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {song.sheet_music_url && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={song.sheet_music_url} target="_blank" rel="noopener noreferrer">
                            <FileText className="mr-1 h-3 w-3" />
                            Sheet
                          </a>
                        </Button>
                      )}
                      {song.audio_file_url && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={song.audio_file_url} target="_blank" rel="noopener noreferrer">
                            <Headphones className="mr-1 h-3 w-3" />
                            Audio
                          </a>
                        </Button>
                      )}
                    </div>

                    {song.voice_parts && song.voice_parts.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {song.voice_parts.map(part => (
                          <Badge key={part} variant="secondary" className="text-xs">
                            {part}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
