-- Create enum types
CREATE TYPE reel_status AS ENUM ('discovered', 'flagged', 'analyzed', 'excluded');
CREATE TYPE creator_tier AS ENUM ('micro', 'mid', 'macro', 'mega', 'verified');
CREATE TYPE flag_reason AS ENUM ('high_engagement', 'viral_comment', 'momentum_spike', 'trending_hashtag');

-- Create creators table
CREATE TABLE public.creators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instagram_id TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL,
  display_name TEXT,
  follower_count INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  tier creator_tier DEFAULT 'micro',
  profile_pic_url TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reels table
CREATE TABLE public.reels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instagram_id TEXT NOT NULL UNIQUE,
  creator_id UUID NOT NULL REFERENCES public.creators(id) ON DELETE CASCADE,
  caption TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  status reel_status DEFAULT 'discovered',
  momentum_score DECIMAL(10,2) DEFAULT 0,
  engagement_rate DECIMAL(5,2) DEFAULT 0,
  posted_at TIMESTAMP WITH TIME ZONE,
  discovered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reel_flags table
CREATE TABLE public.reel_flags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reel_id UUID NOT NULL REFERENCES public.reels(id) ON DELETE CASCADE,
  reason flag_reason NOT NULL,
  details JSONB,
  confidence_score DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reel_metrics table for tracking engagement over time
CREATE TABLE public.reel_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reel_id UUID NOT NULL REFERENCES public.reels(id) ON DELETE CASCADE,
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  comments_last_hour INTEGER DEFAULT 0,
  top_comment_likes INTEGER DEFAULT 0,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create hashtags table
CREATE TABLE public.hashtags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tag TEXT NOT NULL UNIQUE,
  usage_count INTEGER DEFAULT 0,
  trending_score DECIMAL(10,2) DEFAULT 0,
  last_used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reel_hashtags junction table
CREATE TABLE public.reel_hashtags (
  reel_id UUID NOT NULL REFERENCES public.reels(id) ON DELETE CASCADE,
  hashtag_id UUID NOT NULL REFERENCES public.hashtags(id) ON DELETE CASCADE,
  PRIMARY KEY (reel_id, hashtag_id)
);

-- Create audit_logs table
CREATE TABLE public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_reels_status ON public.reels(status);
CREATE INDEX idx_reels_momentum_score ON public.reels(momentum_score DESC);
CREATE INDEX idx_reels_posted_at ON public.reels(posted_at DESC);
CREATE INDEX idx_creators_follower_count ON public.creators(follower_count);
CREATE INDEX idx_creators_tier ON public.creators(tier);
CREATE INDEX idx_reel_metrics_recorded_at ON public.reel_metrics(recorded_at DESC);
CREATE INDEX idx_reel_flags_reason ON public.reel_flags(reason);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reel_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reel_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reel_hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (since this is a bot system)
CREATE POLICY "Allow public read access to creators" ON public.creators FOR SELECT USING (true);
CREATE POLICY "Allow public read access to reels" ON public.reels FOR SELECT USING (true);
CREATE POLICY "Allow public read access to reel_flags" ON public.reel_flags FOR SELECT USING (true);
CREATE POLICY "Allow public read access to reel_metrics" ON public.reel_metrics FOR SELECT USING (true);
CREATE POLICY "Allow public read access to hashtags" ON public.hashtags FOR SELECT USING (true);
CREATE POLICY "Allow public read access to reel_hashtags" ON public.reel_hashtags FOR SELECT USING (true);
CREATE POLICY "Allow public read access to audit_logs" ON public.audit_logs FOR SELECT USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_creators_updated_at
  BEFORE UPDATE ON public.creators
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reels_updated_at
  BEFORE UPDATE ON public.reels
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to calculate momentum score
CREATE OR REPLACE FUNCTION public.calculate_momentum_score(
  reel_id UUID
) RETURNS DECIMAL(10,2) AS $$
DECLARE
  momentum_score DECIMAL(10,2) := 0;
  recent_metrics RECORD;
  hours_since_post DECIMAL;
BEGIN
  -- Get the most recent metrics for the reel
  SELECT rm.*, r.posted_at 
  INTO recent_metrics 
  FROM public.reel_metrics rm
  JOIN public.reels r ON r.id = rm.reel_id
  WHERE rm.reel_id = calculate_momentum_score.reel_id
  ORDER BY rm.recorded_at DESC
  LIMIT 1;
  
  IF recent_metrics IS NULL THEN
    RETURN 0;
  END IF;
  
  -- Calculate hours since post
  hours_since_post := EXTRACT(EPOCH FROM (now() - recent_metrics.posted_at)) / 3600;
  
  -- Momentum formula: (engagement_rate * recency_factor * viral_factor)
  momentum_score := (
    (recent_metrics.like_count + recent_metrics.comment_count * 5 + recent_metrics.share_count * 10) 
    / GREATEST(recent_metrics.view_count, 1)
  ) * (1 / GREATEST(hours_since_post, 1)) * 
  (CASE WHEN recent_metrics.comments_last_hour >= 9 THEN 2 ELSE 1 END) *
  (CASE WHEN recent_metrics.top_comment_likes > 20000 THEN 3 ELSE 1 END);
  
  RETURN momentum_score;
END;
$$ LANGUAGE plpgsql;