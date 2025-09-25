-- Fix security warning by setting proper search path for the function
CREATE OR REPLACE FUNCTION public.calculate_momentum_score(
  reel_id UUID
) RETURNS DECIMAL(10,2) 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;