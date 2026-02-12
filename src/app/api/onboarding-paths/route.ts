import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { OnboardingPath, UserProfile } from '@/types/database'

const CreatePathSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  department_id: z.string().uuid().nullable().optional(),
  sop_sequence: z
    .array(
      z.object({
        sopId: z.string().uuid(),
        order: z.number().int().min(0),
        estimatedMinutes: z.number().int().min(0),
        isRequired: z.boolean(),
      })
    )
    .default([]),
})

const UpdatePathSchema = CreatePathSchema.partial()

// GET — List all onboarding paths for org
export async function GET(request: NextRequest) {
  try {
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

    void request

    const { data: paths, error } = await supabase
      .from('onboarding_paths')
      .select('*')
      .eq('org_id', org_id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: paths as OnboardingPath[] })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// POST — Create a new onboarding path
export async function POST(request: NextRequest) {
  try {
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

    const body: unknown = await request.json()
    const parsed = CreatePathSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { name, description, department_id, sop_sequence } = parsed.data
    const totalMinutes = sop_sequence.reduce((sum, item) => sum + item.estimatedMinutes, 0)

    const { data: path, error } = await supabase
      .from('onboarding_paths')
      .insert({
        org_id,
        name,
        description: description || null,
        department_id: department_id || null,
        sop_sequence,
        total_estimated_minutes: totalMinutes,
      })
      .select('*')
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: path as OnboardingPath }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// PUT — Update an onboarding path (using query param ?id=)
export async function PUT(request: NextRequest) {
  try {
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

    const url = new URL(request.url)
    const pathId = url.searchParams.get('id')
    if (!pathId) {
      return NextResponse.json({ error: 'Missing path id' }, { status: 400 })
    }

    const body: unknown = await request.json()
    const parsed = UpdatePathSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const updates: Record<string, unknown> = { ...parsed.data, updated_at: new Date().toISOString() }
    if (parsed.data.sop_sequence) {
      updates.total_estimated_minutes = parsed.data.sop_sequence.reduce(
        (sum, item) => sum + item.estimatedMinutes,
        0
      )
    }

    const { data: path, error } = await supabase
      .from('onboarding_paths')
      .update(updates)
      .eq('id', pathId)
      .eq('org_id', org_id)
      .select('*')
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: path as OnboardingPath })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// DELETE — Delete an onboarding path (using query param ?id=)
export async function DELETE(request: NextRequest) {
  try {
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

    const url = new URL(request.url)
    const pathId = url.searchParams.get('id')
    if (!pathId) {
      return NextResponse.json({ error: 'Missing path id' }, { status: 400 })
    }

    const { error } = await supabase
      .from('onboarding_paths')
      .delete()
      .eq('id', pathId)
      .eq('org_id', org_id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
