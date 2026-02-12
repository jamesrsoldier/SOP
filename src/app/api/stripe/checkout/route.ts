import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { createCheckoutSession } from '@/lib/stripe/helpers'
import type { UserProfile, Organization } from '@/types/database'

const CheckoutSchema = z.object({
  plan: z.enum(['starter', 'growth', 'enterprise']),
})

export async function POST(request: NextRequest) {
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

    const body: unknown = await request.json()
    const parsed = CheckoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid plan', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { data: org } = await supabase
      .from('organizations')
      .select('name, stripe_customer_id')
      .eq('id', org_id)
      .single()

    const typedOrg = org as Pick<Organization, 'name' | 'stripe_customer_id'> | null
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    const session = await createCheckoutSession({
      orgId: org_id,
      orgName: typedOrg?.name ?? 'Organization',
      plan: parsed.data.plan,
      customerId: typedOrg?.stripe_customer_id,
      successUrl: `${appUrl}/settings/billing?success=true`,
      cancelUrl: `${appUrl}/settings/billing?canceled=true`,
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create checkout session'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
