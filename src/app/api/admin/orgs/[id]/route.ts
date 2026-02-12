import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import type { Organization, UserProfile, SOP, ProcessingJob } from '@/types/database'

// ============================================================
// Helpers
// ============================================================

async function logAdminAction(
  adminClient: ReturnType<typeof getSupabaseAdminClient>,
  adminUserId: string,
  action: string,
  targetType?: string,
  targetId?: string,
  metadata?: Record<string, unknown>
) {
  await adminClient.from('admin_audit_log').insert({
    admin_user_id: adminUserId,
    action,
    target_type: targetType ?? null,
    target_id: targetId ?? null,
    metadata: metadata ?? {},
  } as never)
}

async function verifySuperadmin() {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id, is_superadmin')
    .eq('id', user.id)
    .single()
  if (!profile?.is_superadmin) return { user: null, error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }

  return { user, error: null }
}

// ============================================================
// GET /api/admin/orgs/[id] — Get single org with full stats
// ============================================================

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { user, error: authError } = await verifySuperadmin()
    if (authError || !user) return authError!

    const adminClient = getSupabaseAdminClient()

    // Fetch organization
    const { data: org, error: orgError } = await adminClient
      .from('organizations')
      .select('*')
      .eq('id', id)
      .single()

    if (orgError || !org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    const organization = org as Organization

    // Fetch org users
    const { data: usersData } = await adminClient
      .from('user_profiles')
      .select('id, full_name, avatar_url, role, is_superadmin, created_at')
      .eq('org_id', id)
      .order('created_at', { ascending: false })

    const users = (usersData ?? []) as Array<Pick<UserProfile, 'id' | 'full_name' | 'avatar_url' | 'role' | 'is_superadmin' | 'created_at'>>

    // Fetch org SOPs with status counts
    const { data: sopsData } = await adminClient
      .from('sops')
      .select('id, title, status, created_at, updated_at')
      .eq('org_id', id)
      .order('updated_at', { ascending: false })

    const sops = (sopsData ?? []) as Array<Pick<SOP, 'id' | 'title' | 'status' | 'created_at' | 'updated_at'>>

    const sopCounts = {
      draft: sops.filter(s => s.status === 'draft').length,
      review: sops.filter(s => s.status === 'review').length,
      published: sops.filter(s => s.status === 'published').length,
      archived: sops.filter(s => s.status === 'archived').length,
      total: sops.length,
    }

    // Fetch recent processing jobs
    const { data: jobsData } = await adminClient
      .from('processing_jobs')
      .select('id, job_type, status, progress, progress_message, error_message, started_at, completed_at, created_at')
      .eq('org_id', id)
      .order('created_at', { ascending: false })
      .limit(20)

    const recentJobs = (jobsData ?? []) as Array<Pick<ProcessingJob, 'id' | 'job_type' | 'status' | 'progress' | 'progress_message' | 'error_message' | 'started_at' | 'completed_at' | 'created_at'>>

    // Log admin action
    await logAdminAction(adminClient, user.id, 'view_organization', 'organization', id)

    return NextResponse.json({
      data: {
        organization,
        users,
        sopCounts,
        recentJobs,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ============================================================
// PUT /api/admin/orgs/[id] — Update org (subscription, status, etc.)
// ============================================================

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { user, error: authError } = await verifySuperadmin()
    if (authError || !user) return authError!

    const adminClient = getSupabaseAdminClient()

    // Verify org exists
    const { data: existingOrg, error: fetchError } = await adminClient
      .from('organizations')
      .select('id, name')
      .eq('id', id)
      .single()

    if (fetchError || !existingOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Parse body
    let body: Record<string, unknown>
    try {
      body = await request.json() as Record<string, unknown>
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    // Allowlist of updatable fields
    const allowedFields = [
      'name',
      'industry',
      'subscription_plan',
      'subscription_status',
      'sops_used_this_month',
      'billing_cycle_reset_at',
      'onboarding_completed',
    ] as const

    const updateData: Record<string, unknown> = {}
    for (const field of allowedFields) {
      if (field in body) {
        updateData[field] = body[field]
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
    }

    updateData.updated_at = new Date().toISOString()

    const { data: updated, error: updateError } = await adminClient
      .from('organizations')
      .update(updateData as never)
      .eq('id', id)
      .select('*')
      .single()

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to update organization: ${updateError.message}` },
        { status: 500 }
      )
    }

    // Log admin action
    await logAdminAction(adminClient, user.id, 'update_organization', 'organization', id, {
      fields: Object.keys(updateData).filter(k => k !== 'updated_at'),
      changes: updateData,
    })

    return NextResponse.json({
      data: { organization: updated as Organization },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
