import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { identifyProcesses } from '@/lib/claude/identify-processes'
import { isWithinSOPLimit, type PlanKey } from '@/lib/stripe/plans'
import type { ProcessingJobInsert, UserProfile, Organization } from '@/types/database'

const IdentifyRequestSchema = z.object({
  rawInput: z.string().min(1, 'rawInput is required').max(100_000, 'Input exceeds maximum length of 100,000 characters'),
  inputType: z.enum(['audio', 'video', 'text', 'guided', 'document']),
  processName: z.string().optional(),
  departmentId: z.string().uuid().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabaseServerClient()

    // ---- Auth ----
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ---- Get org_id ----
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
    const parsed = IdentifyRequestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { rawInput, inputType, processName, departmentId } = parsed.data

    // ---- Usage metering: check SOP limit before starting ----
    const { data: orgCheck } = await supabase
      .from('organizations')
      .select('subscription_plan, sops_used_this_month')
      .eq('id', org_id)
      .single()

    if (orgCheck) {
      const typedOrgCheck = orgCheck as Pick<Organization, 'subscription_plan' | 'sops_used_this_month'>
      if (!isWithinSOPLimit(typedOrgCheck.subscription_plan as PlanKey, typedOrgCheck.sops_used_this_month)) {
        return NextResponse.json(
          { error: 'SOP limit reached', code: 'LIMIT_REACHED', plan: typedOrgCheck.subscription_plan },
          { status: 403 },
        )
      }
    }

    // ---- Create processing job ----
    const jobInsert: ProcessingJobInsert = {
      org_id,
      job_type: 'process_identification',
      status: 'queued',
      progress: 0,
      progress_message: 'Queued for process identification',
      input_data: {
        rawInput,
        inputType,
        ...(processName ? { processName } : {}),
        ...(departmentId ? { departmentId } : {}),
      },
    }

    const { data: job, error: jobError } = await supabase
      .from('processing_jobs')
      .insert(jobInsert)
      .select('id')
      .single()

    if (jobError) {
      return NextResponse.json(
        { error: `Failed to create processing job: ${jobError.message}` },
        { status: 500 },
      )
    }

    // ---- Run Claude process identification (async, non-blocking response) ----
    // Fire off the Claude call and update the job — don't await it so the response returns fast
    const jobId = job.id

    runIdentification(supabase, jobId, org_id, rawInput, processName, departmentId).catch(
      () => {
        // Error handling is done inside runIdentification
      },
    )

    return NextResponse.json(
      { jobId, status: 'queued' as const },
      { status: 201 },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * Runs the Claude identification pipeline and updates the job status.
 * This runs after the response is sent to the client.
 */
async function runIdentification(
  supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>,
  jobId: string,
  orgId: string,
  rawInput: string,
  processName: string | undefined,
  departmentId: string | undefined,
) {
  try {
    // Update job to processing
    await supabase
      .from('processing_jobs')
      .update({
        status: 'processing',
        progress: 20,
        progress_message: 'Analyzing input for processes...',
        started_at: new Date().toISOString(),
      })
      .eq('id', jobId)

    // Get organization context
    const { data: org } = await supabase
      .from('organizations')
      .select('name, industry, team_size')
      .eq('id', orgId)
      .single()

    const company = {
      name: org?.name ?? 'Unknown Company',
      industry: org?.industry ?? null,
      teamSize: org?.team_size ?? null,
    }

    // Update progress
    await supabase
      .from('processing_jobs')
      .update({
        progress: 50,
        progress_message: 'Identifying distinct processes...',
      })
      .eq('id', jobId)

    // Call Claude
    const result = await identifyProcesses(rawInput, company)

    // If a process name was provided and only one process found, use the user's name
    if (processName && result.processes.length === 1) {
      result.processes[0].process_name = processName
    }

    // If departmentId was provided and only one process, tag it
    if (departmentId && result.processes.length === 1) {
      // Store departmentId in result for downstream use
      const resultWithDept = {
        ...result,
        suggestedDepartmentId: departmentId,
      }

      await supabase
        .from('processing_jobs')
        .update({
          status: 'completed',
          progress: 100,
          progress_message: 'Process identification complete',
          result_data: resultWithDept as unknown as Record<string, unknown>,
          completed_at: new Date().toISOString(),
        })
        .eq('id', jobId)
    } else {
      await supabase
        .from('processing_jobs')
        .update({
          status: 'completed',
          progress: 100,
          progress_message: 'Process identification complete',
          result_data: result as unknown as Record<string, unknown>,
          completed_at: new Date().toISOString(),
        })
        .eq('id', jobId)
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Process identification failed'

    await supabase
      .from('processing_jobs')
      .update({
        status: 'failed',
        progress_message: 'Process identification failed',
        error_message: message,
        completed_at: new Date().toISOString(),
      })
      .eq('id', jobId)
  }
}
