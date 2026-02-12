import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { UserProfile } from '@/types/database'

export async function GET(request: NextRequest) {
  // Consume search params to avoid unused warnings
  void request.nextUrl

  try {
    const supabase = await getSupabaseServerClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 400 })
    const { org_id } = (profile as Pick<UserProfile, 'org_id'>)
    if (!org_id) return NextResponse.json({ error: 'No organization' }, { status: 400 })

    // SOP counts by status
    const { data: sops } = await supabase
      .from('sops')
      .select('id, status, title, department_id')
      .eq('org_id', org_id)

    const allSops = (sops ?? []) as Array<{ id: string; status: string; title: string; department_id: string | null }>
    const sopCounts = {
      draft: allSops.filter(s => s.status === 'draft').length,
      review: allSops.filter(s => s.status === 'review').length,
      published: allSops.filter(s => s.status === 'published').length,
      archived: allSops.filter(s => s.status === 'archived').length,
      total: allSops.length,
    }

    // Views over last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Scope views to this org's SOPs only
    const sopIds = allSops.map(s => s.id)
    const { data: views } = sopIds.length > 0
      ? await supabase
          .from('sop_views')
          .select('sop_id, viewed_at')
          .in('sop_id', sopIds)
          .gte('viewed_at', thirtyDaysAgo.toISOString())
      : { data: [] as never[] }

    // Group views by day
    const viewsByDay: Record<string, number> = {}
    for (let i = 0; i < 30; i++) {
      const d = new Date()
      d.setDate(d.getDate() - (29 - i))
      viewsByDay[d.toISOString().split('T')[0]] = 0
    }
    for (const view of (views ?? []) as Array<{ sop_id: string; viewed_at: string }>) {
      const day = view.viewed_at.split('T')[0]
      if (day in viewsByDay) {
        viewsByDay[day]++
      }
    }
    const viewsOverTime = Object.entries(viewsByDay).map(([date, count]) => ({
      date,
      views: count,
    }))

    // Quiz stats
    const { data: quizAttempts } = await supabase
      .from('quiz_attempts')
      .select('score_percent, completed_at')
      .eq('org_id', org_id)
      .order('completed_at', { ascending: false })
      .limit(10)

    const attempts = (quizAttempts ?? []) as Array<{ score_percent: number; completed_at: string }>
    const averageScore = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.score_percent, 0) / attempts.length)
      : 0

    // Department coverage
    const { data: departments } = await supabase
      .from('departments')
      .select('id, name, color')
      .eq('org_id', org_id)

    const depts = (departments ?? []) as Array<{ id: string; name: string; color: string }>
    const departmentCoverage = depts.map(dept => ({
      name: dept.name,
      color: dept.color,
      count: allSops.filter(s => s.department_id === dept.id).length,
    }))

    // Add "Unassigned" for SOPs without department
    const unassignedCount = allSops.filter(s => !s.department_id).length
    if (unassignedCount > 0) {
      departmentCoverage.push({ name: 'Unassigned', color: '#6B7280', count: unassignedCount })
    }

    // Top viewed SOPs
    const sopViewCounts: Record<string, number> = {}
    for (const view of (views ?? []) as Array<{ sop_id: string; viewed_at: string }>) {
      sopViewCounts[view.sop_id] = (sopViewCounts[view.sop_id] ?? 0) + 1
    }

    const topViewedSops = Object.entries(sopViewCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([sopId, viewCount]) => {
        const sop = allSops.find(s => s.id === sopId)
        return { id: sopId, title: sop?.title ?? 'Unknown SOP', views: viewCount }
      })

    return NextResponse.json({
      data: {
        sopCounts,
        viewsOverTime,
        quizStats: {
          averageScore,
          totalAttempts: attempts.length,
          recentAttempts: attempts.slice(0, 5).map(a => ({
            score: a.score_percent,
            date: a.completed_at,
          })),
        },
        departmentCoverage,
        topViewedSops,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch analytics'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
