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
    const format = url.searchParams.get('format') || 'csv'
    const status = url.searchParams.get('status') || 'flagged'

    // Get reels data
    const { data: reels, error } = await supabaseClient
      .from('reels')
      .select(`
        *,
        creators (
          username,
          display_name,
          follower_count,
          tier
        ),
        reel_flags (
          reason,
          confidence_score
        )
      `)
      .eq('status', status)
      .order('momentum_score', { ascending: false })

    if (error) {
      throw error
    }

    if (format === 'csv') {
      // Generate CSV
      const headers = [
        'Instagram ID',
        'Username',
        'Display Name',
        'Caption',
        'Like Count',
        'Comment Count',
        'View Count',
        'Engagement Rate',
        'Momentum Score',
        'Follower Count',
        'Tier',
        'Flag Reasons',
        'Posted At',
        'Video URL'
      ]

      const csvRows = reels.map(reel => [
        reel.instagram_id,
        reel.creators?.username || '',
        reel.creators?.display_name || '',
        (reel.caption || '').replace(/"/g, '""'),
        reel.like_count,
        reel.comment_count,
        reel.view_count,
        reel.engagement_rate,
        reel.momentum_score,
        reel.creators?.follower_count || 0,
        reel.creators?.tier || '',
        reel.reel_flags?.map((f: any) => f.reason).join('; ') || '',
        reel.posted_at,
        reel.video_url || ''
      ])

      const csvContent = [
        headers.join(','),
        ...csvRows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n')

      return new Response(csvContent, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="reels-export-${new Date().toISOString().split('T')[0]}.csv"`
        }
      })
    } else {
      // Return JSON
      return new Response(
        JSON.stringify({
          reels,
          exported_at: new Date().toISOString(),
          count: reels.length
        }),
        { 
          headers: { 
            ...corsHeaders, 
            'Content-Type': 'application/json',
            'Content-Disposition': `attachment; filename="reels-export-${new Date().toISOString().split('T')[0]}.json"`
          },
          status: 200
        }
      )
    }

  } catch (error) {
    console.error('Export reels error:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})