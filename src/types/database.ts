// ============================================================
// Database types matching the Supabase schema
// ============================================================

import type {
  SOPDefinition,
  SOPRole,
  RACIEntry,
  SOPPrerequisite,
  SOPException,
  QualityAssurance,
  StepBranch,
} from './sop'

// ============================================================
// Enums / Union Types
// ============================================================

export type SubscriptionPlan = 'free' | 'starter' | 'growth' | 'enterprise'

export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'trialing' | 'incomplete'

export type UserRole = 'admin' | 'editor' | 'viewer'

export type SOPStatus = 'draft' | 'review' | 'published' | 'archived'

export type RawInputType = 'audio' | 'video' | 'text' | 'guided' | 'document'

export type SOPStepType = 'action' | 'decision' | 'parallel_start' | 'parallel_end'

export type OutputType = 'checklist' | 'flowchart' | 'quiz'

export type JobType = 'transcription' | 'process_identification' | 'sop_generation' | 'export'

export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed'

// ============================================================
// JSON field types
// ============================================================

export interface BrandColors {
  primary: string
  secondary: string
  accent: string
}

export interface Address {
  street?: string
  city?: string
  state?: string
  zip?: string
  country?: string
}

export interface TranscriptSpeaker {
  label: string
  name?: string
}

export interface SOPStep {
  id: string
  order: number
  type: SOPStepType
  title: string
  instruction: string
  role: string
  tool: string
  timing: string
  qualityCheck: string
  screenshotPlaceholder: string
  notes: string
  branches: StepBranch[]
}

export interface SOPContent {
  purpose: string
  scope: string
  definitions: SOPDefinition[]
  roles: SOPRole[]
  raci: RACIEntry[]
  prerequisites: SOPPrerequisite[]
  steps: SOPStep[]
  exceptions: SOPException[]
  qualityAssurance: QualityAssurance
  closing: string
}

export interface ClarificationItem {
  id: string
  question: string
  context: string
  resolved: boolean
  answer?: string
}

export interface OnboardingPathItem {
  sopId: string
  order: number
  estimatedMinutes: number
  isRequired: boolean
}

export interface QuizAnswer {
  questionId: string
  selectedAnswer: string
  isCorrect: boolean
}

// ============================================================
// Core Table Types
// ============================================================

export interface Organization {
  id: string
  name: string
  industry: string | null
  team_size: number | null
  logo_url: string | null
  brand_colors: BrandColors
  address: Address | null
  phone: string | null
  email: string | null
  website: string | null
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  subscription_plan: SubscriptionPlan
  subscription_status: SubscriptionStatus
  sops_used_this_month: number
  billing_cycle_reset_at: string | null
  onboarding_completed: boolean
  onboarding_step: string
  onboarding_completed_at: string | null
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  org_id: string | null
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  is_superadmin: boolean
  onboarding_tooltips_seen: string[]
  created_at: string
}

export interface Department {
  id: string
  org_id: string
  name: string
  description: string | null
  color: string
  icon: string
  sort_order: number
  created_at: string
}

export interface SOP {
  id: string
  org_id: string
  created_by: string | null
  department_id: string | null
  title: string
  document_id: string | null
  version: number
  status: SOPStatus
  content: SOPContent
  raw_input_type: RawInputType | null
  raw_input_url: string | null
  transcript: string | null
  transcript_speakers: TranscriptSpeaker[] | null
  process_owner: string | null
  process_frequency: string | null
  estimated_duration: string | null
  review_date: string | null
  share_id: string | null
  tags: string[]
  clarifications_needed: ClarificationItem[]
  docx_url: string | null
  pdf_url: string | null
  flowchart_svg: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface SOPOutput {
  id: string
  sop_id: string
  org_id: string
  output_type: OutputType
  content: Record<string, unknown>
  file_url: string | null
  version: number
  created_at: string
  updated_at: string
}

export interface SOPRevision {
  id: string
  sop_id: string
  org_id: string
  version: number
  changed_by: string | null
  change_summary: string | null
  content_snapshot: SOPContent
  created_at: string
}

export interface ProcessingJob {
  id: string
  org_id: string
  sop_id: string | null
  job_type: JobType
  status: JobStatus
  progress: number
  progress_message: string | null
  input_data: Record<string, unknown> | null
  result_data: Record<string, unknown> | null
  error_message: string | null
  started_at: string | null
  completed_at: string | null
  created_at: string
}

export interface OnboardingPath {
  id: string
  org_id: string
  name: string
  description: string | null
  department_id: string | null
  sop_sequence: OnboardingPathItem[]
  total_estimated_minutes: number
  created_at: string
  updated_at: string
}

export interface SOPView {
  id: string
  sop_id: string
  viewer_id: string | null
  share_link: boolean
  viewed_at: string
  duration_seconds: number | null
}

export interface QuizAttempt {
  id: string
  sop_output_id: string
  org_id: string
  user_id: string
  score_percent: number
  answers: QuizAnswer[]
  completed_at: string
}

export interface AdminAuditLog {
  id: string
  admin_user_id: string
  action: string
  target_type: string | null
  target_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

// ============================================================
// Insert / Update Partials
// ============================================================

export type OrganizationInsert = Partial<Omit<Organization, 'id' | 'created_at'>>
export type OrganizationUpdate = Partial<Omit<Organization, 'id' | 'created_at'>>

export type UserProfileInsert = Partial<Omit<UserProfile, 'id' | 'created_at'>> & { id: string }
export type UserProfileUpdate = Partial<Omit<UserProfile, 'id' | 'created_at'>>

export type DepartmentInsert = Partial<Omit<Department, 'id' | 'created_at'>> & { org_id: string; name: string }
export type DepartmentUpdate = Partial<Omit<Department, 'id' | 'created_at'>>

export type SOPInsert = Partial<Omit<SOP, 'id' | 'created_at'>> & { org_id: string; title: string }
export type SOPUpdate = Partial<Omit<SOP, 'id' | 'created_at'>>

export type SOPOutputInsert = Partial<Omit<SOPOutput, 'id' | 'created_at'>> & {
  sop_id: string
  org_id: string
  output_type: OutputType
  content: Record<string, unknown>
}
export type SOPOutputUpdate = Partial<Omit<SOPOutput, 'id' | 'created_at'>>

export type SOPRevisionInsert = Partial<Omit<SOPRevision, 'id' | 'created_at'>> & {
  sop_id: string
  org_id: string
  version: number
  content_snapshot: SOPContent
}
export type SOPRevisionUpdate = Partial<Omit<SOPRevision, 'id' | 'created_at'>>

export type ProcessingJobInsert = Partial<Omit<ProcessingJob, 'id' | 'created_at'>> & {
  org_id: string
  job_type: JobType
}
export type ProcessingJobUpdate = Partial<Omit<ProcessingJob, 'id' | 'created_at'>>

export type OnboardingPathInsert = Partial<Omit<OnboardingPath, 'id' | 'created_at'>> & {
  org_id: string
  name: string
}
export type OnboardingPathUpdate = Partial<Omit<OnboardingPath, 'id' | 'created_at'>>

export type SOPViewInsert = Partial<Omit<SOPView, 'id'>> & { sop_id: string }

export type QuizAttemptInsert = Partial<Omit<QuizAttempt, 'id'>> & {
  sop_output_id: string
  org_id: string
  user_id: string
  score_percent: number
  answers: QuizAnswer[]
}

export type AdminAuditLogInsert = Partial<Omit<AdminAuditLog, 'id' | 'created_at'>> & {
  admin_user_id: string
  action: string
}
