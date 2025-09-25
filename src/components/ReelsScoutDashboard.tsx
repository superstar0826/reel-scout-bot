import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/integrations/supabase/client'
import { 
  Play, 
  Download, 
  RefreshCw, 
  ExternalLink, 
  Clock, 
  TrendingUp, 
  Users, 
  Flag,
  Eye,
  Heart,
  MessageCircle,
  Share
} from 'lucide-react'

interface Creator {
  username: string
  display_name: string
  follower_count: number
  is_verified: boolean
  tier: string
  profile_pic_url: string
}

interface ReelFlag {
  reason: string
  details: any
  confidence_score: number
  created_at: string
}

interface Reel {
  id: string
  instagram_id: string
  caption: string
  video_url: string
  thumbnail_url: string
  like_count: number
  comment_count: number
  view_count: number
  engagement_rate: number
  momentum_score: number
  posted_at: string
  status: string
  creators: Creator
  reel_flags: ReelFlag[]
  hours_since_post: number
}

interface DashboardStats {
  total_reels: number
  flagged_count: number
  discovered_count: number
  analyzed_count: number
}

// Mock data to match screenshots
const mockReels: Reel[] = [
  {
    id: '1',
    instagram_id: 'reel_1',
    caption: 'Amazing sunset timelapse that went viral overnight! 🌅 #sunset #viral',
    video_url: 'https://example.com/reel1',
    thumbnail_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=150&h=150&fit=crop',
    like_count: 15420,
    comment_count: 847,
    view_count: 89250,
    engagement_rate: 8.5,
    momentum_score: 23.7,
    posted_at: '2024-01-15T10:30:00Z',
    status: 'flagged',
    creators: {
      username: 'fitness_guru',
      display_name: 'Fitness Guru',
      follower_count: 127000,
      is_verified: false,
      tier: 'mid',
      profile_pic_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=40&h=40&fit=crop&crop=face'
    },
    reel_flags: [
      { reason: 'high_engagement', details: {}, confidence_score: 94, created_at: '2024-01-15T11:00:00Z' },
      { reason: 'viral_comment', details: {}, confidence_score: 87, created_at: '2024-01-15T11:15:00Z' }
    ],
    hours_since_post: 3
  },
  {
    id: '2',
    instagram_id: 'reel_2',
    caption: 'Quick cooking hack everyone needs to know! Game changer 👨‍🍳',
    video_url: 'https://example.com/reel2',
    thumbnail_url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=150&h=150&fit=crop',
    like_count: 8934,
    comment_count: 423,
    view_count: 45600,
    engagement_rate: 6.2,
    momentum_score: 31.2,
    posted_at: '2024-01-15T09:15:00Z',
    status: 'flagged',
    creators: {
      username: 'cooking_tips',
      display_name: 'Cooking Tips Daily',
      follower_count: 89000,
      is_verified: false,
      tier: 'micro',
      profile_pic_url: 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?w=40&h=40&fit=crop&crop=face'
    },
    reel_flags: [
      { reason: 'high_engagement', details: {}, confidence_score: 91, created_at: '2024-01-15T10:00:00Z' }
    ],
    hours_since_post: 5
  },
  {
    id: '3',
    instagram_id: 'reel_3',
    caption: 'Latest tech review - this device is incredible! Link in bio 🔥',
    video_url: 'https://example.com/reel3',
    thumbnail_url: 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=150&h=150&fit=crop',
    like_count: 12850,
    comment_count: 672,
    view_count: 67300,
    engagement_rate: 7.8,
    momentum_score: 18.9,
    posted_at: '2024-01-15T08:45:00Z',
    status: 'flagged',
    creators: {
      username: 'tech_reviewer',
      display_name: 'Tech Reviews Pro',
      follower_count: 156000,
      is_verified: false,
      tier: 'mid',
      profile_pic_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face'
    },
    reel_flags: [
      { reason: 'momentum_spike', details: {}, confidence_score: 76, created_at: '2024-01-15T09:30:00Z' }
    ],
    hours_since_post: 6
  }
]

const mockStats: DashboardStats = {
  total_reels: 1247,
  flagged_count: 89,
  discovered_count: 1158,
  analyzed_count: 67
}

export function ReelsScoutDashboard() {
  const [reels, setReels] = useState<Reel[]>(mockReels)
  const [stats, setStats] = useState<DashboardStats>(mockStats)
  const [loading, setLoading] = useState(false)
  const [harvesting, setHarvesting] = useState(false)
  const [sortBy, setSortBy] = useState('momentum_score')
  const [statusFilter, setStatusFilter] = useState('flagged')
  const { toast } = useToast()

  const runHarvester = async () => {
    try {
      setHarvesting(true)
      console.log('Starting harvester...')
      
      // Simulate harvester API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Update stats with new numbers
      setStats(prev => ({
        ...prev,
        total_reels: prev.total_reels + 23,
        flagged_count: prev.flagged_count + 3,
        discovered_count: prev.discovered_count + 20
      }))

      toast({
        title: 'Harvester Complete',
        description: 'Processed 23 new reels, flagged 3 high-engagement posts',
      })

    } catch (error) {
      console.error('Error running harvester:', error)
      toast({
        title: 'Error',
        description: 'Failed to run harvester',
        variant: 'destructive'
      })
    } finally {
      setHarvesting(false)
    }
  }

  const exportReels = async (format: 'csv' | 'json') => {
    try {
      console.log(`Exporting ${reels.length} reels as ${format}`)
      
      // Simulate export
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      toast({
        title: 'Export Complete',
        description: `Exported ${reels.length} reels as ${format.toUpperCase()}`,
      })
    } catch (error) {
      console.error('Error exporting reels:', error)
      toast({
        title: 'Error',
        description: 'Failed to export reels',
        variant: 'destructive'
      })
    }
  }

  const getFlagBadgeColor = (reason: string) => {
    switch (reason) {
      case 'high_engagement': return 'bg-orange-500 hover:bg-orange-600'
      case 'viral_comment': return 'bg-red-500 hover:bg-red-600'
      case 'momentum_spike': return 'bg-blue-500 hover:bg-blue-600'
      case 'trending_hashtag': return 'bg-green-500 hover:bg-green-600'
      default: return 'bg-gray-500 hover:bg-gray-600'
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center space-x-4">
            <Flag className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-xl font-bold">Reels Scout Bot</h1>
            </div>
          </div>
          <div className="ml-auto flex items-center space-x-4">
            <Button 
              onClick={runHarvester} 
              disabled={harvesting}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${harvesting ? 'animate-spin' : ''}`} />
              {harvesting ? 'Harvesting...' : 'Run Harvester'}
            </Button>
            <Button variant="outline" onClick={() => exportReels('csv')} className="gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => exportReels('json')} className="gap-2">
              <Download className="h-4 w-4" />
              Export JSON
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Discover and track high-engagement Instagram Reels from emerging creators
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Discover Reels</CardTitle>
              <Play className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(stats.total_reels)}</div>
              <p className="text-xs text-muted-foreground">
                Total reels discovered
              </p>
            </CardContent>
          </Card>
          
          <Card className="animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High Engagement</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.flagged_count}</div>
              <p className="text-xs text-muted-foreground">
                Flagged for high engagement
              </p>
            </CardContent>
          </Card>
          
          <Card className="animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Emerging Creators</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.discovered_count}</div>
              <p className="text-xs text-muted-foreground">
                Small creators found
              </p>
            </CardContent>
          </Card>
          
          <Card className="animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Analyzed</CardTitle>
              <Flag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.analyzed_count}</div>
              <p className="text-xs text-muted-foreground">
                Analyzed and processed
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-4 items-center">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="flagged">Flagged</SelectItem>
              <SelectItem value="discovered">Discovered</SelectItem>
              <SelectItem value="analyzed">Analyzed</SelectItem>
              <SelectItem value="excluded">Excluded</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="momentum_score">Momentum Score</SelectItem>
              <SelectItem value="engagement_rate">Engagement Rate</SelectItem>
              <SelectItem value="like_count">Like Count</SelectItem>
              <SelectItem value="posted_at">Posted Date</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={() => setLoading(!loading)} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Flagged Reels Table */}
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="h-5 w-5" />
              Flagged Reels ({reels.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Creator</TableHead>
                  <TableHead>Reel</TableHead>
                  <TableHead>Engagement</TableHead>
                  <TableHead>Momentum</TableHead>
                  <TableHead>Flags</TableHead>
                  <TableHead>Posted</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reels.map((reel) => (
                  <TableRow key={reel.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={reel.creators.profile_pic_url} />
                          <AvatarFallback>
                            {reel.creators.username[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">@{reel.creators.username}</div>
                          <div className="text-sm text-muted-foreground">
                            {formatNumber(reel.creators.follower_count)} followers
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {reel.creators.tier}
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="max-w-xs">
                        <div className="font-medium truncate">
                          {reel.caption}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <div className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {formatNumber(reel.like_count)}
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageCircle className="h-3 w-3" />
                            {formatNumber(reel.comment_count)}
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {formatNumber(reel.view_count)}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{reel.engagement_rate.toFixed(1)}%</div>
                        <div className="text-muted-foreground">engagement rate</div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium font-mono text-lg">
                          {reel.momentum_score.toFixed(1)}
                        </div>
                        <div className="text-muted-foreground">momentum</div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {reel.reel_flags.map((flag, index) => (
                          <Badge 
                            key={index} 
                            className={`text-xs text-white ${getFlagBadgeColor(flag.reason)}`}
                          >
                            {flag.reason.replace('_', ' ')}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {reel.hours_since_post}h ago
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <a 
                            href={`https://instagram.com/reel/${reel.instagram_id}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </Button>
                        <Button variant="outline" size="sm">
                          <Play className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}