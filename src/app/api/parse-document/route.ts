import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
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

    // Guard against oversized files (50MB limit for document parsing)
    const MAX_PARSE_SIZE = 50 * 1024 * 1024
    if (file.size > MAX_PARSE_SIZE) {
      return NextResponse.json(
        { error: 'File is too large. Maximum size for document parsing is 50MB.' },
        { status: 400 },
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''

    let text: string

    if (ext === 'docx') {
      const { parseDOCX } = await import('@/lib/documents/parse-docx')
      text = await parseDOCX(buffer)
    } else if (ext === 'pdf') {
      const { parsePDF } = await import('@/lib/documents/parse-pdf')
      text = await parsePDF(buffer)
    } else if (ext === 'md') {
      const { parseMarkdown } = await import('@/lib/documents/parse-markdown')
      text = parseMarkdown(buffer.toString('utf-8'))
    } else if (ext === 'txt') {
      text = buffer.toString('utf-8')
    } else if (ext === 'doc') {
      // .doc (legacy Word) — attempt text extraction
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

    return NextResponse.json({ data: { text: text.trim(), filename: file.name } })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Document parsing failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
