import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { SOP, SOPInsert, SOPContent, UserProfile } from '@/types/database'

// ---- Query param schemas ----

const ListQuerySchema = z.object({
  search: z.string().optional(),
  department: z.string().uuid().optional(),
  status: z.enum(['draft', 'review', 'published', 'archived']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(['created_at', 'updated_at', 'title'])
    .default('updated_at'),
})

// ---- Create SOP schema ----

const CreateSOPSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  departmentId: z.string().uuid().optional(),
  content: z
    .object({
      purpose: z.string().default(''),
      scope: z.string().default(''),
      definitions: z.array(z.object({ term: z.string(), definition: z.string() })).default([]),
      roles: z.array(z.object({ name: z.string(), description: z.string() })).default([]),
      raci: z
        .array(
          z.object({
            activity: z.string(),
            responsible: z.string(),
            accountable: z.string(),
            consulted: z.string(),
            informed: z.string(),
          }),
        )
        .default([]),
      prerequisites: z
        .array(z.object({ type: z.string(), description: z.string() }))
        .default([]),
      steps: z
        .array(
          z.object({
            id: z.string(),
            order: z.number(),
            type: z.enum(['action', 'decision', 'parallel_start', 'parallel_end']),
            title: z.string(),
            instruction: z.string(),
            role: z.string(),
            tool: z.string(),
            timing: z.string(),
            qualityCheck: z.string(),
            screenshotPlaceholder: z.string(),
            notes: z.string(),
            branches: z
              .array(z.object({ condition: z.string(), targetStepId: z.string() }))
              .default([]),
          }),
        )
        .default([]),
      exceptions: z
        .array(
          z.object({
            scenario: z.string(),
            resolution: z.string(),
            escalation: z.string(),
          }),
        )
        .default([]),
      qualityAssurance: z
        .object({
          successCriteria: z.array(z.string()).default([]),
          reviewSchedule: z.string().default(''),
          auditChecklist: z.array(z.string()).default([]),
        })
        .default({
          successCriteria: [],
          reviewSchedule: '',
          auditChecklist: [],
        }),
      closing: z.string().default(''),
    })
    .optional(),
  rawInputType: z.enum(['audio', 'video', 'text', 'guided', 'document']).optional(),
})

// ---- Helper: authenticate + get org_id ----

async function getAuthenticatedOrg(supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { user: null, orgId: null, error: 'Unauthorized' as const, status: 401 as const }
  }

  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .select('org_id')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return { user, orgId: null, error: 'User profile not found' as const, status: 404 as const }
  }

  const { org_id } = profile as Pick<UserProfile, 'org_id'>

  if (!org_id) {
    return {
      user,
      orgId: null,
      error: 'User is not associated with an organization' as const,
      status: 400 as const,
    }
  }

  return { user, orgId: org_id, error: null, status: 200 as const }
}

// ============================================================
// GET - List SOPs
// ============================================================

export async function GET(request: NextRequest) {
  try {
    const supabase = await getSupabaseServerClient()
    const auth = await getAuthenticatedOrg(supabase)

    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { orgId, user } = auth

    // ---- Parse query params ----
    const url = new URL(request.url)
    const rawParams = Object.fromEntries(url.searchParams.entries())
    const parsed = ListQuerySchema.safeParse(rawParams)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { search, department, status, page, limit, sortBy } = parsed.data

    // ---- Build query ----
    let query = supabase
      .from('sops')
      .select('*', { count: 'exact' })
      .eq('org_id', orgId!)

    if (search) {
      query = query.ilike('title', `%${search}%`)
    }

    if (department) {
      query = query.eq('department_id', department)
    }

    if (status) {
      query = query.eq('status', status)
    }

    // ---- Sorting ----
    const descending = sortBy !== 'title'
    query = query.order(sortBy, { ascending: !descending })

    // ---- Pagination ----
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: sops, error: queryError, count } = await query

    if (queryError) {
      return NextResponse.json(
        { error: `Failed to fetch SOPs: ${queryError.message}` },
        { status: 500 },
      )
    }

    // Suppress unused variable warning - user is available for future authorization logic
    void user

    return NextResponse.json({
      data: sops as SOP[],
      pagination: {
        page,
        limit,
        total: count ?? 0,
        totalPages: count ? Math.ceil(count / limit) : 0,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ============================================================
// POST - Create a new SOP draft
// ============================================================

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabaseServerClient()
    const auth = await getAuthenticatedOrg(supabase)

    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { orgId, user } = auth

    // ---- Validate body ----
    const body: unknown = await request.json()
    const parsed = CreateSOPSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const { title, departmentId, content, rawInputType } = parsed.data

    // ---- Default content ----
    const defaultContent: SOPContent = {
      purpose: '',
      scope: '',
      definitions: [],
      roles: [],
      raci: [],
      prerequisites: [],
      steps: [],
      exceptions: [],
      qualityAssurance: {
        successCriteria: [],
        reviewSchedule: '',
        auditChecklist: [],
      },
      closing: '',
    }

    const sopInsert: SOPInsert = {
      org_id: orgId!,
      created_by: user!.id,
      title,
      status: 'draft',
      version: 1,
      content: content ?? defaultContent,
      tags: [],
      clarifications_needed: [],
      ...(departmentId ? { department_id: departmentId } : {}),
      ...(rawInputType ? { raw_input_type: rawInputType } : {}),
    }

    const { data: sop, error: insertError } = await supabase
      .from('sops')
      .insert(sopInsert)
      .select('*')
      .single()

    if (insertError) {
      return NextResponse.json(
        { error: `Failed to create SOP: ${insertError.message}` },
        { status: 500 },
      )
    }

    return NextResponse.json({ data: sop as SOP }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
