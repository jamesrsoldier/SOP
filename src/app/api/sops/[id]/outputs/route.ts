import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { generateChecklist } from '@/lib/claude/generate-checklist'
import { generateQuiz } from '@/lib/claude/generate-quiz'
import { generateFlowchart } from '@/lib/claude/generate-flowchart'
import type { SOP, SOPOutput, UserProfile, OutputType } from '@/types/database'

const GenerateOutputSchema = z.object({
  outputType: z.enum(['checklist', 'flowchart', 'quiz']),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
    }

    const { org_id } = profile as Pick<UserProfile, 'org_id'>
    if (!org_id) {
      return NextResponse.json({ error: 'No organization' }, { status: 400 })
    }

    const body: unknown = await request.json()
    const parsed = GenerateOutputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { outputType } = parsed.data

    // Fetch the SOP
    const { data: sop, error: fetchError } = await supabase
      .from('sops')
      .select('*')
      .eq('id', id)
      .eq('org_id', org_id)
      .single()

    if (fetchError || !sop) {
      return NextResponse.json({ error: 'SOP not found' }, { status: 404 })
    }

    const sopData = sop as SOP

    if (!sopData.content || !sopData.content.steps || sopData.content.steps.length === 0) {
      return NextResponse.json(
        { error: 'SOP has no steps to generate outputs from' },
        { status: 400 },
      )
    }

    // Check if output already exists — if so, delete old one to regenerate
    await supabase
      .from('sop_outputs')
      .delete()
      .eq('sop_id', id)
      .eq('org_id', org_id)
      .eq('output_type', outputType)

    // Generate the output
    let content: Record<string, unknown>

    switch (outputType) {
      case 'checklist': {
        const result = await generateChecklist(sopData.content)
        content = result as unknown as Record<string, unknown>
        break
      }
      case 'quiz': {
        const result = await generateQuiz(sopData.content)
        content = result as unknown as Record<string, unknown>
        break
      }
      case 'flowchart': {
        const result = await generateFlowchart(sopData.content)
        content = result as unknown as Record<string, unknown>
        // Also store flowchart SVG on the SOP itself
        await supabase
          .from('sops')
          .update({ flowchart_svg: result.mermaidCode })
          .eq('id', id)
          .eq('org_id', org_id)
        break
      }
    }

    // Save to sop_outputs
    const { data: output, error: insertError } = await supabase
      .from('sop_outputs')
      .insert({
        sop_id: id,
        org_id,
        output_type: outputType as OutputType,
        content,
        version: sopData.version,
      })
      .select('*')
      .single()

    if (insertError) {
      return NextResponse.json(
        { error: `Failed to save output: ${insertError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json({ data: output as SOPOutput }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// GET — Fetch existing outputs for a SOP
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await getSupabaseServerClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
    }

    const { org_id } = profile as Pick<UserProfile, 'org_id'>
    if (!org_id) {
      return NextResponse.json({ error: 'No organization' }, { status: 400 })
    }

    const url = new URL(request.url)
    const outputType = url.searchParams.get('type')

    let query = supabase
      .from('sop_outputs')
      .select('*')
      .eq('sop_id', id)
      .eq('org_id', org_id)

    if (outputType) {
      query = query.eq('output_type', outputType)
    }

    const { data: outputs, error: fetchError } = await query.order('created_at', { ascending: false })

    if (fetchError) {
      return NextResponse.json(
        { error: `Failed to fetch outputs: ${fetchError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json({ data: outputs as SOPOutput[] })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
