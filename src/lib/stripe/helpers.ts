import { getStripeClient } from './client'
import type { PlanKey } from './plans'

function getPriceId(plan: Exclude<PlanKey, 'free'>): string | undefined {
  const ids: Record<Exclude<PlanKey, 'free'>, string | undefined> = {
    starter: process.env.STRIPE_STARTER_PRICE_ID,
    growth: process.env.STRIPE_GROWTH_PRICE_ID,
    enterprise: process.env.STRIPE_ENTERPRISE_PRICE_ID,
  }
  return ids[plan]
}

export async function createCheckoutSession(params: {
  orgId: string
  orgName: string
  plan: Exclude<PlanKey, 'free'>
  customerId?: string | null
  successUrl: string
  cancelUrl: string
}) {
  const stripe = getStripeClient()
  const priceId = getPriceId(params.plan)

  if (!priceId) {
    throw new Error(`No Stripe price ID configured for plan: ${params.plan}`)
  }

  const sessionParams: Record<string, unknown> = {
    mode: 'subscription' as const,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: { org_id: params.orgId, plan: params.plan },
    subscription_data: {
      metadata: { org_id: params.orgId, plan: params.plan },
    },
  }

  if (params.customerId) {
    sessionParams.customer = params.customerId
  } else {
    sessionParams.customer_creation = 'always'
    sessionParams.customer_email = undefined // Let user enter email
  }

  const session = await stripe.checkout.sessions.create(sessionParams as Parameters<typeof stripe.checkout.sessions.create>[0])
  return session
}

export async function createPortalSession(customerId: string, returnUrl: string) {
  const stripe = getStripeClient()
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })
  return session
}

export async function cancelSubscription(subscriptionId: string) {
  const stripe = getStripeClient()
  return stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  })
}

export async function reactivateSubscription(subscriptionId: string) {
  const stripe = getStripeClient()
  return stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: false,
  })
}
