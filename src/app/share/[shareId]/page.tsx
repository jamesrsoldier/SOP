import { notFound } from 'next/navigation'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'
import { ShareSOPView } from './ShareSOPView'
import type { SOP } from '@/types/database'

interface PageProps {
  params: Promise<{ shareId: string }>
}

export default async function SharePage({ params }: PageProps) {
  const { shareId } = await params

  const supabase = getSupabaseAdminClient()

  // Fetch SOP by share_id using admin client (bypasses RLS for public access)
  const { data: sop, error } = await supabase
    .from('sops')
    .select('*')
    .eq('share_id', shareId)
    .single()

  if (error || !sop) {
    notFound()
  }

  const sopData = sop as SOP

  // Only published SOPs are viewable via share link
  if (sopData.status !== 'published') {
    notFound()
  }

  // Track the view (fire-and-forget)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(supabase.from('sop_views') as any)
    .insert({
      sop_id: sopData.id,
      share_link: true,
      viewed_at: new Date().toISOString(),
    })
    .then(() => { /* intentionally empty */ })

  return <ShareSOPView sop={sopData} />
}
