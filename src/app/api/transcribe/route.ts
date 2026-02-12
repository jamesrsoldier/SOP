import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { ProcessingJobInsert, UserProfile } from '@/types/database'

const TranscribeRequestSchema = z.object({
  fileUrl: z.string().url('fileUrl must be a valid URL'),
  fileName: z.string().min(1, 'fileName is required'),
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
    const parsed = TranscribeRequestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { fileUrl, fileName } = parsed.data

    // ---- Create processing job ----
    const jobInsert: ProcessingJobInsert = {
      org_id,
      job_type: 'transcription',
      status: 'queued',
      progress: 0,
      progress_message: 'Queued for transcription',
      input_data: {
        fileUrl,
        fileName,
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

    // NOTE: Actual Whisper/transcription integration will come in a later phase.
    // For MVP we simply queue the job and return.

    return NextResponse.json(
      { jobId: job.id, status: 'queued' as const },
      { status: 201 },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
