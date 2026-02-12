import { redirect } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { DepartmentsListClient } from '@/components/departments/DepartmentsListClient'
import type { Department } from '@/types/database'

export default async function DepartmentsPage() {
  const supabase = await getSupabaseServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user profile to get org_id
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id')
    .eq('id', user.id)
    .single()

  if (!profile?.org_id) {
    redirect('/onboarding')
  }

  const orgId = profile.org_id

  // Fetch departments ordered by sort_order
  const { data: departments } = await supabase
    .from('departments')
    .select('*')
    .eq('org_id', orgId)
    .order('sort_order', { ascending: true })

  const deptList = (departments ?? []) as Department[]

  // Fetch SOP counts per department
  const sopCounts: Record<string, number> = {}

  if (deptList.length > 0) {
    // Fetch all SOPs for this org with a department_id
    const { data: sops } = await supabase
      .from('sops')
      .select('department_id')
      .eq('org_id', orgId)
      .not('department_id', 'is', null)

    if (sops) {
      for (const sop of sops) {
        if (sop.department_id) {
          sopCounts[sop.department_id] = (sopCounts[sop.department_id] ?? 0) + 1
        }
      }
    }
  }

  return (
    <DepartmentsListClient
      initialDepartments={deptList}
      sopCounts={sopCounts}
    />
  )
}
