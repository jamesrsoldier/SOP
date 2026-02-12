import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import type { ProcessingJob } from '@/types/database'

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

// ============================================================
// GET /api/admin/system — System health overview
// ============================================================

export async function GET(request: NextRequest) {
  // Consume request to avoid unused parameter warning
  void request.url

  try {
    // Auth + superadmin check
    const supabase = await getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id, is_superadmin')
      .eq('id', user.id)
      .single()
    if (!profile?.is_superadmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const adminClient = getSupabaseAdminClient()

    // ---- Total counts ----
    const [orgsResult, usersResult, sopsResult, jobsResult] = await Promise.all([
      adminClient.from('organizations').select('id', { count: 'exact', head: true }),
      adminClient.from('user_profiles').select('id', { count: 'exact', head: true }),
      adminClient.from('sops').select('id', { count: 'exact', head: true }),
      adminClient.from('processing_jobs').select('id', { count: 'exact', head: true }),
    ])

    const counts = {
      organizations: orgsResult.count ?? 0,
      users: usersResult.count ?? 0,
      sops: sopsResult.count ?? 0,
      processingJobs: jobsResult.count ?? 0,
    }

    // ---- Recent failed jobs (last 24h) ----
    const twentyFourHoursAgo = new Date()
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24)

    const { data: failedJobsData } = await adminClient
      .from('processing_jobs')
      .select('id, org_id, sop_id, job_type, status, error_message, created_at, completed_at')
      .eq('status', 'failed')
      .gte('created_at', twentyFourHoursAgo.toISOString())
      .order('created_at', { ascending: false })
      .limit(50)

    const recentFailedJobs = (failedJobsData ?? []) as Array<
      Pick<ProcessingJob, 'id' | 'org_id' | 'sop_id' | 'job_type' | 'status' | 'error_message' | 'created_at' | 'completed_at'>
    >

    // ---- Database connectivity check ----
    let dbStatus: 'healthy' | 'degraded' | 'down' = 'healthy'
    let dbLatencyMs = 0

    try {
      const startTime = Date.now()
      const { error: healthError } = await adminClient
        .from('organizations')
        .select('id')
        .limit(1)
      dbLatencyMs = Date.now() - startTime

      if (healthError) {
        dbStatus = 'degraded'
      } else if (dbLatencyMs > 5000) {
        dbStatus = 'degraded'
      }
    } catch {
      dbStatus = 'down'
    }

    const systemStatus = {
      database: dbStatus,
      dbLatencyMs,
      timestamp: new Date().toISOString(),
    }

    // Recent audit log entries
    const { data: auditLogsData } = await adminClient
      .from('admin_audit_log')
      .select('id, admin_user_id, action, target_type, target_id, created_at')
      .order('created_at', { ascending: false })
      .limit(20)

    // Log admin action
    await logAdminAction(adminClient, user.id, 'view_system_health', 'system')

    return NextResponse.json({
      data: {
        counts,
        recentFailedJobs,
        systemStatus,
        recentAuditLogs: auditLogsData ?? [],
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ============================================================
// POST /api/admin/system — Admin actions
// ============================================================

export async function POST(request: NextRequest) {
  try {
    // Auth + superadmin check
    const supabase = await getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id, is_superadmin')
      .eq('id', user.id)
      .single()
    if (!profile?.is_superadmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const adminClient = getSupabaseAdminClient()

    // Parse body
    let body: { action: string; [key: string]: unknown }
    try {
      body = await request.json() as { action: string; [key: string]: unknown }
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    if (!body.action) {
      return NextResponse.json({ error: 'Missing required field: action' }, { status: 400 })
    }

    switch (body.action) {
      case 'reset_usage_counters': {
        // Reset sops_used_this_month for all organizations
        const { error: resetError } = await adminClient
          .from('organizations')
          .update({ sops_used_this_month: 0, billing_cycle_reset_at: new Date().toISOString() } as never)
          .neq('id', '00000000-0000-0000-0000-000000000000') // match all rows (dummy filter)

        if (resetError) {
          return NextResponse.json(
            { error: `Failed to reset usage counters: ${resetError.message}` },
            { status: 500 }
          )
        }

        // Log admin action
        await logAdminAction(adminClient, user.id, 'reset_usage_counters', 'system', undefined, {
          action: 'reset_usage_counters',
          timestamp: new Date().toISOString(),
        })

        return NextResponse.json({
          data: {
            success: true,
            message: 'Usage counters have been reset for all organizations.',
          },
        })
      }

      default:
        return NextResponse.json(
          { error: `Unknown action: ${body.action}` },
          { status: 400 }
        )
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
