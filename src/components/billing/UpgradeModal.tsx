'use client'

import { useState } from 'react'
import { Zap, ArrowRight } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { PLANS, type PlanKey, formatPlanPrice, formatPlanLimit } from '@/lib/stripe/plans'
import { useToast } from '@/hooks/useToast'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
  feature?: string
  currentPlan: PlanKey
}

const PLAN_ORDER: PlanKey[] = ['free', 'starter', 'growth', 'enterprise']

function getNextPlan(current: PlanKey): PlanKey {
  const idx = PLAN_ORDER.indexOf(current)
  return idx < PLAN_ORDER.length - 1 ? PLAN_ORDER[idx + 1] : current
}

function UpgradeModal({ isOpen, onClose, feature, currentPlan }: UpgradeModalProps) {
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)

  const recommended = getNextPlan(currentPlan)
  const currentConfig = PLANS[currentPlan]
  const recommendedConfig = PLANS[recommended]

  async function handleUpgrade() {
    if (recommended === 'free' || recommended === currentPlan) return
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: recommended }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error ?? 'Failed to create checkout')
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Checkout failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upgrade Your Plan" size="md">
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
            <Zap className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {feature ? `You've reached your ${feature} limit` : 'Upgrade to continue'}
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Your {currentConfig.name} plan allows {formatPlanLimit(currentConfig.sops, 'SOPs/mo')}.
            </p>
          </div>
        </div>

        {/* Comparison */}
        <div className="flex items-center gap-3">
          <div className="flex-1 rounded-lg border border-[var(--border-primary)] p-3 text-center">
            <p className="text-xs text-[var(--text-tertiary)]">Current</p>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{currentConfig.name}</p>
            <p className="text-lg font-bold text-[var(--text-primary)]">{formatPlanPrice(currentPlan)}</p>
            <p className="text-xs text-[var(--text-secondary)]">{formatPlanLimit(currentConfig.sops, 'SOPs')}</p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-[var(--text-tertiary)]" />
          <div className="flex-1 rounded-lg border-2 border-brand-500 bg-brand-50/50 p-3 text-center dark:bg-brand-950/20">
            <p className="text-xs text-brand-600 dark:text-brand-400">Recommended</p>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{recommendedConfig.name}</p>
            <p className="text-lg font-bold text-[var(--text-primary)]">{formatPlanPrice(recommended)}</p>
            <p className="text-xs text-[var(--text-secondary)]">{formatPlanLimit(recommendedConfig.sops, 'SOPs')}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Maybe Later
          </Button>
          {currentPlan === 'enterprise' ? (
            <Button variant="primary" className="flex-1" disabled>
              Contact Support
            </Button>
          ) : (
            <Button variant="primary" className="flex-1" loading={loading} onClick={handleUpgrade}>
              <Zap className="mr-1.5 h-4 w-4" />
              Upgrade Now
            </Button>
          )}
        </div>
      </div>
    </Modal>
  )
}

export { UpgradeModal }
