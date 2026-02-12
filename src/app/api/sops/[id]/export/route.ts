import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { generateDOCX } from '@/lib/export/docx'
import { generateMarkdown } from '@/lib/export/markdown'
import { generatePDFHTML } from '@/lib/export/pdf'
import { generateChecklistHTML } from '@/lib/export/checklist-pdf'
import type { SOP, UserProfile } from '@/types/database'

const ExportSchema = z.object({
  format: z.enum(['docx', 'pdf', 'markdown', 'checklist-pdf']),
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
    const parsed = ExportSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { format } = parsed.data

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
        { error: 'SOP has no steps to export' },
        { status: 400 },
      )
    }

    switch (format) {
      case 'docx': {
        const buffer = await generateDOCX(sopData)
        const filename = `${sopData.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-')}-SOP.docx`

        return new NextResponse(new Uint8Array(buffer), {
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition': `attachment; filename="${filename}"`,
          },
        })
      }

      case 'pdf': {
        const html = generatePDFHTML(sopData)
        return NextResponse.json({ data: { html, filename: `${sopData.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-')}-SOP.pdf` } })
      }

      case 'markdown': {
        const markdown = generateMarkdown(sopData)
        const filename = `${sopData.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-')}-SOP.md`

        return new NextResponse(markdown, {
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Content-Disposition': `attachment; filename="${filename}"`,
          },
        })
      }

      case 'checklist-pdf': {
        const html = generateChecklistHTML(sopData)
        return NextResponse.json({ data: { html, filename: `${sopData.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-')}-Checklist.pdf` } })
      }

      default:
        return NextResponse.json({ error: 'Unsupported format' }, { status: 400 })
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
