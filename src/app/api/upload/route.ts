import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import {
  ACCEPTED_AUDIO_FORMATS,
  ACCEPTED_VIDEO_FORMATS,
  ACCEPTED_DOCUMENT_FORMATS,
  MAX_FILE_SIZE,
} from '@/lib/utils/constants'
import type { JobType, ProcessingJobInsert, UserProfile } from '@/types/database'

const ALLOWED_MIME_TYPES = [
  ...ACCEPTED_AUDIO_FORMATS,
  ...ACCEPTED_VIDEO_FORMATS,
  ...ACCEPTED_DOCUMENT_FORMATS,
] as readonly string[]

function getJobTypeForFile(mimeType: string): JobType {
  const audioTypes: readonly string[] = ACCEPTED_AUDIO_FORMATS
  const videoTypes: readonly string[] = ACCEPTED_VIDEO_FORMATS

  if (audioTypes.includes(mimeType) || videoTypes.includes(mimeType)) {
    return 'transcription'
  }
  return 'process_identification'
}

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

    // ---- Parse multipart form data ----
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No file provided. Send a "file" field in multipart form data.' },
        { status: 400 },
      )
    }

    // ---- Validate file type ----
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error: `Unsupported file type: ${file.type}. Accepted types: audio, video, PDF, DOCX, TXT, MD, CSV.`,
        },
        { status: 400 },
      )
    }

    // ---- Validate file size ----
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File exceeds the maximum size of ${MAX_FILE_SIZE / (1024 * 1024 * 1024)} GB.` },
        { status: 400 },
      )
    }

    // ---- Upload to Supabase Storage ----
    const timestamp = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${org_id}/${timestamp}_${safeName}`

    const fileBuffer = Buffer.from(await file.arrayBuffer())

    const { error: uploadError } = await supabase.storage
      .from('sop-uploads')
      .upload(storagePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 },
      )
    }

    // ---- Build public URL ----
    const {
      data: { publicUrl },
    } = supabase.storage.from('sop-uploads').getPublicUrl(storagePath)

    // ---- Create processing job ----
    const jobType = getJobTypeForFile(file.type)

    const jobInsert: ProcessingJobInsert = {
      org_id,
      job_type: jobType,
      status: 'queued',
      progress: 0,
      progress_message: `Queued for ${jobType === 'transcription' ? 'transcription' : 'process identification'}`,
      input_data: {
        fileUrl: publicUrl,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        storagePath,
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

    return NextResponse.json(
      {
        url: publicUrl,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        jobId: job.id,
        jobType,
      },
      { status: 201 },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
