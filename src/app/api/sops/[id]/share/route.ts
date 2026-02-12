import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { SOP, UserProfile } from '@/types/database'

function generateShareId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// POST — Create or retrieve share link
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
    }

    const { org_id } = profile as Pick<UserProfile, 'org_id'>
    if (!org_id) {
      return NextResponse.json({ error: 'No organization' }, { status: 400 })
    }

    // Suppress unused variable warning
    void request

    // Fetch SOP
    const { data: sop, error: fetchError } = await supabase
      .from('sops')
      .select('*')
      .eq('id', id)
      .eq('org_id', org_id)
      .single()

    if (fetchError || !sop) {
      return NextResponse.json({ error: 'SOP not found' }, { status: 404 })
    }

    const sopData = sop as SOP

    // Only published SOPs can be shared
    if (sopData.status !== 'published') {
      return NextResponse.json(
        { error: 'Only published SOPs can be shared' },
        { status: 400 },
      )
    }

    // If share_id already exists, return it
    if (sopData.share_id) {
      return NextResponse.json({
        data: { shareId: sopData.share_id, shareUrl: `/share/${sopData.share_id}` },
      })
    }

    // Generate new share_id
    const shareId = generateShareId()

    const { error: updateError } = await supabase
      .from('sops')
      .update({ share_id: shareId, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('org_id', org_id)

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to create share link: ${updateError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json({
      data: { shareId, shareUrl: `/share/${shareId}` },
    }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// DELETE — Remove share link
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
    }

    const { org_id } = profile as Pick<UserProfile, 'org_id'>
    if (!org_id) {
      return NextResponse.json({ error: 'No organization' }, { status: 400 })
    }

    // Suppress unused variable warning
    void request

    const { error: updateError } = await supabase
      .from('sops')
      .update({ share_id: null, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('org_id', org_id)

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to remove share link: ${updateError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
