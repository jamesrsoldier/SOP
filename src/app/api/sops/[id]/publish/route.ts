import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { SOP, SOPStatus, SOPRevisionInsert, UserProfile } from '@/types/database'

// ---- Request schema ----

const PublishRequestSchema = z.object({
  status: z.enum(['draft', 'review', 'published', 'archived']),
})

// ---- Valid status transitions ----

const VALID_TRANSITIONS: Record<SOPStatus, SOPStatus[]> = {
  draft: ['review'],
  review: ['published', 'draft'],
  published: ['archived'],
  archived: ['draft'],
}

function isValidTransition(from: SOPStatus, to: SOPStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false
}

// ============================================================
// POST - Transition SOP status
// ============================================================

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()

    // ---- Auth ----
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 },
      )
    }

    const { org_id } = profile as Pick<UserProfile, 'org_id'>

    if (!org_id) {
      return NextResponse.json(
        { error: 'User is not associated with an organization' },
        { status: 400 },
      )
    }

    // ---- Validate body ----
    const body: unknown = await request.json()
    const parsed = PublishRequestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const targetStatus = parsed.data.status

    // ---- Get current SOP ----
    const { data: currentSop, error: fetchError } = await supabase
      .from('sops')
      .select('*')
      .eq('id', id)
      .eq('org_id', org_id)
      .single()

    if (fetchError || !currentSop) {
      return NextResponse.json(
        { error: 'SOP not found' },
        { status: 404 },
      )
    }

    const sop = currentSop as SOP

    // ---- Validate transition ----
    if (!isValidTransition(sop.status, targetStatus)) {
      return NextResponse.json(
        {
          error: `Invalid status transition from '${sop.status}' to '${targetStatus}'`,
          allowedTransitions: VALID_TRANSITIONS[sop.status],
        },
        { status: 400 },
      )
    }

    // ---- If publishing: create revision snapshot ----
    const newVersion = targetStatus === 'published' ? sop.version + 1 : sop.version

    if (targetStatus === 'published') {
      const revisionInsert: SOPRevisionInsert = {
        sop_id: sop.id,
        org_id,
        version: newVersion,
        changed_by: user.id,
        change_summary: `Published version ${newVersion}`,
        content_snapshot: sop.content,
      }

      const { error: revisionError } = await supabase
        .from('sop_revisions')
        .insert(revisionInsert)

      if (revisionError) {
        return NextResponse.json(
          { error: `Failed to create revision: ${revisionError.message}` },
          { status: 500 },
        )
      }
    }

    // ---- Update SOP status ----
    const updatePayload: Record<string, unknown> = {
      status: targetStatus,
      version: newVersion,
      updated_at: new Date().toISOString(),
    }

    if (targetStatus === 'published') {
      updatePayload.published_at = new Date().toISOString()
    }

    const { data: updatedSop, error: updateError } = await supabase
      .from('sops')
      .update(updatePayload)
      .eq('id', id)
      .eq('org_id', org_id)
      .select('*')
      .single()

    if (updateError || !updatedSop) {
      return NextResponse.json(
        { error: 'Failed to update SOP status' },
        { status: 500 },
      )
    }

    return NextResponse.json({ data: updatedSop as SOP })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
