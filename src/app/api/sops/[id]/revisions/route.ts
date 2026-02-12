import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { SOPRevision, UserProfile } from '@/types/database'

export async function GET(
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

    const { data: revisions, error: fetchError } = await supabase
      .from('sop_revisions')
      .select('*')
      .eq('sop_id', id)
      .eq('org_id', org_id)
      .order('version', { ascending: false })

    if (fetchError) {
      return NextResponse.json(
        { error: `Failed to fetch revisions: ${fetchError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json({ data: revisions as SOPRevision[] })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
