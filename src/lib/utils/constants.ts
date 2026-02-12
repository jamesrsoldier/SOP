// ============================================================
// Application Constants
// ============================================================

export const APP_NAME = 'SOPForge'

// ============================================================
// Subscription Plans
// ============================================================

export interface PlanConfig {
  name: string
  price: number
  sops: number
  team: number
  audio: number
}

export const PLANS: Record<string, PlanConfig> = {
  free: { name: 'Free Trial', price: 0, sops: 2, team: 1, audio: 0 },
  starter: { name: 'Starter', price: 49, sops: 5, team: 1, audio: 30 },
  growth: { name: 'Growth', price: 149, sops: 25, team: 10, audio: 120 },
  enterprise: { name: 'Enterprise', price: 399, sops: -1, team: -1, audio: -1 },
} as const

// ============================================================
// SOP Statuses
// ============================================================

export const SOP_STATUSES = ['draft', 'review', 'published', 'archived'] as const

export type SOPStatusValue = (typeof SOP_STATUSES)[number]

// ============================================================
// Department Suggestions by Industry
// ============================================================

export const DEPARTMENTS_SUGGESTIONS: Record<string, string[]> = {
  'Technology': [
    'Engineering',
    'Product',
    'Design',
    'DevOps',
    'QA',
    'IT Support',
    'Security',
    'Data',
  ],
  'Healthcare': [
    'Clinical Operations',
    'Nursing',
    'Pharmacy',
    'Lab',
    'Administration',
    'Billing',
    'Compliance',
    'Patient Services',
  ],
  'Finance': [
    'Accounting',
    'Compliance',
    'Risk Management',
    'Trading',
    'Client Services',
    'Operations',
    'Legal',
    'Treasury',
  ],
  'Retail': [
    'Sales',
    'Merchandising',
    'Inventory',
    'Customer Service',
    'Marketing',
    'Logistics',
    'Store Operations',
    'E-Commerce',
  ],
  'Manufacturing': [
    'Production',
    'Quality Control',
    'Supply Chain',
    'Maintenance',
    'Safety',
    'Shipping',
    'R&D',
    'Procurement',
  ],
  'Education': [
    'Academic Affairs',
    'Student Services',
    'Admissions',
    'Financial Aid',
    'IT',
    'Facilities',
    'Library',
    'Athletics',
  ],
  'Legal': [
    'Litigation',
    'Corporate Law',
    'Compliance',
    'Contracts',
    'Paralegal Services',
    'Client Relations',
    'Billing',
    'Research',
  ],
  'Real Estate': [
    'Property Management',
    'Leasing',
    'Maintenance',
    'Sales',
    'Marketing',
    'Finance',
    'Legal',
    'Client Services',
  ],
  'Hospitality': [
    'Front Desk',
    'Housekeeping',
    'Food & Beverage',
    'Events',
    'Maintenance',
    'Guest Services',
    'Marketing',
    'Reservations',
  ],
  'Construction': [
    'Project Management',
    'Estimating',
    'Safety',
    'Field Operations',
    'Procurement',
    'Quality',
    'Finance',
    'HR',
  ],
  'Consulting': [
    'Strategy',
    'Operations',
    'Technology',
    'Change Management',
    'Analytics',
    'Client Services',
    'Marketing',
    'Finance',
  ],
  'General': [
    'Operations',
    'Sales',
    'Marketing',
    'Customer Support',
    'Finance',
    'HR',
    'IT',
    'Administration',
  ],
}

// ============================================================
// File Size Limits
// ============================================================

/** 2 GB in bytes */
export const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024

// ============================================================
// Accepted File Formats
// ============================================================

export const ACCEPTED_AUDIO_FORMATS = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/flac',
  'audio/aac',
] as const

export const ACCEPTED_VIDEO_FORMATS = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
  'video/ogg',
] as const

export const ACCEPTED_DOCUMENT_FORMATS = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
  'text/markdown',
  'text/csv',
] as const

// ============================================================
// Onboarding Steps
// ============================================================

export const ONBOARDING_STEPS = [
  'welcome',
  'company',
  'branding',
  'departments',
  'first_sop',
  'ready',
] as const

export type OnboardingStepValue = (typeof ONBOARDING_STEPS)[number]
