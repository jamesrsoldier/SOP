import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { analyzeDocumentGaps } from '@/lib/claude/gap-analysis'
import { parseDOCX } from '@/lib/documents/parse-docx'
import { parsePDF } from '@/lib/documents/parse-pdf'
import { parseMarkdown } from '@/lib/documents/parse-markdown'
import type { UserProfile } from '@/types/database'

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 400 })
    const { org_id } = (profile as Pick<UserProfile, 'org_id'>)
    if (!org_id) return NextResponse.json({ error: 'No organization' }, { status: 400 })

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const MAX_PARSE_SIZE = 50 * 1024 * 1024
    if (file.size > MAX_PARSE_SIZE) {
      return NextResponse.json(
        { error: 'File is too large. Maximum size for gap analysis is 50MB.' },
        { status: 400 },
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''

    let text: string

    if (ext === 'docx') {
      text = await parseDOCX(buffer)
    } else if (ext === 'pdf') {
      text = await parsePDF(buffer)
    } else if (ext === 'md') {
      text = parseMarkdown(buffer.toString('utf-8'))
    } else if (ext === 'txt') {
      text = buffer.toString('utf-8')
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Use .docx, .pdf, .md, or .txt' },
        { status: 400 },
      )
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: 'File appears to be empty or could not be parsed' },
        { status: 400 },
      )
    }

    const result = await analyzeDocumentGaps(text)

    return NextResponse.json({ data: result })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gap analysis failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
