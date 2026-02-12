import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { ProcessingJob, UserProfile } from '@/types/database'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  try {
    const { jobId } = await params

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

    // ---- Fetch job ----
    const { data: job, error: jobError } = await supabase
      .from('processing_jobs')
      .select('*')
      .eq('id', jobId)
      .single()

    if (jobError || !job) {
      return NextResponse.json(
        { error: 'Processing job not found' },
        { status: 404 },
      )
    }

    const typedJob = job as ProcessingJob

    // ---- Verify ownership ----
    if (typedJob.org_id !== org_id) {
      return NextResponse.json(
        { error: 'Processing job not found' },
        { status: 404 },
      )
    }

    // ---- Verify this is a transcription job ----
    if (typedJob.job_type !== 'transcription') {
      return NextResponse.json(
        { error: 'Job is not a transcription job' },
        { status: 400 },
      )
    }

    return NextResponse.json({
      id: typedJob.id,
      status: typedJob.status,
      progress: typedJob.progress,
      progressMessage: typedJob.progress_message,
      resultData: typedJob.result_data,
      errorMessage: typedJob.error_message,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
