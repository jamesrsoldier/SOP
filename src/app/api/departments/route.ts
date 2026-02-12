import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'

// ============================================================
// Validation
// ============================================================

const createDepartmentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  description: z.string().max(500, 'Description must be 500 characters or less').optional().nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color').optional().default('#3B82F6'),
  icon: z.string().min(1).max(50).optional().default('folder'),
})

// ============================================================
// Helpers
// ============================================================

async function getAuthenticatedOrgId() {
  const supabase = await getSupabaseServerClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { supabase: null, orgId: null, error: 'Unauthorized' }
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id')
    .eq('id', user.id)
    .single()

  if (!profile?.org_id) {
    return { supabase: null, orgId: null, error: 'No organization found' }
  }

  return { supabase, orgId: profile.org_id as string, error: null }
}

// ============================================================
// GET /api/departments — List all departments for the user's org
// ============================================================

export async function GET() {
  const { supabase, orgId, error: authErr } = await getAuthenticatedOrgId()

  if (authErr || !supabase || !orgId) {
    return NextResponse.json({ error: authErr ?? 'Unauthorized' }, { status: 401 })
  }

  const { data: departments, error } = await supabase
    .from('departments')
    .select('*')
    .eq('org_id', orgId)
    .order('sort_order', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ departments: departments ?? [] })
}

// ============================================================
// POST /api/departments — Create a new department
// ============================================================

export async function POST(request: Request) {
  const { supabase, orgId, error: authErr } = await getAuthenticatedOrgId()

  if (authErr || !supabase || !orgId) {
    return NextResponse.json({ error: authErr ?? 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createDepartmentSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    )
  }

  // Determine next sort_order
  const { data: lastDept } = await supabase
    .from('departments')
    .select('sort_order')
    .eq('org_id', orgId)
    .order('sort_order', { ascending: false })
    .limit(1)
    .single()

  const nextSortOrder = (lastDept?.sort_order ?? 0) + 1

  const { data: department, error } = await supabase
    .from('departments')
    .insert({
      org_id: orgId,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      color: parsed.data.color,
      icon: parsed.data.icon,
      sort_order: nextSortOrder,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ department }, { status: 201 })
}
