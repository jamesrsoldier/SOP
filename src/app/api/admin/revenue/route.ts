import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { PLANS, type PlanKey } from '@/lib/stripe/plans'
import type { Organization, SubscriptionPlan } from '@/types/database'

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
// GET /api/admin/revenue — Revenue analytics data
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

    // Fetch all organizations with plan and status info
    const { data: orgsData, error: orgsError } = await adminClient
      .from('organizations')
      .select('id, subscription_plan, subscription_status, created_at')

    if (orgsError) {
      return NextResponse.json(
        { error: `Failed to fetch organizations: ${orgsError.message}` },
        { status: 500 }
      )
    }

    const orgs = (orgsData ?? []) as Array<Pick<Organization, 'id' | 'subscription_plan' | 'subscription_status' | 'created_at'>>

    // ---- Calculate MRR ----
    // Only count active subscriptions
    const activeOrgs = orgs.filter(o => o.subscription_status === 'active' || o.subscription_status === 'trialing')
    let mrr = 0
    for (const org of activeOrgs) {
      const planConfig = PLANS[org.subscription_plan as PlanKey]
      if (planConfig) {
        mrr += planConfig.price
      }
    }

    // ---- Plan distribution ----
    const planDistribution: Record<SubscriptionPlan, number> = {
      free: 0,
      starter: 0,
      growth: 0,
      enterprise: 0,
    }
    for (const org of orgs) {
      const plan = org.subscription_plan as SubscriptionPlan
      if (plan in planDistribution) {
        planDistribution[plan]++
      }
    }

    // ---- Conversion rate ----
    const totalOrgs = orgs.length
    const paidOrgs = orgs.filter(o => o.subscription_plan !== 'free').length
    const conversionRate = totalOrgs > 0
      ? Math.round((paidOrgs / totalOrgs) * 10000) / 100
      : 0

    // ---- Monthly revenue trend (last 12 months) ----
    // Approximate revenue by looking at org creation dates and their current plan
    // This is a simplified model — for production, you'd track subscription change events
    const now = new Date()
    const revenueHistory: Array<{ month: string; revenue: number; orgCount: number }> = []

    for (let i = 11; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)
      const monthLabel = monthDate.toISOString().slice(0, 7) // YYYY-MM

      // Count orgs that existed by end of this month
      const orgsExisting = orgs.filter(o => new Date(o.created_at) <= monthEnd)
      const activeInMonth = orgsExisting.filter(
        o => o.subscription_status === 'active' || o.subscription_status === 'trialing'
      )

      let monthRevenue = 0
      for (const org of activeInMonth) {
        const planConfig = PLANS[org.subscription_plan as PlanKey]
        if (planConfig) {
          monthRevenue += planConfig.price
        }
      }

      revenueHistory.push({
        month: monthLabel,
        revenue: monthRevenue,
        orgCount: activeInMonth.length,
      })
    }

    // Log admin action
    await logAdminAction(adminClient, user.id, 'view_revenue_analytics', 'analytics')

    return NextResponse.json({
      data: {
        mrr,
        planDistribution,
        conversionRate,
        revenueHistory,
        summary: {
          totalOrgs,
          paidOrgs,
          freeOrgs: totalOrgs - paidOrgs,
          arr: mrr * 12,
        },
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
