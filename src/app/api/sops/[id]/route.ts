import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { SOP, SOPUpdate, UserProfile } from '@/types/database'

// ---- Update SOP schema (all fields optional) ----

const UpdateSOPSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z
    .object({
      purpose: z.string().optional(),
      scope: z.string().optional(),
      definitions: z
        .array(z.object({ term: z.string(), definition: z.string() }))
        .optional(),
      roles: z
        .array(z.object({ name: z.string(), description: z.string() }))
        .optional(),
      raci: z
        .array(
          z.object({
            activity: z.string(),
            responsible: z.string(),
            accountable: z.string(),
            consulted: z.string(),
            informed: z.string(),
          }),
        )
        .optional(),
      prerequisites: z
        .array(z.object({ type: z.string(), description: z.string() }))
        .optional(),
      steps: z
        .array(
          z.object({
            id: z.string(),
            order: z.number(),
            type: z.enum(['action', 'decision', 'parallel_start', 'parallel_end']),
            title: z.string(),
            instruction: z.string(),
            role: z.string(),
            tool: z.string(),
            timing: z.string(),
            qualityCheck: z.string(),
            screenshotPlaceholder: z.string(),
            notes: z.string(),
            branches: z
              .array(z.object({ condition: z.string(), targetStepId: z.string() }))
              .default([]),
          }),
        )
        .optional(),
      exceptions: z
        .array(
          z.object({
            scenario: z.string(),
            resolution: z.string(),
            escalation: z.string(),
          }),
        )
        .optional(),
      qualityAssurance: z
        .object({
          successCriteria: z.array(z.string()).default([]),
          reviewSchedule: z.string().default(''),
          auditChecklist: z.array(z.string()).default([]),
        })
        .optional(),
      closing: z.string().optional(),
    })
    .optional(),
  departmentId: z.string().uuid().nullable().optional(),
  tags: z.array(z.string()).optional(),
  processOwner: z.string().nullable().optional(),
  processFrequency: z.string().nullable().optional(),
  estimatedDuration: z.string().nullable().optional(),
  reviewDate: z.string().nullable().optional(),
})

// ---- Helper: authenticate + get org_id ----

async function getAuthenticatedOrg(supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { user: null, orgId: null, error: 'Unauthorized' as const, status: 401 as const }
  }

  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .select('org_id')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return { user, orgId: null, error: 'User profile not found' as const, status: 404 as const }
  }

  const { org_id } = profile as Pick<UserProfile, 'org_id'>

  if (!org_id) {
    return {
      user,
      orgId: null,
      error: 'User is not associated with an organization' as const,
      status: 400 as const,
    }
  }

  return { user, orgId: org_id, error: null, status: 200 as const }
}

// ============================================================
// GET - Fetch a single SOP by ID
// ============================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()
    const auth = await getAuthenticatedOrg(supabase)

    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    // Suppress unused variable warning
    void request

    const { data: sop, error: fetchError } = await supabase
      .from('sops')
      .select('*')
      .eq('id', id)
      .eq('org_id', auth.orgId!)
      .single()

    if (fetchError || !sop) {
      return NextResponse.json(
        { error: 'SOP not found' },
        { status: 404 },
      )
    }

    return NextResponse.json({ data: sop as SOP })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ============================================================
// PUT - Update an existing SOP
// ============================================================

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()
    const auth = await getAuthenticatedOrg(supabase)

    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    // ---- Validate body ----
    const body: unknown = await request.json()
    const parsed = UpdateSOPSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const {
      title,
      content,
      departmentId,
      tags,
      processOwner,
      processFrequency,
      estimatedDuration,
      reviewDate,
    } = parsed.data

    // ---- Build update object ----
    const updateData: SOPUpdate = {
      updated_at: new Date().toISOString(),
      ...(title !== undefined ? { title } : {}),
      ...(content !== undefined ? { content: content as SOP['content'] } : {}),
      ...(departmentId !== undefined ? { department_id: departmentId } : {}),
      ...(tags !== undefined ? { tags } : {}),
      ...(processOwner !== undefined ? { process_owner: processOwner } : {}),
      ...(processFrequency !== undefined ? { process_frequency: processFrequency } : {}),
      ...(estimatedDuration !== undefined ? { estimated_duration: estimatedDuration } : {}),
      ...(reviewDate !== undefined ? { review_date: reviewDate } : {}),
    }

    const { data: sop, error: updateError } = await supabase
      .from('sops')
      .update(updateData)
      .eq('id', id)
      .eq('org_id', auth.orgId!)
      .select('*')
      .single()

    if (updateError || !sop) {
      return NextResponse.json(
        { error: 'SOP not found or update failed' },
        { status: 404 },
      )
    }

    return NextResponse.json({ data: sop as SOP })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ============================================================
// DELETE - Remove an SOP
// ============================================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()
    const auth = await getAuthenticatedOrg(supabase)

    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    // Suppress unused variable warning
    void request

    const { error: deleteError } = await supabase
      .from('sops')
      .delete()
      .eq('id', id)
      .eq('org_id', auth.orgId!)

    if (deleteError) {
      return NextResponse.json(
        { error: `Failed to delete SOP: ${deleteError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
