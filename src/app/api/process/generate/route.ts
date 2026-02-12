import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { generateSOP } from '@/lib/claude/generate-sop'
import { isWithinSOPLimit, type PlanKey } from '@/lib/stripe/plans'
import type {
  UserProfile,
  SOPInsert,
  SOPContent,
  ClarificationItem,
  Organization,
} from '@/types/database'

// ---- Request schema ----

const GenerateRequestSchema = z.object({
  jobId: z.string().uuid(),
  processName: z.string().min(1, 'Process name is required'),
  department: z.string().min(1, 'Department is required'),
  rawInput: z.string().min(10, 'Raw input must be at least 10 characters').max(100_000),
  departmentId: z.string().uuid().optional(),
})

// ---- Helpers ----

const CLARIFICATION_REGEX = /\[CLARIFICATION NEEDED:\s*(.+?)\]/g

function extractClarifications(content: SOPContent): ClarificationItem[] {
  const clarifications: ClarificationItem[] = []

  for (const step of content.steps) {
    const fieldsToScan = [step.instruction, step.notes, step.title]

    for (const field of fieldsToScan) {
      let match: RegExpExecArray | null
      // Reset lastIndex for each field since regex is global
      CLARIFICATION_REGEX.lastIndex = 0

      while ((match = CLARIFICATION_REGEX.exec(field)) !== null) {
        clarifications.push({
          id: crypto.randomUUID(),
          question: match[1].trim(),
          context: step.title,
          resolved: false,
        })
      }
    }
  }

  return clarifications
}

// ============================================================
// POST - Generate a full SOP from a selected process
// ============================================================

export async function POST(request: NextRequest) {
  let jobId: string | undefined

  try {
    const supabase = await getSupabaseServerClient()

    // ---- Auth ----
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 },
      )
    }

    const { org_id } = profile as Pick<UserProfile, 'org_id'>

    if (!org_id) {
      return NextResponse.json(
        { error: 'User is not associated with an organization' },
        { status: 400 },
      )
    }

    // ---- Validate body ----
    const body: unknown = await request.json()
    const parsed = GenerateRequestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { processName, department, rawInput, departmentId } = parsed.data
    jobId = parsed.data.jobId

    // ---- Get organization info ----
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .select('name, industry, team_size, subscription_plan, sops_used_this_month')
      .eq('id', org_id)
      .single()

    if (orgError || !org) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 },
      )
    }

    const typedOrg = org as Pick<Organization, 'name' | 'industry' | 'team_size' | 'subscription_plan' | 'sops_used_this_month'>
    const { name: companyName, industry } = typedOrg

    // ---- Usage metering: check SOP limit ----
    if (!isWithinSOPLimit(typedOrg.subscription_plan as PlanKey, typedOrg.sops_used_this_month)) {
      return NextResponse.json(
        { error: 'SOP limit reached', code: 'LIMIT_REACHED', plan: typedOrg.subscription_plan },
        { status: 403 },
      )
    }

    // ---- Update job: processing ----
    await supabase
      .from('processing_jobs')
      .update({
        status: 'processing',
        progress: 50,
        progress_message: 'Generating SOP structure...',
        started_at: new Date().toISOString(),
      })
      .eq('id', jobId)
      .eq('org_id', org_id)

    // ---- Call Claude to generate the SOP ----
    const generatedSOP = await generateSOP({
      processName,
      companyName,
      industry: industry ?? 'General',
      department,
      rawInput,
    })

    // ---- Build SOPContent from response ----
    const sopContent: SOPContent = {
      purpose: generatedSOP.purpose,
      scope: generatedSOP.scope,
      definitions: generatedSOP.definitions,
      roles: generatedSOP.roles,
      raci: generatedSOP.raci,
      prerequisites: generatedSOP.prerequisites,
      steps: generatedSOP.steps,
      exceptions: generatedSOP.exceptions,
      qualityAssurance: generatedSOP.qualityAssurance,
      closing: generatedSOP.closing,
    }

    // ---- Extract clarifications from steps ----
    const clarifications = extractClarifications(sopContent)

    // ---- Create SOP record ----
    const sopInsert: SOPInsert = {
      org_id,
      created_by: user.id,
      title: generatedSOP.title,
      document_id: generatedSOP.documentId,
      status: 'draft',
      version: 1,
      content: sopContent,
      raw_input_type: 'text',
      tags: [],
      clarifications_needed: clarifications,
      ...(departmentId ? { department_id: departmentId } : {}),
    }

    const { data: sop, error: insertError } = await supabase
      .from('sops')
      .insert(sopInsert)
      .select('id, title')
      .single()

    if (insertError || !sop) {
      throw new Error(`Failed to create SOP: ${insertError?.message ?? 'Unknown error'}`)
    }

    // ---- Increment SOP usage counter ----
    await supabase
      .from('organizations')
      .update({ sops_used_this_month: typedOrg.sops_used_this_month + 1 })
      .eq('id', org_id)

    // ---- Update job: completed ----
    await supabase
      .from('processing_jobs')
      .update({
        status: 'completed',
        progress: 100,
        progress_message: 'SOP generated successfully',
        result_data: { sopId: sop.id },
        sop_id: sop.id,
        completed_at: new Date().toISOString(),
      })
      .eq('id', jobId)
      .eq('org_id', org_id)

    return NextResponse.json(
      { sopId: sop.id, title: sop.title },
      { status: 201 },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'

    // ---- Update job: failed ----
    if (jobId) {
      try {
        const supabase = await getSupabaseServerClient()
        await supabase
          .from('processing_jobs')
          .update({
            status: 'failed',
            error_message: message,
            completed_at: new Date().toISOString(),
          })
          .eq('id', jobId)
      } catch {
        // Swallow error from job update so original error propagates
      }
    }

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
