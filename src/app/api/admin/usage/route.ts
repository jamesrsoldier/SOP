import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import type { SOP, ProcessingJob, QuizAttempt } from '@/types/database'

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
// GET /api/admin/usage — Usage analytics data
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

    // ---- SOPs created per day (last 30 days) ----
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { data: recentSopsData } = await adminClient
      .from('sops')
      .select('id, created_at, raw_input_type, department_id')
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true })

    const recentSops = (recentSopsData ?? []) as Array<Pick<SOP, 'id' | 'created_at' | 'raw_input_type' | 'department_id'>>

    // Build SOPs-per-day map for last 30 days
    const sopsPerDayMap: Record<string, number> = {}
    for (let i = 0; i < 30; i++) {
      const d = new Date()
      d.setDate(d.getDate() - (29 - i))
      sopsPerDayMap[d.toISOString().split('T')[0]] = 0
    }
    for (const sop of recentSops) {
      const day = sop.created_at.split('T')[0]
      if (day in sopsPerDayMap) {
        sopsPerDayMap[day]++
      }
    }
    const sopsPerDay = Object.entries(sopsPerDayMap).map(([date, count]) => ({
      date,
      count,
    }))

    // ---- Input method breakdown ----
    // Fetch all SOPs for input type stats (not just last 30 days)
    const { data: allSopsData } = await adminClient
      .from('sops')
      .select('raw_input_type')

    const allSops = (allSopsData ?? []) as Array<{ raw_input_type: string | null }>

    const inputMethodBreakdown: Record<string, number> = {}
    for (const sop of allSops) {
      const method = sop.raw_input_type ?? 'unknown'
      inputMethodBreakdown[method] = (inputMethodBreakdown[method] ?? 0) + 1
    }

    // ---- Processing job stats ----
    const { data: jobsData } = await adminClient
      .from('processing_jobs')
      .select('id, status, started_at, completed_at, created_at')

    const jobs = (jobsData ?? []) as Array<Pick<ProcessingJob, 'id' | 'status' | 'started_at' | 'completed_at' | 'created_at'>>

    const jobStatusCounts: Record<string, number> = {
      queued: 0,
      processing: 0,
      completed: 0,
      failed: 0,
    }
    let totalCompletionTimeMs = 0
    let completedJobCount = 0

    for (const job of jobs) {
      if (job.status in jobStatusCounts) {
        jobStatusCounts[job.status]++
      }
      if (job.status === 'completed' && job.started_at && job.completed_at) {
        const startTime = new Date(job.started_at).getTime()
        const endTime = new Date(job.completed_at).getTime()
        const duration = endTime - startTime
        if (duration > 0) {
          totalCompletionTimeMs += duration
          completedJobCount++
        }
      }
    }

    const avgCompletionSeconds = completedJobCount > 0
      ? Math.round(totalCompletionTimeMs / completedJobCount / 1000)
      : 0

    const jobStats = {
      statusCounts: jobStatusCounts,
      totalJobs: jobs.length,
      avgCompletionSeconds,
    }

    // ---- Department popularity ----
    // Get all departments across all orgs
    const { data: deptsData } = await adminClient
      .from('departments')
      .select('id, name, org_id')

    const departments = (deptsData ?? []) as Array<{ id: string; name: string; org_id: string }>

    // Fetch all SOPs for department counting
    const { data: allSopsDeptData } = await adminClient
      .from('sops')
      .select('department_id')

    const allSopsDept = (allSopsDeptData ?? []) as Array<{ department_id: string | null }>

    const sopCountByDept: Record<string, number> = {}
    for (const sop of allSopsDept) {
      if (sop.department_id) {
        sopCountByDept[sop.department_id] = (sopCountByDept[sop.department_id] ?? 0) + 1
      }
    }

    const departmentStats = departments.map(dept => ({
      id: dept.id,
      name: dept.name,
      sopCount: sopCountByDept[dept.id] ?? 0,
    })).sort((a, b) => b.sopCount - a.sopCount)

    // Add unassigned count
    const unassignedCount = allSopsDept.filter(s => !s.department_id).length

    // ---- Quiz completion stats ----
    const { data: quizData } = await adminClient
      .from('quiz_attempts')
      .select('id, score_percent')

    const quizAttempts = (quizData ?? []) as Array<Pick<QuizAttempt, 'id' | 'score_percent'>>

    const totalQuizAttempts = quizAttempts.length
    const avgQuizScore = totalQuizAttempts > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.score_percent, 0) / totalQuizAttempts)
      : 0

    const quizStats = {
      totalAttempts: totalQuizAttempts,
      avgScore: avgQuizScore,
    }

    // Log admin action
    await logAdminAction(adminClient, user.id, 'view_usage_analytics', 'analytics')

    return NextResponse.json({
      data: {
        sopsPerDay,
        inputMethodBreakdown,
        jobStats,
        departmentStats: {
          departments: departmentStats,
          unassignedSops: unassignedCount,
        },
        quizStats,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
