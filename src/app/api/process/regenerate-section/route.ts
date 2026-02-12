import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { regenerateSection } from '@/lib/claude/generate-sop'
import type { UserProfile, SOP } from '@/types/database'

// ---- Request schema ----

const RegenerateSectionSchema = z.object({
  sopId: z.string().uuid(),
  sectionName: z.string().min(1, 'Section name is required'),
  currentContent: z.string(),
  fullSopContext: z.string().min(1, 'Full SOP context is required'),
})

// ============================================================
// POST - Regenerate a single SOP section
// ============================================================

export async function POST(request: NextRequest) {
  try {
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
    const parsed = RegenerateSectionSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { sopId, sectionName, currentContent, fullSopContext } = parsed.data

    // ---- Verify SOP exists and belongs to user's org ----
    const { data: sop, error: sopError } = await supabase
      .from('sops')
      .select('id')
      .eq('id', sopId)
      .eq('org_id', org_id)
      .single()

    if (sopError || !sop) {
      return NextResponse.json(
        { error: 'SOP not found or access denied' },
        { status: 404 },
      )
    }

    // Suppress unused variable warning - sop is used for existence check
    void (sop as Pick<SOP, 'id'>)

    // ---- Call Claude to regenerate the section ----
    const regeneratedContent = await regenerateSection(
      sectionName,
      currentContent,
      fullSopContext,
    )

    return NextResponse.json({
      sectionName,
      content: regeneratedContent,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
