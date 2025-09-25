import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const url = new URL(req.url)
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const status = url.searchParams.get('status') || 'flagged'
    const sortBy = url.searchParams.get('sort') || 'momentum_score'
    const order = url.searchParams.get('order') || 'desc'

    // Get flagged reels with creator and flag information
    const { data: reels, error } = await supabaseClient
      .from('reels')
      .select(`
        *,
        creators (
          username,
          display_name,
          follower_count,
          is_verified,
          tier,
          profile_pic_url
        ),
        reel_flags (
          reason,
          details,
          confidence_score,
          created_at
        ),
        reel_metrics (
          comments_last_hour,
          top_comment_likes,
          recorded_at
        )
      `)
      .eq('status', status)
      .order(sortBy, { ascending: order === 'asc' })
      .limit(limit)

    if (error) {
      throw error
    }

    // Get recent metrics for each reel
    const reelsWithMetrics = await Promise.all(
      reels.map(async (reel) => {
        // Get latest metrics
        const { data: latestMetrics } = await supabaseClient
          .from('reel_metrics')
          .select('*')
          .eq('reel_id', reel.id)
          .order('recorded_at', { ascending: false })
          .limit(1)
          .single()

        return {
          ...reel,
          latest_metrics: latestMetrics,
          hours_since_post: reel.posted_at 
            ? Math.floor((Date.now() - new Date(reel.posted_at).getTime()) / (1000 * 60 * 60))
            : null
        }
      })
    )

    // Get summary statistics
    const { data: stats } = await supabaseClient
      .from('reels')
      .select('status')

    const summary = {
      total_reels: stats?.length || 0,
      flagged_count: stats?.filter(r => r.status === 'flagged').length || 0,
      discovered_count: stats?.filter(r => r.status === 'discovered').length || 0,
      analyzed_count: stats?.filter(r => r.status === 'analyzed').length || 0
    }

    return new Response(
      JSON.stringify({
        reels: reelsWithMetrics,
        summary,
        pagination: {
          limit,
          returned: reelsWithMetrics.length
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('Get flagged reels error:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})