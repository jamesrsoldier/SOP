import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { UserRole } from '@/types/database'

// ============================================================
// Validation
// ============================================================

const updateDepartmentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less').optional(),
  description: z.string().max(500, 'Description must be 500 characters or less').optional().nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color').optional(),
  icon: z.string().min(1).max(50).optional(),
  sort_order: z.number().int().min(0).optional(),
})

// ============================================================
// Helpers
// ============================================================

async function getAuthenticatedUser() {
  const supabase = await getSupabaseServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { supabase: null, userId: null, orgId: null, role: null, error: 'Unauthorized' }
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single()

  if (!profile?.org_id) {
    return { supabase: null, userId: null, orgId: null, role: null, error: 'No organization found' }
  }

  return {
    supabase,
    userId: user.id,
    orgId: profile.org_id as string,
    role: profile.role as UserRole,
    error: null,
  }
}

// ============================================================
// GET /api/departments/[id] — Fetch single department
// ============================================================

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { supabase, orgId, error: authErr } = await getAuthenticatedUser()

  if (authErr || !supabase || !orgId) {
    return NextResponse.json({ error: authErr ?? 'Unauthorized' }, { status: 401 })
  }

  const { data: department, error } = await supabase
    .from('departments')
    .select('*')
    .eq('id', id)
    .eq('org_id', orgId)
    .single()

  if (error || !department) {
    return NextResponse.json({ error: 'Department not found' }, { status: 404 })
  }

  // Also fetch count of SOPs in this department
  const { count } = await supabase
    .from('sops')
    .select('id', { count: 'exact', head: true })
    .eq('department_id', id)
    .eq('org_id', orgId)

  return NextResponse.json({ department, sopCount: count ?? 0 })
}

// ============================================================
// PATCH /api/departments/[id] — Update department
// ============================================================

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { supabase, orgId, error: authErr } = await getAuthenticatedUser()

  if (authErr || !supabase || !orgId) {
    return NextResponse.json({ error: authErr ?? 'Unauthorized' }, { status: 401 })
  }

  // Verify department belongs to user's org
  const { data: existing } = await supabase
    .from('departments')
    .select('id')
    .eq('id', id)
    .eq('org_id', orgId)
    .single()

  if (!existing) {
    return NextResponse.json({ error: 'Department not found' }, { status: 404 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = updateDepartmentSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    )
  }

  // Build update object with only provided fields
  const updateData: Record<string, unknown> = {}
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description
  if (parsed.data.color !== undefined) updateData.color = parsed.data.color
  if (parsed.data.icon !== undefined) updateData.icon = parsed.data.icon
  if (parsed.data.sort_order !== undefined) updateData.sort_order = parsed.data.sort_order

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  const { data: department, error } = await supabase
    .from('departments')
    .update(updateData)
    .eq('id', id)
    .eq('org_id', orgId)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ department })
}

// ============================================================
// DELETE /api/departments/[id] — Delete department (admin only)
// ============================================================

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { supabase, orgId, role, error: authErr } = await getAuthenticatedUser()

  if (authErr || !supabase || !orgId) {
    return NextResponse.json({ error: authErr ?? 'Unauthorized' }, { status: 401 })
  }

  // Must be admin to delete departments
  if (role !== 'admin') {
    return NextResponse.json(
      { error: 'Only admins can delete departments' },
      { status: 403 }
    )
  }

  // Verify department belongs to user's org
  const { data: existing } = await supabase
    .from('departments')
    .select('id')
    .eq('id', id)
    .eq('org_id', orgId)
    .single()

  if (!existing) {
    return NextResponse.json({ error: 'Department not found' }, { status: 404 })
  }

  // Unlink SOPs from this department (set department_id to null)
  await supabase
    .from('sops')
    .update({ department_id: null })
    .eq('department_id', id)
    .eq('org_id', orgId)

  // Delete the department
  const { error } = await supabase
    .from('departments')
    .delete()
    .eq('id', id)
    .eq('org_id', orgId)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
