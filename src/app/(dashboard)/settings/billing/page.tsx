'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ExternalLink, Zap } from 'lucide-react'
import { useUser } from '@/hooks/useUser'
import { useToast } from '@/hooks/useToast'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { PLANS, type PlanKey, formatPlanPrice, formatPlanLimit } from '@/lib/stripe/plans'

const PLAN_FEATURES: Record<PlanKey, string[]> = {
  free: ['Basic SOP generation', 'Text input only', 'Export to DOCX/PDF'],
  starter: ['All input methods', 'Export to DOCX/PDF', 'Share links', 'Checklist & flowchart'],
  growth: ['Everything in Starter', 'Priority support', 'Analytics dashboard', 'Quiz generation'],
  enterprise: ['Everything in Growth', 'Custom branding', 'Dedicated support', 'API access'],
}

const PLAN_ORDER: PlanKey[] = ['free', 'starter', 'growth', 'enterprise']

export default function BillingPage() {
  const router = useRouter()
  const { organization, loading } = useUser()
  const { addToast } = useToast()
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)

  const currentPlan = (organization?.subscription_plan ?? 'free') as PlanKey
  const sopsUsed = organization?.sops_used_this_month ?? 0
  const planConfig = PLANS[currentPlan]
  const sopLimit = planConfig.sops

  async function handleUpgrade(plan: PlanKey) {
    if (plan === 'free') return
    setCheckoutLoading(plan)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error ?? 'Failed to create checkout')
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to start checkout', 'error')
    } finally {
      setCheckoutLoading(null)
    }
  }

  async function handleManageBilling() {
    setPortalLoading(true)
    try {
      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error ?? 'Failed to open billing portal')
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to open billing portal', 'error')
    } finally {
      setPortalLoading(false)
    }
  }

  // Handle URL params from Stripe redirect (once only)
  const handledRedirect = useRef(false)
  useEffect(() => {
    if (handledRedirect.current) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('success') === 'true') {
      handledRedirect.current = true
      addToast('Subscription activated successfully!', 'success')
      router.replace('/settings/billing')
    } else if (params.get('canceled') === 'true') {
      handledRedirect.current = true
      router.replace('/settings/billing')
    }
  }, [addToast, router])

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Billing</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Manage your subscription and payment details</p>
        </div>
        <Skeleton className="h-40 rounded-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Billing</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Manage your subscription and payment details</p>
      </div>

      {/* Current Plan Card */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{planConfig.name}</h2>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                organization?.subscription_status === 'active'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : organization?.subscription_status === 'past_due'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
              }`}>
                {organization?.subscription_status ?? 'active'}
              </span>
            </div>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{formatPlanPrice(currentPlan)}</p>
          </div>
          {organization?.stripe_customer_id && (
            <Button variant="secondary" size="sm" loading={portalLoading} onClick={handleManageBilling}>
              <ExternalLink className="mr-1.5 h-4 w-4" />
              Manage Billing
            </Button>
          )}
        </div>

        {/* Usage */}
        <div className="mt-6 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-[var(--text-secondary)]">SOPs this month</span>
              <span className="font-medium text-[var(--text-primary)]">
                {sopsUsed} / {sopLimit === -1 ? 'Unlimited' : sopLimit}
              </span>
            </div>
            {sopLimit !== -1 && (
              <ProgressBar
                value={sopsUsed}
                max={sopLimit}
                color={sopsUsed >= sopLimit ? 'red' : 'brand'}
              />
            )}
          </div>
        </div>
      </div>

      {/* Plan Grid */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Choose a Plan</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLAN_ORDER.map((planKey) => {
            const plan = PLANS[planKey]
            const isCurrent = planKey === currentPlan
            const isUpgrade = PLAN_ORDER.indexOf(planKey) > PLAN_ORDER.indexOf(currentPlan)

            return (
              <div
                key={planKey}
                className={`relative rounded-xl border p-5 ${
                  isCurrent
                    ? 'border-brand-500 bg-brand-50/50 dark:border-brand-400 dark:bg-brand-950/20'
                    : 'border-[var(--border-primary)] bg-[var(--bg-primary)]'
                }`}
              >
                {isCurrent && (
                  <span className="absolute -top-2.5 left-4 rounded-full bg-brand-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Current
                  </span>
                )}
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{plan.name}</h3>
                <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {plan.price === 0 ? 'Free' : `$${plan.price}`}
                  {plan.price > 0 && <span className="text-sm font-normal text-[var(--text-tertiary)]">/mo</span>}
                </p>

                <ul className="mt-4 space-y-2">
                  <li className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Check className="h-4 w-4 shrink-0 text-brand-500" />
                    {formatPlanLimit(plan.sops, 'SOPs/mo')}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Check className="h-4 w-4 shrink-0 text-brand-500" />
                    {formatPlanLimit(plan.team, 'team members')}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                    <Check className="h-4 w-4 shrink-0 text-brand-500" />
                    {formatPlanLimit(plan.audio, 'min audio')}
                  </li>
                  {PLAN_FEATURES[planKey].map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                      <Check className="h-4 w-4 shrink-0 text-brand-500" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-5">
                  {isCurrent ? (
                    <Button variant="secondary" size="sm" disabled className="w-full">
                      Current Plan
                    </Button>
                  ) : isUpgrade ? (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      loading={checkoutLoading === planKey}
                      onClick={() => handleUpgrade(planKey)}
                    >
                      <Zap className="mr-1.5 h-4 w-4" />
                      Upgrade
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" disabled className="w-full">
                      Downgrade
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
