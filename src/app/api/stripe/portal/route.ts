import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { createPortalSession } from '@/lib/stripe/helpers'
import type { UserProfile, Organization } from '@/types/database'

export async function POST(request: NextRequest) {
  // Consume request body to avoid Next.js warnings
  await request.text().catch(() => {})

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

    const { data: org } = await supabase
      .from('organizations')
      .select('stripe_customer_id')
      .eq('id', org_id)
      .single()

    const typedOrg = org as Pick<Organization, 'stripe_customer_id'> | null

    if (!typedOrg?.stripe_customer_id) {
      return NextResponse.json(
        { error: 'No billing account found. Please subscribe to a plan first.' },
        { status: 400 },
      )
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const session = await createPortalSession(
      typedOrg.stripe_customer_id,
      `${appUrl}/settings/billing`,
    )

    return NextResponse.json({ url: session.url })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create portal session'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
