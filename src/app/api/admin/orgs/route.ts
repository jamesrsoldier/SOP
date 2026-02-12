import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import type { Organization, SubscriptionPlan } from '@/types/database'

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

export async function GET(request: NextRequest) {
  try {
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

    const url = new URL(request.url)
    const search = url.searchParams.get('search') ?? ''
    const plan = url.searchParams.get('plan') as SubscriptionPlan | null
    const status = url.searchParams.get('status') ?? ''

    let orgsQuery = adminClient
      .from('organizations')
      .select('*')
      .order('created_at', { ascending: false })

    if (search) orgsQuery = orgsQuery.ilike('name', `%${search}%`)
    if (plan) orgsQuery = orgsQuery.eq('subscription_plan', plan)
    if (status) orgsQuery = orgsQuery.eq('subscription_status', status)

    const { data: orgs, error: orgsError } = await orgsQuery
    if (orgsError) {
      return NextResponse.json(
        { error: `Failed to fetch organizations: ${orgsError.message}` },
        { status: 500 }
      )
    }

    const organizations = (orgs ?? []) as Organization[]
    const orgIds = organizations.map(o => o.id)

    const { data: allUsers } = orgIds.length > 0
      ? await adminClient.from('user_profiles').select('org_id').in('org_id', orgIds)
      : { data: [] as never[] }

    const usersByOrg: Record<string, number> = {}
    for (const u of (allUsers ?? []) as Array<{ org_id: string }>) {
      usersByOrg[u.org_id] = (usersByOrg[u.org_id] ?? 0) + 1
    }

    const { data: allSops } = orgIds.length > 0
      ? await adminClient.from('sops').select('id, org_id').in('org_id', orgIds)
      : { data: [] as never[] }

    const sopsByOrg: Record<string, number> = {}
    const sopIdsByOrg: Record<string, string[]> = {}
    for (const s of (allSops ?? []) as Array<{ id: string; org_id: string }>) {
      sopsByOrg[s.org_id] = (sopsByOrg[s.org_id] ?? 0) + 1
      if (!sopIdsByOrg[s.org_id]) sopIdsByOrg[s.org_id] = []
      sopIdsByOrg[s.org_id].push(s.id)
    }

    const allSopIds = (allSops ?? []).map((s: { id: string }) => s.id)
    const { data: allViews } = allSopIds.length > 0
      ? await adminClient.from('sop_views').select('sop_id').in('sop_id', allSopIds)
      : { data: [] as never[] }

    const viewsBySop: Record<string, number> = {}
    for (const v of (allViews ?? []) as Array<{ sop_id: string }>) {
      viewsBySop[v.sop_id] = (viewsBySop[v.sop_id] ?? 0) + 1
    }

    const viewsByOrg: Record<string, number> = {}
    for (const [orgId, sopIds] of Object.entries(sopIdsByOrg)) {
      viewsByOrg[orgId] = sopIds.reduce((sum, sopId) => sum + (viewsBySop[sopId] ?? 0), 0)
    }

    const enrichedOrgs = organizations.map(org => ({
      ...org,
      stats: {
        userCount: usersByOrg[org.id] ?? 0,
        sopCount: sopsByOrg[org.id] ?? 0,
        totalViews: viewsByOrg[org.id] ?? 0,
      },
    }))

    await logAdminAction(adminClient, user.id, 'list_organizations', 'organization', undefined, {
      search: search || undefined,
      plan: plan || undefined,
      status: status || undefined,
      resultCount: enrichedOrgs.length,
    })

    return NextResponse.json({
      data: { organizations: enrichedOrgs, total: enrichedOrgs.length },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
