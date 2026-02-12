// ============================================================
// Processing-specific types for transcription and generation
// ============================================================

import type { JobStatus } from './database'

export interface TranscriptionSegment {
  text: string
  start: number
  end: number
  speaker?: string
  confidence?: number
}

export interface TranscriptionResult {
  text: string
  segments: TranscriptionSegment[]
  speakers: string[]
  duration: number
  language: string
}

export interface ProcessIdentificationResponse {
  processes: Array<{
    process_name: string
    description: string
    complexity: 'simple' | 'moderate' | 'complex'
    department: string
    trigger: string
    estimated_steps: number
  }>
  clarification_needed: string | null
}

export interface SOPGenerationResponse {
  title: string
  documentId: string
  purpose: string
  scope: string
  definitions: Array<{ term: string; definition: string }>
  roles: Array<{ name: string; description: string }>
  raci: Array<{
    activity: string
    responsible: string
    accountable: string
    consulted: string
    informed: string
  }>
  prerequisites: Array<{ type: string; description: string }>
  steps: Array<{
    id: string
    order: number
    type: 'action' | 'decision'
    title: string
    instruction: string
    role: string
    tool: string
    timing: string
    qualityCheck: string
    screenshotPlaceholder: string
    notes: string
    branches: Array<{ condition: string; targetStepId: string }>
  }>
  exceptions: Array<{
    scenario: string
    resolution: string
    escalation: string
  }>
  qualityAssurance: {
    successCriteria: string[]
    reviewSchedule: string
    auditChecklist: string[]
  }
  closing: string
}

export interface JobStatusUpdate {
  id: string
  status: JobStatus
  progress: number
  progressMessage: string | null
  resultData: Record<string, unknown> | null
  errorMessage: string | null
}
