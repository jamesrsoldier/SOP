import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { getStripeClient } from '@/lib/stripe/client'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

// Helper to update org records via admin client (untyped client needs explicit cast)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function updateOrg(filter: { id?: string; stripe_subscription_id?: string }, data: Record<string, any>) {
  const supabase = getSupabaseAdminClient()
  let query = supabase.from('organizations').update(data as never)
  if (filter.id) {
    query = query.eq('id', filter.id)
  } else if (filter.stripe_subscription_id) {
    query = query.eq('stripe_subscription_id', filter.stripe_subscription_id)
  }
  return query
}

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }

  let event: Stripe.Event

  try {
    const stripe = getStripeClient()
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook signature verification failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const orgId = session.metadata?.org_id
        const plan = session.metadata?.plan

        if (orgId && plan) {
          await updateOrg({ id: orgId }, {
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.subscription as string,
            subscription_plan: plan,
            subscription_status: 'active',
            billing_cycle_reset_at: new Date().toISOString(),
          })
        }
        break
      }

      case 'invoice.paid': {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const invoicePaid = event.data.object as any
        const subIdPaid = (invoicePaid.subscription ?? invoicePaid.parent?.subscription_details?.subscription) as string | undefined

        if (subIdPaid) {
          await updateOrg({ stripe_subscription_id: subIdPaid }, {
            subscription_status: 'active',
            sops_used_this_month: 0,
            billing_cycle_reset_at: new Date().toISOString(),
          })
        }
        break
      }

      case 'invoice.payment_failed': {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const invoiceFailed = event.data.object as any
        const subIdFailed = (invoiceFailed.subscription ?? invoiceFailed.parent?.subscription_details?.subscription) as string | undefined

        if (subIdFailed) {
          await updateOrg({ stripe_subscription_id: subIdFailed }, {
            subscription_status: 'past_due',
          })
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const orgId = subscription.metadata?.org_id

        const data = {
          subscription_plan: 'free',
          subscription_status: 'active',
          stripe_subscription_id: null,
        }

        if (orgId) {
          await updateOrg({ id: orgId }, data)
        } else {
          await updateOrg({ stripe_subscription_id: subscription.id }, data)
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const plan = subscription.metadata?.plan

        if (plan) {
          const orgId = subscription.metadata?.org_id
          const data = {
            subscription_plan: plan,
            subscription_status: subscription.status === 'active' ? 'active' : subscription.status,
          }

          if (orgId) {
            await updateOrg({ id: orgId }, data)
          } else {
            await updateOrg({ stripe_subscription_id: subscription.id }, data)
          }
        }
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook processing failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
