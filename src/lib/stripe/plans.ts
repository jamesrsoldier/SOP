// ============================================================
// Stripe Plan Configuration
// ============================================================

export type PlanKey = 'free' | 'starter' | 'growth' | 'enterprise'

export interface PlanConfig {
  name: string
  price: number
  sops: number     // -1 = unlimited
  team: number     // -1 = unlimited
  audio: number    // minutes, -1 = unlimited, 0 = none
}

export const PLANS: Record<PlanKey, PlanConfig> = {
  free: { name: 'Free Trial', price: 0, sops: 2, team: 1, audio: 0 },
  starter: { name: 'Starter', price: 49, sops: 5, team: 1, audio: 30 },
  growth: { name: 'Growth', price: 149, sops: 25, team: 10, audio: 120 },
  enterprise: { name: 'Enterprise', price: 399, sops: -1, team: -1, audio: -1 },
}

export function getPlanByKey(key: string): PlanConfig | null {
  if (key in PLANS) {
    return PLANS[key as PlanKey]
  }
  return null
}

export function isWithinSOPLimit(plan: PlanKey, currentCount: number): boolean {
  const config = PLANS[plan]
  if (config.sops === -1) return true
  return currentCount < config.sops
}

export function isWithinTeamLimit(plan: PlanKey, currentCount: number): boolean {
  const config = PLANS[plan]
  if (config.team === -1) return true
  return currentCount < config.team
}

export function isWithinAudioLimit(plan: PlanKey, usedMinutes: number): boolean {
  const config = PLANS[plan]
  if (config.audio === -1) return true
  if (config.audio === 0) return false
  return usedMinutes < config.audio
}

export function formatPlanPrice(plan: PlanKey): string {
  const config = PLANS[plan]
  if (config.price === 0) return 'Free'
  return `$${config.price}/mo`
}

export function formatPlanLimit(value: number, unit: string): string {
  if (value === -1) return 'Unlimited'
  if (value === 0) return 'None'
  return `${value} ${unit}`
}
