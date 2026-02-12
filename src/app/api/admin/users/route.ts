import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import type { UserRole } from '@/types/database'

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
// GET /api/admin/users — List all users across all orgs
// ============================================================

export async function GET(request: NextRequest) {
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

    // Parse query params
    const url = new URL(request.url)
    const search = url.searchParams.get('search') ?? ''
    const role = url.searchParams.get('role') as UserRole | null

    // Fetch all user profiles
    let usersQuery = adminClient
      .from('user_profiles')
      .select('id, org_id, full_name, avatar_url, role, is_superadmin, created_at')
      .order('created_at', { ascending: false })

    if (search) {
      usersQuery = usersQuery.ilike('full_name', `%${search}%`)
    }
    if (role) {
      usersQuery = usersQuery.eq('role', role)
    }

    const { data: usersData, error: usersError } = await usersQuery
    if (usersError) {
      return NextResponse.json(
        { error: `Failed to fetch users: ${usersError.message}` },
        { status: 500 }
      )
    }

    const users = (usersData ?? []) as Array<{
      id: string
      org_id: string | null
      full_name: string | null
      avatar_url: string | null
      role: UserRole
      is_superadmin: boolean
      created_at: string
    }>

    // Fetch all organizations to map org names
    const orgIds = [...new Set(users.map(u => u.org_id).filter(Boolean))] as string[]
    const { data: orgsData } = orgIds.length > 0
      ? await adminClient
          .from('organizations')
          .select('id, name, subscription_plan')
          .in('id', orgIds)
      : { data: [] as never[] }

    const orgMap: Record<string, { name: string; subscription_plan: string }> = {}
    for (const org of (orgsData ?? []) as Array<{ id: string; name: string; subscription_plan: string }>) {
      orgMap[org.id] = { name: org.name, subscription_plan: org.subscription_plan }
    }

    // Enrich users with org info
    const enrichedUsers = users.map(u => ({
      id: u.id,
      full_name: u.full_name,
      avatar_url: u.avatar_url,
      role: u.role,
      is_superadmin: u.is_superadmin,
      created_at: u.created_at,
      org_id: u.org_id,
      org_name: u.org_id ? (orgMap[u.org_id]?.name ?? 'Unknown') : null,
      org_plan: u.org_id ? (orgMap[u.org_id]?.subscription_plan ?? null) : null,
    }))

    // Log admin action
    await logAdminAction(adminClient, user.id, 'list_users', 'user', undefined, {
      search: search || undefined,
      role: role || undefined,
      resultCount: enrichedUsers.length,
    })

    return NextResponse.json({
      data: {
        users: enrichedUsers,
        total: enrichedUsers.length,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
