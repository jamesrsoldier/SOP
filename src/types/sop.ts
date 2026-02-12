// ============================================================
// SOP-specific types used across the application
// ============================================================

export interface SOPDefinition {
  term: string
  definition: string
}

export interface SOPRole {
  name: string
  description: string
}

export interface RACIEntry {
  activity: string
  responsible: string
  accountable: string
  consulted: string
  informed: string
}

export interface SOPPrerequisite {
  type: string
  description: string
}

export interface SOPException {
  scenario: string
  resolution: string
  escalation: string
}

export interface QualityAssurance {
  successCriteria: string[]
  reviewSchedule: string
  auditChecklist: string[]
}

export interface StepBranch {
  condition: string
  targetStepId: string
}

// ============================================================
// Process Identification (Claude Stage 1)
// ============================================================

export interface IdentifiedProcess {
  process_name: string
  description: string
  complexity: 'simple' | 'moderate' | 'complex'
  department: string
  trigger: string
  estimated_steps: number
}

export interface ProcessIdentificationResult {
  processes: IdentifiedProcess[]
  clarification_needed: string | null
}

// ============================================================
// SOP Generation Input
// ============================================================

export interface SOPGenerationInput {
  processName: string
  companyName: string
  industry: string
  department: string
  rawInput: string
}

// ============================================================
// Checklist Output
// ============================================================

export interface ChecklistItem {
  text: string
  isSubstep: boolean
  stepRef: string
}

export interface ChecklistOutput {
  items: ChecklistItem[]
}

// ============================================================
// Quiz Output
// ============================================================

export type QuizQuestionType = 'multiple_choice' | 'true_false' | 'scenario'

export interface QuizQuestion {
  id: string
  type: QuizQuestionType
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export interface QuizOutput {
  questions: QuizQuestion[]
}

// ============================================================
// Flowchart Output
// ============================================================

export interface FlowchartOutput {
  mermaidCode: string
  description: string
}

// ============================================================
// Gap Analysis Output
// ============================================================

export interface GapAnalysisResult {
  overallScore: number
  missingSections: string[]
  vagueSteps: string[]
  missingRoles: string[]
  missingTools: string[]
  missingDecisions: string[]
  missingExceptions: string[]
  missingTiming: string[]
  improvements: string[]
  strengths: string[]
}
