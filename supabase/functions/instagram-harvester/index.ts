import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface InstagramReel {
  id: string
  username: string
  caption: string
  video_url: string
  thumbnail_url: string
  like_count: number
  comment_count: number
  view_count: number
  share_count: number
  posted_at: string
  comments_last_hour: number
  top_comment_likes: number
}

interface Creator {
  instagram_id: string
  username: string
  display_name: string
  follower_count: number
  is_verified: boolean
  profile_pic_url: string
  bio: string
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

    console.log('Starting Instagram harvester...')

    // Mock data for demonstration - in production, this would connect to Instagram API
    const mockReels: InstagramReel[] = [
      {
        id: 'reel_1',
        username: 'creator_one',
        caption: 'Amazing sunset timelapse #sunset #nature #viral',
        video_url: 'https://example.com/reel1.mp4',
        thumbnail_url: 'https://example.com/thumb1.jpg',
        like_count: 15420,
        comment_count: 847,
        view_count: 89250,
        share_count: 234,
        posted_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
        comments_last_hour: 12,
        top_comment_likes: 25000
      },
      {
        id: 'reel_2',
        username: 'small_creator',
        caption: 'Quick cooking hack everyone needs to know! #cooking #lifehack',
        video_url: 'https://example.com/reel2.mp4',
        thumbnail_url: 'https://example.com/thumb2.jpg',
        like_count: 8934,
        comment_count: 423,
        view_count: 45600,
        share_count: 167,
        posted_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
        comments_last_hour: 15,
        top_comment_likes: 1200
      }
    ]

    const mockCreators: Creator[] = [
      {
        instagram_id: 'creator_1',
        username: 'creator_one',
        display_name: 'Creative One',
        follower_count: 125000,
        is_verified: false,
        profile_pic_url: 'https://example.com/profile1.jpg',
        bio: 'Content creator | Photography enthusiast'
      },
      {
        instagram_id: 'creator_2',
        username: 'small_creator',
        display_name: 'Small Creator',
        follower_count: 45000,
        is_verified: false,
        profile_pic_url: 'https://example.com/profile2.jpg',
        bio: 'Cooking tips & life hacks'
      }
    ]

    let processedReels = 0
    let flaggedReels = 0

    // Process each reel
    for (const reelData of mockReels) {
      try {
        // Find or create creator
        const creatorData = mockCreators.find(c => c.username === reelData.username)
        if (!creatorData) continue

        // Skip if creator has too many followers or is verified
        if (creatorData.follower_count >= 250000 || creatorData.is_verified) {
          console.log(`Skipping creator ${creatorData.username} - too many followers or verified`)
          continue
        }

        // Determine creator tier
        let tier: string = 'micro'
        if (creatorData.follower_count >= 100000) tier = 'macro'
        else if (creatorData.follower_count >= 50000) tier = 'mid'

        // Upsert creator
        const { data: creator, error: creatorError } = await supabaseClient
          .from('creators')
          .upsert({
            instagram_id: creatorData.instagram_id,
            username: creatorData.username,
            display_name: creatorData.display_name,
            follower_count: creatorData.follower_count,
            is_verified: creatorData.is_verified,
            tier,
            profile_pic_url: creatorData.profile_pic_url,
            bio: creatorData.bio
          }, {
            onConflict: 'instagram_id'
          })
          .select()
          .single()

        if (creatorError) {
          console.error('Creator upsert error:', creatorError)
          continue
        }

        // Calculate engagement rate
        const engagementRate = ((reelData.like_count + reelData.comment_count) / reelData.view_count) * 100

        // Upsert reel
        const { data: reel, error: reelError } = await supabaseClient
          .from('reels')
          .upsert({
            instagram_id: reelData.id,
            creator_id: creator.id,
            caption: reelData.caption,
            video_url: reelData.video_url,
            thumbnail_url: reelData.thumbnail_url,
            like_count: reelData.like_count,
            comment_count: reelData.comment_count,
            view_count: reelData.view_count,
            share_count: reelData.share_count,
            engagement_rate: engagementRate,
            posted_at: reelData.posted_at,
            status: 'discovered'
          }, {
            onConflict: 'instagram_id'
          })
          .select()
          .single()

        if (reelError) {
          console.error('Reel upsert error:', reelError)
          continue
        }

        // Store metrics
        const { error: metricsError } = await supabaseClient
          .from('reel_metrics')
          .insert({
            reel_id: reel.id,
            like_count: reelData.like_count,
            comment_count: reelData.comment_count,
            view_count: reelData.view_count,
            share_count: reelData.share_count,
            comments_last_hour: reelData.comments_last_hour,
            top_comment_likes: reelData.top_comment_likes
          })

        if (metricsError) {
          console.error('Metrics insert error:', metricsError)
        }

        // Check flagging criteria
        const flags = []
        
        if (reelData.comments_last_hour >= 9) {
          flags.push({
            reel_id: reel.id,
            reason: 'high_engagement',
            details: { comments_last_hour: reelData.comments_last_hour },
            confidence_score: 85
          })
        }

        if (reelData.top_comment_likes > 20000) {
          flags.push({
            reel_id: reel.id,
            reason: 'viral_comment',
            details: { top_comment_likes: reelData.top_comment_likes },
            confidence_score: 95
          })
        }

        // Calculate momentum score
        const { data: momentumScore } = await supabaseClient
          .rpc('calculate_momentum_score', { reel_id: reel.id })

        if (momentumScore > 0) {
          await supabaseClient
            .from('reels')
            .update({ momentum_score: momentumScore })
            .eq('id', reel.id)
        }

        // Insert flags if any
        if (flags.length > 0) {
          const { error: flagsError } = await supabaseClient
            .from('reel_flags')
            .insert(flags)

          if (!flagsError) {
            await supabaseClient
              .from('reels')
              .update({ status: 'flagged' })
              .eq('id', reel.id)
            
            flaggedReels++
          }
        }

        // Log audit entry
        await supabaseClient
          .from('audit_logs')
          .insert({
            action: 'reel_processed',
            entity_type: 'reel',
            entity_id: reel.id,
            details: {
              flags_count: flags.length,
              momentum_score: momentumScore,
              engagement_rate: engagementRate
            }
          })

        processedReels++

      } catch (error) {
        console.error('Error processing reel:', error)
      }
    }

    console.log(`Harvester completed: ${processedReels} processed, ${flaggedReels} flagged`)

    return new Response(
      JSON.stringify({
        success: true,
        processed: processedReels,
        flagged: flaggedReels,
        message: 'Instagram harvester completed successfully'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('Instagram harvester error:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})