# SOPforge Phase 3 Handoff Document

## Executive Summary

SOPforge is an AI-powered SaaS application that transforms unstructured knowledge (voice recordings, documents, brain dumps) into professional Standard Operating Procedures (SOPs). The project is at the end of Phase 2, with foundational infrastructure and input methods complete. **Phase 3 focuses on the AI processing pipeline** — integrating Claude API for process identification and SOP generation.

**Current Build Status:**
- **Phase 1 Complete** ✅ — Foundation, UI components, auth, database schema
- **Phase 2 Complete** ✅ — Input methods (paste, guided interview, file upload, audio recording)
- **Phase 3 Ready** 🎯 — AI pipeline integration (THIS PHASE)

---

## 1. Project Architecture Overview

### Tech Stack
- **Frontend:** Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5.x (strict)
- **Styling:** Tailwind CSS 4.x (CSS custom properties via `@theme` directive, NO `tailwind.config.js`)
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Claude API (Anthropic) — **NOT YET INTEGRATED**
- **Audio:** Whisper API (OpenAI) — **NOT YET INTEGRATED**
- **Validation:** Zod 4.3.6, React Hook Form 7.71.1
- **Icons:** Lucide React 0.563.0
- **Deployment:** Vercel (planned)

### File Structure
```
C:\Users\james\Documents\Apps\SOPforge\
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # Login, signup, callback
│   │   ├── (dashboard)/              # Protected dashboard routes
│   │   │   ├── sops/                 # SOP pages
│   │   │   │   ├── new/              # Input method pages
│   │   │   │   │   ├── paste/        # Text input ✅
│   │   │   │   │   ├── guided/       # 10-question interview ✅
│   │   │   │   │   ├── upload/       # File upload ✅
│   │   │   │   │   └── record/       # Audio recording ✅
│   │   ├── api/
│   │   │   ├── sops/                 # SOP CRUD ✅
│   │   │   ├── departments/          # Department CRUD ✅
│   │   │   ├── process/
│   │   │   │   ├── identify/         # ⚠️ STUB — needs Claude call wired up
│   │   │   │   └── status/[jobId]/   # Job polling ✅
│   │   │   ├── upload/               # File upload to Supabase ✅
│   │   │   └── transcribe/           # ⚠️ STUB — needs Whisper
│   ├── components/
│   │   ├── ui/                       # 23 reusable components ✅
│   │   ├── input/                    # Input method components ✅
│   │   ├── sops/                     # SOP-specific components
│   │   │   └── ProcessingStatus.tsx  # Real-time job status ✅
│   │   └── layout/                   # Sidebar, Header, MobileNav, DashboardShell ✅
│   ├── lib/
│   │   ├── supabase/                 # Client, server, admin ✅
│   │   ├── stripe/                   # Plans config ✅
│   │   ├── utils/                    # Constants, helpers ✅
│   │   └── claude/                   # ⚠️ DOES NOT EXIST — Phase 3
│   ├── hooks/
│   │   ├── useUser.ts                # Auth hook ✅
│   │   ├── useToast.ts               # Toast notifications ✅
│   │   ├── useTheme.ts               # Dark mode ✅
│   │   ├── useDebounce.ts            # Debounce utility ✅
│   │   └── useJobStatus.ts           # Job polling hook ✅
│   ├── types/
│   │   ├── database.ts               # All DB types ✅
│   │   ├── sop.ts                    # SOP-specific types ✅
│   │   └── processing.ts             # Processing job types ✅
│   └── middleware.ts                 # Auth middleware ✅
└── supabase/
    └── migrations/                   # 12 migration files ✅
```

**Total:** ~98 TypeScript/TSX source files, 0 build errors, 0 `any` types

---

## 2. Styling Conventions (CRITICAL)

### Tailwind CSS v4
- **No `tailwind.config.js`** — all config via `@theme` directive in `src/app/globals.css`
- Dark mode via `@custom-variant dark (&:is(.dark *))`
- Brand color: Emerald (#10B981) with full palette defined in `@theme`

### CSS Custom Properties
All components use CSS variables for theme-aware styling:

```css
/* Defined in globals.css */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --bg-tertiary: #f3f4f6;
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --text-tertiary: #9ca3af;
  --border-primary: #e5e7eb;
  --border-secondary: #d1d5db;
}
.dark {
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --bg-tertiary: #334155;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-tertiary: #64748b;
  --border-primary: #334155;
  --border-secondary: #475569;
}
```

**Usage pattern:** `text-[var(--text-primary)]`, `bg-[var(--bg-secondary)]`, `border-[var(--border-primary)]`

---

## 3. Database Schema

### Key Tables

**`sops` (Main entity)**
```sql
- id (UUID PK)
- org_id (FK to organizations)
- created_by (FK to auth.users)
- department_id (FK to departments, nullable)
- title (VARCHAR 500)
- document_id (VARCHAR 50)           -- e.g., SOP-SALES-001
- version (INTEGER, default 1)
- status (VARCHAR 20)                -- draft | review | published | archived
- content (JSONB)                    -- ⭐ Full SOP content (see SOPContent type)
- raw_input_type (VARCHAR 20)        -- audio | video | text | guided | document
- raw_input_url (TEXT)
- transcript (TEXT)
- transcript_speakers (JSONB)
- process_owner (VARCHAR 255)
- process_frequency (VARCHAR 100)
- estimated_duration (VARCHAR 100)
- review_date (DATE)
- share_id (VARCHAR 50, UNIQUE)
- tags (TEXT[])
- clarifications_needed (JSONB)      -- Array of {id, question, context, resolved, answer}
- docx_url, pdf_url, flowchart_svg (TEXT)
- published_at, created_at, updated_at (TIMESTAMP)
```

**`sops.content` JSONB Schema (SOPContent type from `src/types/database.ts`):**
```typescript
interface SOPContent {
  purpose: string
  scope: string
  definitions: Array<{ term: string; definition: string }>
  roles: Array<{ name: string; description: string }>
  raci: Array<{
    activity: string; responsible: string; accountable: string;
    consulted: string; informed: string
  }>
  prerequisites: Array<{ type: string; description: string }>
  steps: Array<SOPStep>  // See below
  exceptions: Array<{ scenario: string; resolution: string; escalation: string }>
  qualityAssurance: {
    successCriteria: string[]; reviewSchedule: string; auditChecklist: string[]
  }
  closing: string
}

interface SOPStep {
  id: string; order: number
  type: 'action' | 'decision' | 'parallel_start' | 'parallel_end'
  title: string; instruction: string; role: string; tool: string
  timing: string; qualityCheck: string; screenshotPlaceholder: string; notes: string
  branches: Array<{ condition: string; targetStepId: string }>
}
```

**`processing_jobs` (Async job queue)**
```sql
- id (UUID PK)
- org_id (FK to organizations)
- sop_id (FK to sops, nullable)
- job_type (VARCHAR 50)              -- transcription | process_identification | sop_generation | export
- status (VARCHAR 20)                -- queued | processing | completed | failed
- progress (INTEGER 0-100)
- progress_message (TEXT)
- input_data (JSONB)
- result_data (JSONB)
- error_message (TEXT)
- started_at, completed_at, created_at (TIMESTAMP)
```

**Other Tables:** organizations, user_profiles, departments, sop_outputs, sop_revisions, onboarding_paths, sop_views, quiz_attempts, admin_audit_log

**Row-Level Security (RLS):** ✅ Enabled on all tables. Users see only their org's data.

---

## 4. Current API Route Patterns

### Authentication Pattern (used by ALL routes)
```typescript
const supabase = await getSupabaseServerClient();
const { data: { user } } = await supabase.auth.getUser();
if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

const { data: profile } = await supabase
  .from('user_profiles')
  .select('org_id')
  .eq('id', user.id)
  .single();

const org_id = profile?.org_id;
if (!org_id) return NextResponse.json({ error: 'No organization' }, { status: 400 });
```

### Existing API Routes

| Route | Method | Status | Notes |
|-------|--------|--------|-------|
| `/api/sops` | GET | ✅ | List with search/filter/sort/pagination |
| `/api/sops` | POST | ✅ | Create SOP draft with Zod-validated SOPContent |
| `/api/departments` | GET/POST | ✅ | Department CRUD |
| `/api/departments/[id]` | GET/PUT/DELETE | ✅ | Department detail CRUD |
| `/api/upload` | POST | ✅ | Multipart upload → Supabase Storage → creates processing_job |
| `/api/process/identify` | POST | ⚠️ STUB | Creates job but NO Claude call — needs wiring |
| `/api/process/status/[jobId]` | GET | ✅ | Returns `{id, status, progress, progressMessage, resultData, errorMessage}` |
| `/api/transcribe` | POST | ⚠️ STUB | Creates job but NO Whisper call |
| `/api/transcribe/status/[jobId]` | GET | ✅ | Same polling pattern |

### Job Status Polling Pattern
The `useJobStatus` hook polls `/api/process/status/[jobId]` every 3 seconds. API returns:
```typescript
interface APIJobStatusResponse {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  progressMessage: string | null;
  resultData: Record<string, unknown> | null;
  errorMessage: string | null;
}
```
The hook maps this to UI stages: uploading → transcribing → identifying → generating → finalizing → complete/error.

---

## 5. What's STUBBED (Needs Phase 3 Work)

### 1. Process Identification (`/api/process/identify/route.ts`)
```typescript
// CURRENT: Creates a processing_job with status='queued', returns {jobId, status: 'queued'}
// MISSING: Actual Claude API call to identify processes in rawInput
// Input validated by: IdentifyRequestSchema = z.object({
//   rawInput: z.string().min(10).max(100_000),
//   inputType: z.enum(['text', 'audio', 'guided', 'document']),
//   processName: z.string().max(200).optional(),
//   departmentId: z.string().uuid().optional(),
// })
```

### 2. SOP Generation Endpoint
```
// DOES NOT EXIST: POST /api/process/generate
// NEEDS: Full creation — receive selected process, call Claude, validate response, save SOP draft
```

### 3. Claude Integration Library
```
// ENTIRE DIRECTORY MISSING: src/lib/claude/
// NEEDS: client.ts, prompts.ts, identify-processes.ts, generate-sop.ts
```

### 4. Transcription (`/api/transcribe/route.ts`)
```
// Creates job but NO Whisper call — lower priority, can defer to Phase 4
```

---

## 6. Phase 3 Scope — AI Pipeline + Editor

From CLAUDE.md (Phase 3: Days 8-11):

1. **Process Identification** — Wire Claude to `/api/process/identify`, multi-process selection UI
2. **Full SOP Generation** — Claude → JSON → Zod validation → save as draft
3. **Save drafts to DB** — Store generated SOPContent in `sops` table
4. **SOP Structured Editor** — Sections, steps, drag-and-drop, decisions, RACI, exceptions
5. **Regenerate Section** — Call Claude to regenerate individual sections
6. **Clarification flag display + resolution** — Show `[CLARIFICATION NEEDED: ...]` flags from Claude
7. **Auto-save + status workflow** — draft → review → published → archived

---

## 7. Claude Integration Details

### Prompt Templates (from CLAUDE.md)

**Process Identification Prompt:**
```
You are an expert operations consultant with 20 years of experience.

COMPANY: ${company.name} | Industry: ${company.industry || "General"} | Team: ${company.teamSize || "Unknown"}

Analyze the following input and identify ALL distinct business processes described.
A single brain dump often contains multiple interleaved processes — separate them.

For each process provide:
1. process_name — clear, concise (e.g., "Client Onboarding")
2. description — 1-2 sentences
3. complexity — "simple" (5-10 steps), "moderate" (10-25 steps), "complex" (25+)
4. department — best fit
5. trigger — what starts this process
6. estimated_steps — rough count

Return valid JSON: {"processes": [...], "clarification_needed": "string or null"}
```

**SOP Generation System Prompt:**
```
You are a senior operations consultant who has written thousands of SOPs...
RULES:
- Imperative mood: "Click", "Open", "Send" — NOT "You should click"
- Timing estimates where inferable
- Flag ambiguities: [CLARIFICATION NEEDED: specific question]
- Screenshot placeholders: [SCREENSHOT: what to capture]
- Decision points as if/then
- Quality checks after critical steps: "✓ VERIFY: [what to check]"
- Tool + role assigned to every step

OUTPUT: Valid JSON only. No markdown, no code fences.
```

**SOP Generation User Prompt:**
```
Generate a complete SOP for process "${input.processName}".
Company: ${input.companyName} | Industry: ${input.industry} | Dept: ${input.department}

Return JSON with keys: title, documentId (SOP-DEPT-XXX), purpose, scope,
definitions, roles, raci, prerequisites, steps, exceptions, qualityAssurance, closing

STEP RULES: 5-40 steps. Every step needs id, order, title, instruction, role.
At least 2 exceptions, 3 prerequisites, 3 RACI entries.
```

### Type Definitions Already Built
- `ProcessIdentificationResult` in `src/types/sop.ts`
- `SOPGenerationInput` in `src/types/sop.ts`
- `SOPContent` and `SOPStep` in `src/types/database.ts`
- Zod schema for SOPContent already exists in `src/app/api/sops/route.ts` (lines 23-88)

### Error Handling Requirements (from CLAUDE.md)
1. Claude API failure: Retry once after 3s. Save inputs. Show "try again in a minute."
2. Invalid JSON from Claude: Strip fences, find JSON, retry with stricter prompt. Log on 3rd failure.
3. Input >50K words: Warn, truncate to 40K, suggest splitting.
4. Multi-process + select all: Generate sequentially, show per-process progress.
5. SOP limit reached: Upgrade modal. Don't block existing SOP access.

---

## 8. Files to Create for Phase 3

### Claude Library (`src/lib/claude/`)
| File | Purpose |
|------|---------|
| `client.ts` | Anthropic SDK wrapper (lazy init pattern) |
| `prompts.ts` | All prompt templates from CLAUDE.md |
| `identify-processes.ts` | Process identification function |
| `generate-sop.ts` | Full SOP generation function |

### API Routes
| File | Purpose |
|------|---------|
| `src/app/api/process/generate/route.ts` | POST — Generate full SOP from selected process |
| `src/app/api/process/regenerate-section/route.ts` | POST — Regenerate individual SOP section |
| `src/app/api/sops/[id]/route.ts` | GET/PUT/DELETE — Individual SOP CRUD |
| `src/app/api/sops/[id]/publish/route.ts` | POST — Status transitions (draft→review→published→archived) |

### Pages
| File | Purpose |
|------|---------|
| `src/app/(dashboard)/sops/new/processing/page.tsx` | Processing stage — multi-process selection + generation |
| `src/app/(dashboard)/sops/[id]/page.tsx` | SOP detail/editor page |
| `src/app/(dashboard)/sops/[id]/edit/page.tsx` | SOP editor page (if separate from detail) |

### Editor Components (`src/components/sops/editor/`)
| File | Purpose |
|------|---------|
| `SOPEditor.tsx` | Main structured editor container |
| `SectionEditor.tsx` | Edit top-level sections (purpose, scope, etc.) |
| `StepEditor.tsx` | Edit individual step |
| `StepList.tsx` | Drag-and-drop reorderable step list (@dnd-kit) |
| `DecisionPointEditor.tsx` | If/then branching UI |
| `RACIMatrixEditor.tsx` | RACI matrix table editor |
| `ExceptionEditor.tsx` | Exception scenario editor |
| `QualityCheckEditor.tsx` | QA criteria editor |
| `ClarificationBanner.tsx` | Show/resolve `[CLARIFICATION NEEDED]` flags |

### Multi-Process UI
| File | Purpose |
|------|---------|
| `src/components/sops/ProcessSelector.tsx` | Multi-process selection after identification |

### Files to MODIFY
| File | Change |
|------|--------|
| `src/app/api/process/identify/route.ts` | Wire up actual Claude call (currently stub) |
| `src/app/(dashboard)/sops/new/paste/page.tsx` | Update flow: identify → select → generate → redirect |
| `src/app/(dashboard)/sops/new/guided/page.tsx` | Same flow update |
| `src/app/(dashboard)/sops/new/upload/page.tsx` | Same flow update |
| `src/app/(dashboard)/sops/new/record/page.tsx` | Same flow update |

---

## 9. Dependencies to Install

```bash
npm install @anthropic-ai/sdk
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities  # For drag-and-drop step reordering
```

### Environment Variables Needed
```env
ANTHROPIC_API_KEY=sk-ant-...
```

Already configured:
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

---

## 10. Important Patterns to Follow

### Lazy Client Initialization
```typescript
// CORRECT — avoids build failures when env vars aren't set
export const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;
```

### Next.js 16 Route Params
```typescript
// Route params are Promises in Next.js 16 — must await
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // ...
}
```

### useSearchParams in Suspense
```typescript
// Must wrap in Suspense boundary
<Suspense fallback={<div>Loading...</div>}>
  <ComponentThatUsesSearchParams />
</Suspense>
```

### Server vs Client Components
- `onClick` handlers → must be in `'use client'` component
- `await cookies()` / Supabase server client → server component only
- Extract interactive parts to separate client component files

### Supabase SSR Client (Client Components)
```typescript
// Use dynamic import in client components
const getClient = async () => {
  const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
  return getSupabaseBrowserClient();
};
```

---

## 11. Known Issues & Technical Debt

1. **No background workers** — Claude calls are synchronous in API routes (blocks request). For long SOP generation, consider moving to Supabase Edge Functions or a job queue.
2. **No Whisper integration** — Transcription endpoint is stubbed.
3. **No document parsers** — DOCX/PDF upload creates jobs but doesn't extract text.
4. **No usage metering** — Stripe billing config exists but not enforced on generation.
5. **Middleware deprecation warning** — Next.js 16 shows warning about `middleware.ts` convention. Functionally works.
6. **`startedAt` is approximate** — `useJobStatus` uses `Date.now()` as startedAt since the API doesn't return the actual started_at timestamp.

---

## 12. Build & Development

```bash
# Development
npm run dev

# Type check + build
npx next build

# Current build: 0 errors, 0 warnings, ~29 routes registered
```

### Path Alias
`@/*` maps to `./src/*` (configured in `tsconfig.json`)

---

## 13. Success Criteria for Phase 3

Phase 3 is **COMPLETE** when:

- [ ] User can paste text → Claude identifies processes → returns list
- [ ] Multi-process selection UI works when >1 process detected
- [ ] User can select process → Claude generates complete SOP → saves as draft
- [ ] Guided interview and file upload flows also generate SOPs end-to-end
- [ ] Generated SOP has all required sections (purpose through closing)
- [ ] Steps have proper structure (id, order, type, instruction, role, tool, timing)
- [ ] RACI matrix populated (≥3 entries), exceptions (≥2), prerequisites (≥3)
- [ ] Clarification flags `[CLARIFICATION NEEDED: ...]` stored and displayed
- [ ] SOP structured editor allows editing all sections
- [ ] Drag-and-drop step reordering works
- [ ] Regenerate individual section via Claude
- [ ] Auto-save on edit
- [ ] Status workflow: draft → review → published → archived
- [ ] Error handling: API failures, invalid JSON, rate limits
- [ ] ProcessingStatus shows correct stages during generation
- [ ] `npm run build` passes with zero TypeScript/ESLint errors

---

## 14. Reference Files

| File | What It Contains |
|------|-----------------|
| `CLAUDE.md` | Full project spec (948 lines) — prompts, architecture, all phases |
| `src/types/database.ts` | All DB table types including SOPContent, SOPStep |
| `src/types/sop.ts` | SOP-specific types: ProcessIdentificationResult, SOPGenerationInput, etc. |
| `src/types/processing.ts` | TranscriptionResult, ProcessIdentificationResponse, SOPGenerationResponse |
| `src/app/api/sops/route.ts` | Zod schema for SOPContent validation (lines 23-88) — reuse for Claude response |
| `src/hooks/useJobStatus.ts` | Job polling hook — maps API statuses to UI stages |
| `src/components/sops/ProcessingStatus.tsx` | Processing UI component — already built and working |
| `src/app/api/process/identify/route.ts` | Identify endpoint — needs Claude call wired in |
| `src/lib/utils/constants.ts` | App constants, plan limits, file format lists |
