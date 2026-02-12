import { redirect, notFound } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { DepartmentDetailClient } from '@/components/departments/DepartmentDetailClient'
import type { Department, SOP, UserProfile } from '@/types/database'

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await getSupabaseServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id, role')
    .eq('id', user.id)
    .single()

  if (!profile?.org_id) {
    redirect('/onboarding')
  }

  const userProfile = profile as Pick<UserProfile, 'org_id' | 'role'>
  const orgId = userProfile.org_id as string

  // Fetch department (verify it belongs to user's org)
  const { data: department, error } = await supabase
    .from('departments')
    .select('*')
    .eq('id', id)
    .eq('org_id', orgId)
    .single()

  if (error || !department) {
    notFound()
  }

  // Fetch SOPs for this department
  const { data: sops, count } = await supabase
    .from('sops')
    .select('*', { count: 'exact' })
    .eq('department_id', id)
    .eq('org_id', orgId)
    .order('updated_at', { ascending: false })
    .limit(50)

  return (
    <DepartmentDetailClient
      department={department as Department}
      sopCount={count ?? 0}
      sops={(sops as SOP[]) ?? []}
      userRole={userProfile.role}
    />
  )
}
