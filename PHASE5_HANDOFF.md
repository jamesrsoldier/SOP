# SOPforge Phase 5 Handoff Document

## Executive Summary

SOPforge is an AI-powered SaaS application that transforms unstructured knowledge (voice recordings, documents, brain dumps) into professional Standard Operating Procedures (SOPs). The project has completed Phase 4, with all secondary outputs (checklist, flowchart, quiz), the SOP library, preview, version history, and department detail pages now functional.

**Current Build Status:**
- **Phase 1 Complete** — Foundation, UI components, auth, database schema
- **Phase 2 Complete** — Input methods (paste, guided interview, file upload, audio recording)
- **Phase 3 Complete** — AI pipeline (Claude integration), SOP generation, structured editor, status workflow
- **Phase 4 Complete** — Secondary outputs (checklist/flowchart/quiz generation), SOP library with search/filters, SOP preview, version history, department detail pages, share link API
- **Phase 5 Ready** — Export + Sharing (THIS PHASE)

**Build:** `npx next build` passes with 0 errors, 0 warnings, 43 routes registered.

---

## 1. Project Architecture Overview

### Tech Stack
- **Frontend:** Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5.x (strict)
- **Styling:** Tailwind CSS 4.x (CSS custom properties via `@theme` directive in `globals.css`, NO `tailwind.config.js`)
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Claude API via `@anthropic-ai/sdk` ^0.74.0 — model: `claude-sonnet-4-5-20250929`
- **Drag-and-drop:** `@dnd-kit/core` ^6.3.1, `@dnd-kit/sortable` ^10.0.0
- **Flowcharts:** `mermaid` ^11.12.2 (dynamic import required — uses browser APIs)
- **Validation:** Zod 4.3.6, React Hook Form 7.71.1
- **Icons:** Lucide React 0.563.0

### Full Dependency Versions (package.json)
```json
{
  "@anthropic-ai/sdk": "^0.74.0",
  "@dnd-kit/core": "^6.3.1",
  "@dnd-kit/sortable": "^10.0.0",
  "@dnd-kit/utilities": "^3.2.2",
  "@hookform/resolvers": "^5.2.2",
  "@supabase/ssr": "^0.8.0",
  "@supabase/supabase-js": "^2.95.3",
  "clsx": "^2.1.1",
  "date-fns": "^4.1.0",
  "lucide-react": "^0.563.0",
  "mermaid": "^11.12.2",
  "next": "16.1.6",
  "react": "19.2.3",
  "react-dom": "19.2.3",
  "react-hook-form": "^7.71.1",
  "react-zoom-pan-pinch": "^3.7.0",
  "zod": "^4.3.6"
}
```

---

## 2. Styling Conventions (CRITICAL)

### Tailwind CSS v4
- **No `tailwind.config.js`** — all config via `@theme` directive in `src/app/globals.css`
- Dark mode via `@custom-variant dark (&:is(.dark *))`
- Brand color: Emerald (#10B981) with full palette defined in `@theme`

### CSS Custom Properties
All components use CSS variables for theme-aware styling:

```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --bg-tertiary: #f3f4f6;
  --text-primary: #111827;
  --text-secondary: #4b5563;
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

## 3. Complete File Structure (Post-Phase 4)

```
C:\Users\james\Documents\Apps\SOPforge\
├── src/
│   ├── app/
│   │   ├── layout.tsx                              # Root layout
│   │   ├── page.tsx                                # Landing page (static)
│   │   ├── globals.css                             # Tailwind theme + CSS vars
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx                      # Login ✅
│   │   │   ├── signup/page.tsx                     # Signup ✅
│   │   │   └── callback/route.ts                   # Auth callback ✅
│   │   ├── onboarding/page.tsx                     # Onboarding wizard ✅
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                          # Dashboard shell ✅
│   │   │   ├── dashboard/page.tsx                  # Home dashboard ✅
│   │   │   ├── sops/
│   │   │   │   ├── page.tsx                        # SOP Library ✅ (search, filters, pagination, SOPCard grid)
│   │   │   │   ├── new/page.tsx                    # Input method selector ✅
│   │   │   │   ├── new/guided/page.tsx             # Guided interview → identify flow ✅
│   │   │   │   ├── new/paste/page.tsx              # Paste text → identify flow ✅
│   │   │   │   ├── new/upload/page.tsx             # File upload → identify flow ✅
│   │   │   │   ├── new/record/page.tsx             # Audio recorder ✅
│   │   │   │   ├── processing/[jobId]/page.tsx     # Processing status + process selector ✅
│   │   │   │   ├── [id]/page.tsx                   # SOP detail (read-only) ✅ — action buttons wired to real pages
│   │   │   │   ├── [id]/edit/page.tsx              # SOP editor with auto-save ✅
│   │   │   │   ├── [id]/preview/page.tsx           # Print-ready SOP preview ✅ (Phase 4)
│   │   │   │   ├── [id]/flowchart/page.tsx         # Interactive Mermaid flowchart ✅ (Phase 4)
│   │   │   │   ├── [id]/checklist/page.tsx         # Quick-reference checklist ✅ (Phase 4)
│   │   │   │   ├── [id]/quiz/page.tsx              # Training quiz (take + review) ✅ (Phase 4)
│   │   │   │   └── [id]/history/page.tsx           # Version history + diff ✅ (Phase 4)
│   │   │   │   # PHASE 5 PAGES NEEDED:
│   │   │   │   # └── [id]/export/page.tsx          # Export options (DOCX/PDF/MD/Checklist PDF)
│   │   │   ├── departments/
│   │   │   │   ├── page.tsx                        # Department list ✅
│   │   │   │   └── [id]/page.tsx                   # Department detail ✅ — now shows SOPs
│   │   │   ├── onboarding-paths/page.tsx           # ⚠️ PLACEHOLDER — Phase 5 builds this
│   │   │   ├── analytics/page.tsx                  # ⚠️ PLACEHOLDER (Phase 6)
│   │   │   └── settings/
│   │   │       ├── page.tsx                        # Settings ✅
│   │   │       ├── billing/page.tsx                # Billing ✅
│   │   │       ├── team/page.tsx                   # Team ✅
│   │   │       └── templates/page.tsx              # Templates ✅
│   │   └── api/
│   │       ├── sops/
│   │       │   ├── route.ts                        # GET (list) + POST (create) ✅
│   │       │   ├── [id]/route.ts                   # GET/PUT/DELETE ✅
│   │       │   ├── [id]/publish/route.ts           # POST status transitions ✅
│   │       │   ├── [id]/outputs/route.ts           # POST (generate) + GET (fetch) outputs ✅ (Phase 4)
│   │       │   ├── [id]/revisions/route.ts         # GET version history ✅ (Phase 4)
│   │       │   └── [id]/share/route.ts             # POST/DELETE share link ✅ (Phase 4)
│   │       │   # PHASE 5 API ROUTES NEEDED:
│   │       │   # └── [id]/export/route.ts          # Generate DOCX/PDF/MD exports
│   │       ├── process/
│   │       │   ├── identify/route.ts               # Start identification job ✅
│   │       │   ├── generate/route.ts               # Generate SOP from process ✅
│   │       │   ├── regenerate-section/route.ts     # Regenerate single section ✅
│   │       │   └── status/[jobId]/route.ts         # Poll job status ✅
│   │       ├── transcribe/
│   │       │   ├── route.ts                        # ⚠️ STUB (no Whisper call)
│   │       │   └── status/[jobId]/route.ts         # Polling ✅
│   │       ├── upload/route.ts                     # File upload to Supabase ✅
│   │       ├── departments/
│   │       │   ├── route.ts                        # GET/POST ✅
│   │       │   └── [id]/route.ts                   # GET/PUT/DELETE ✅
│   │       └── webhooks/                           # (Stripe webhooks — Phase 6)
│   ├── components/
│   │   ├── ui/                                     # 23 reusable UI components ✅
│   │   │   ├── Avatar.tsx, Badge.tsx, Button.tsx, Card.tsx
│   │   │   ├── ConfirmDialog.tsx, DataTable.tsx, Dropdown.tsx
│   │   │   ├── EmptyState.tsx, FileUpload.tsx, Input.tsx
│   │   │   ├── Modal.tsx, ProgressBar.tsx, SearchInput.tsx
│   │   │   ├── Select.tsx, Skeleton.tsx, StatCard.tsx
│   │   │   ├── Stepper.tsx, Tabs.tsx, Textarea.tsx
│   │   │   ├── ThemeToggle.tsx, Toast.tsx, ToastContainer.tsx
│   │   │   └── Tooltip.tsx
│   │   ├── input/                                  # Input method components ✅
│   │   │   ├── TextPasteInput.tsx
│   │   │   ├── GuidedInterviewForm.tsx
│   │   │   ├── FileUploader.tsx
│   │   │   └── AudioRecorder.tsx
│   │   ├── sops/
│   │   │   ├── ProcessingStatus.tsx                # Real-time job status ✅
│   │   │   ├── ProcessSelector.tsx                 # Multi-process selection ✅
│   │   │   ├── SOPStatusBadge.tsx                  # Status → Badge variant mapping ✅ (Phase 4)
│   │   │   ├── SOPCard.tsx                         # Library card (title, status, dept, version, date) ✅ (Phase 4)
│   │   │   ├── SOPPreview.tsx                      # Print-ready document preview (all 10 sections) ✅ (Phase 4)
│   │   │   ├── FlowchartView.tsx                   # Mermaid render + zoom controls + SVG download ✅ (Phase 4)
│   │   │   ├── ChecklistView.tsx                   # Interactive checkbox list with print ✅ (Phase 4)
│   │   │   ├── QuizView.tsx                        # Take mode (1-at-a-time) + review mode + scoring ✅ (Phase 4)
│   │   │   ├── VersionHistory.tsx                  # Timeline + expandable diff ✅ (Phase 4)
│   │   │   └── editor/                             # SOP editor components ✅
│   │   │       ├── SOPEditor.tsx                   # Main editor container
│   │   │       ├── SectionEditor.tsx               # Text section editor
│   │   │       ├── StepEditor.tsx                  # Single step editor
│   │   │       ├── StepList.tsx                    # Drag-and-drop step list
│   │   │       ├── DefinitionEditor.tsx            # Definitions array editor
│   │   │       ├── RoleEditor.tsx                  # Roles array editor
│   │   │       ├── RACIMatrixEditor.tsx            # RACI table editor
│   │   │       ├── PrerequisiteEditor.tsx          # Prerequisites array editor
│   │   │       ├── ExceptionEditor.tsx             # Exceptions card editor
│   │   │       ├── QualityAssuranceEditor.tsx      # QA criteria editor
│   │   │       └── ClarificationBanner.tsx         # [CLARIFICATION NEEDED] flags UI
│   │   ├── departments/
│   │   │   └── DepartmentDetailClient.tsx          # Dept detail with SOPCard grid ✅ (Phase 4 modified)
│   │   ├── layout/                                 # Sidebar, Header, MobileNav, DashboardShell ✅
│   │   ├── onboarding/                             # OnboardingWizard + steps ✅
│   │   └── providers/
│   │       ├── ThemeScript.tsx                     # Theme init ✅
│   │       └── ToastProvider.tsx                   # Toast context ✅
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                           # Browser client (singleton) ✅
│   │   │   ├── server.ts                           # Server client (cookies) ✅
│   │   │   └── admin.ts                            # Service role client ✅
│   │   ├── claude/
│   │   │   ├── client.ts                           # Anthropic SDK (lazy init) ✅
│   │   │   ├── prompts.ts                          # All prompt templates ✅
│   │   │   ├── identify-processes.ts               # Process identification + extractJSON ✅
│   │   │   ├── generate-sop.ts                     # SOP generation + section regeneration ✅
│   │   │   ├── generate-checklist.ts               # Checklist generation from SOP steps ✅ (Phase 4)
│   │   │   ├── generate-quiz.ts                    # Quiz question generation ✅ (Phase 4)
│   │   │   └── generate-flowchart.ts               # Mermaid flowchart generation ✅ (Phase 4)
│   │   ├── stripe/
│   │   │   └── plans.ts                            # Plan configs ✅
│   │   └── utils/
│   │       ├── cn.ts                               # clsx wrapper ✅
│   │       ├── constants.ts                        # App constants, plan limits ✅
│   │       ├── document-id.ts                      # Document ID generation ✅
│   │       ├── format-duration.ts                  # Duration formatting ✅
│   │       └── share-id.ts                         # Share ID generation ✅
│   ├── hooks/
│   │   ├── useUser.ts                              # Auth hook ✅
│   │   ├── useToast.ts                             # Toast notifications ✅
│   │   ├── useTheme.ts                             # Dark mode ✅
│   │   ├── useDebounce.ts                          # Debounce utility (debounces CALLBACKS, not values) ✅
│   │   └── useJobStatus.ts                         # Job polling hook ✅
│   ├── types/
│   │   ├── database.ts                             # All DB types (326 lines) ✅
│   │   ├── sop.ts                                  # SOP-specific types (133 lines) ✅
│   │   └── processing.ts                           # Processing job types (85 lines) ✅
│   └── middleware.ts                               # Auth middleware ✅
└── supabase/
    └── migrations/                                 # 12 migration files ✅
```

---

## 4. What Phase 4 Built (Complete)

### Claude AI Generation Library (3 new files)

**`src/lib/claude/generate-checklist.ts`**
- Generates `ChecklistOutput` from `SOPContent`
- Builds prompt with all sorted steps
- Validates 1-35 items, each with `text`, `isSubstep`, `stepRef`
- Retries once on JSON parse failure with stricter prompt
- Null guards: `(step.branches ?? [])`, `[...content.steps].sort()` (non-mutating)

**`src/lib/claude/generate-quiz.ts`**
- Generates `QuizOutput` from `SOPContent`
- Includes steps, exceptions, roles, QA criteria in prompt
- Validates 5-20 questions, each with `id`, `type`, `question`, `options`, `correctAnswer`, `explanation`
- Null guards: `(step.branches ?? [])`, `(content.exceptions ?? [])`, `(content.roles ?? [])`, `(content.qualityAssurance?.successCriteria ?? [])`

**`src/lib/claude/generate-flowchart.ts`**
- Generates `FlowchartOutput` (mermaidCode + description)
- Validates mermaidCode contains 'graph' or 'flowchart'
- For SOPs with 30+ steps: prompt tells Claude to simplify to phases + key decisions
- Null guards: `(step.branches ?? [])`, `step.role ?? 'N/A'`

### API Routes (3 new files)

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/sops/[id]/outputs` | POST | Generate secondary output (checklist/flowchart/quiz) via Claude, save to `sop_outputs` |
| `/api/sops/[id]/outputs` | GET | Fetch existing outputs, optional `?type=` filter |
| `/api/sops/[id]/revisions` | GET | Fetch version history (ordered by version desc) |
| `/api/sops/[id]/share` | POST | Create/retrieve share link (12-char alphanumeric ID, published SOPs only) |
| `/api/sops/[id]/share` | DELETE | Remove share link (sets `share_id` to null) |

**Outputs POST flow:**
1. Auth + org verification
2. Validate `outputType` via Zod (`checklist | flowchart | quiz`)
3. Fetch SOP, verify it has steps
4. Delete existing output of same type (regeneration)
5. Call appropriate Claude generator
6. For flowcharts: also saves `mermaidCode` to `sops.flowchart_svg`
7. Insert new `sop_outputs` record
8. Return created output

### Components (7 new files)

**`SOPStatusBadge.tsx`** — Maps `SOPStatus` to `Badge` variant:
- draft → default, review → warning, published → success, archived → info

**`SOPCard.tsx`** — Library card component:
- Link wrapping `Card`, shows title, SOPStatusBadge, document_id, department color dot, version badge, formatted date

**`ChecklistView.tsx`** — Interactive checklist:
- `Set<number>` tracks checked state, print button, completion counter, substep indentation

**`FlowchartView.tsx`** — Mermaid flowchart renderer:
- Dynamic import of mermaid in `useEffect` (browser-only APIs)
- SVG rendering with zoom controls (ZoomIn/ZoomOut/Reset via scale state)
- SVG download button, Skeleton loading state, error display

**`QuizView.tsx`** — Training quiz with two modes:
- **Take mode:** One question at a time, ProgressBar, submit calculates score
- **Review mode:** All questions with correct/incorrect indicators
- Score color coding: >=80% green, >=60% amber, <60% red
- `onComplete` callback returns score + answers array

**`SOPPreview.tsx`** — Print-ready document:
- All 10 SOP sections rendered with print-optimized styles
- White background forced for print via `print:bg-white`
- Null guards on ALL content arrays: `(content.steps ?? [])`, `(content.definitions ?? [])`, etc.

**`VersionHistory.tsx`** — Version timeline:
- Lists `SOPRevision` records in timeline format
- Expandable diff comparing `content_snapshot` vs `currentContent` using `JSON.stringify` comparison
- EmptyState when no revisions exist

### Pages (5 new files)

| Page | Route | Features |
|------|-------|----------|
| Checklist | `/sops/[id]/checklist` | Fetch/generate checklist, loading spinner, ChecklistView |
| Flowchart | `/sops/[id]/flowchart` | Fetch/generate flowchart, FlowchartView |
| Quiz | `/sops/[id]/quiz` | Fetch/generate quiz, QuizView, saves attempts to `quiz_attempts` via browser Supabase client |
| Preview | `/sops/[id]/preview` | Fetch SOP, render SOPPreview, print-friendly layout |
| History | `/sops/[id]/history` | Fetch SOP + revisions in parallel, VersionHistory |

### Files Modified (4 files)

| File | Changes |
|------|---------|
| `sops/page.tsx` | Complete rewrite from placeholder → functional library with `useDebouncedValue` hook (300ms), search, status/department/sort filters, SOPCard grid, pagination |
| `sops/[id]/page.tsx` | Action buttons now link to real pages: Preview, Flowchart, Checklist, Quiz, History. Export and Share remain "coming in Phase 5" toasts |
| `departments/[id]/page.tsx` | Fetches full SOP data, passes `sops` prop to DepartmentDetailClient |
| `DepartmentDetailClient.tsx` | Renders SOPCard grid for department's SOPs |

---

## 5. Database Schema (Key Tables)

**`sops`** — Core entity:
```sql
id, org_id, created_by, department_id, title, document_id, version, status,
content (JSONB - SOPContent), raw_input_type, raw_input_url, transcript,
process_owner, process_frequency, estimated_duration, review_date,
share_id (UNIQUE), tags (TEXT[]), clarifications_needed (JSONB),
docx_url, pdf_url, flowchart_svg, published_at, created_at, updated_at
```

**`sop_outputs`** — Secondary outputs (checklist, flowchart, quiz):
```sql
id, sop_id, org_id, output_type ('checklist'|'flowchart'|'quiz'),
content (JSONB), file_url, version, created_at, updated_at
```

**`sop_revisions`** — Version history:
```sql
id, sop_id, org_id, version, changed_by, change_summary,
content_snapshot (JSONB), created_at
```

**`processing_jobs`** — Async job queue:
```sql
id, org_id, sop_id, job_type, status, progress (0-100),
progress_message, input_data (JSONB), result_data (JSONB),
error_message, started_at, completed_at, created_at
```

**`sop_views`** — Analytics:
```sql
id, sop_id, viewer_id, share_link (BOOLEAN), viewed_at, duration_seconds
```

**`quiz_attempts`** — Quiz tracking:
```sql
id, sop_output_id, org_id, user_id, score_percent, answers (JSONB), completed_at
```

All tables have RLS enabled. Users see only their org's data.

---

## 6. Type Definitions

### SOPContent (from `src/types/database.ts`)
```typescript
interface SOPContent {
  purpose: string
  scope: string
  definitions: Array<{ term: string; definition: string }>
  roles: Array<{ name: string; description: string }>
  raci: Array<{ activity: string; responsible: string; accountable: string; consulted: string; informed: string }>
  prerequisites: Array<{ type: string; description: string }>
  steps: SOPStep[]
  exceptions: Array<{ scenario: string; resolution: string; escalation: string }>
  qualityAssurance: { successCriteria: string[]; reviewSchedule: string; auditChecklist: string[] }
  closing: string
}

interface SOPStep {
  id: string; order: number;
  type: 'action' | 'decision' | 'parallel_start' | 'parallel_end';
  title: string; instruction: string; role: string; tool: string;
  timing: string; qualityCheck: string; screenshotPlaceholder: string; notes: string;
  branches: Array<{ condition: string; targetStepId: string }>;
}
```

**IMPORTANT:** All SOPContent array fields can be undefined/null on partial SOPs. Always use `?? []` fallbacks.

### Secondary Output Types (from `src/types/sop.ts`)
```typescript
interface ChecklistItem { text: string; isSubstep: boolean; stepRef: string }
interface ChecklistOutput { items: ChecklistItem[] }

interface QuizQuestion {
  id: string; type: 'multiple_choice' | 'true_false' | 'scenario';
  question: string; options: string[]; correctAnswer: string; explanation: string;
}
interface QuizOutput { questions: QuizQuestion[] }

interface FlowchartOutput { mermaidCode: string; description: string }
```

### Key DB Types
```typescript
type OutputType = 'checklist' | 'flowchart' | 'quiz'
type SOPStatus = 'draft' | 'review' | 'published' | 'archived'

interface SOPOutput {
  id: string; sop_id: string; org_id: string;
  output_type: OutputType; content: Record<string, unknown>;
  file_url: string | null; version: number;
  created_at: string; updated_at: string;
}

interface SOPRevision {
  id: string; sop_id: string; org_id: string;
  version: number; changed_by: string; change_summary: string | null;
  content_snapshot: SOPContent; created_at: string;
}
```

---

## 7. API Routes (Complete)

| Route | Method | Status | Notes |
|-------|--------|--------|-------|
| `/api/sops` | GET | ✅ | List with search/filter/sort/pagination |
| `/api/sops` | POST | ✅ | Create SOP draft |
| `/api/sops/[id]` | GET | ✅ | Fetch single SOP (org_id verified) |
| `/api/sops/[id]` | PUT | ✅ | Update SOP (content, title, tags, metadata) |
| `/api/sops/[id]` | DELETE | ✅ | Delete SOP |
| `/api/sops/[id]/publish` | POST | ✅ | Status transitions with revision snapshots |
| `/api/sops/[id]/outputs` | POST | ✅ | Generate checklist/flowchart/quiz via Claude |
| `/api/sops/[id]/outputs` | GET | ✅ | Fetch outputs (optional `?type=` filter) |
| `/api/sops/[id]/revisions` | GET | ✅ | Version history |
| `/api/sops/[id]/share` | POST | ✅ | Create/retrieve share link |
| `/api/sops/[id]/share` | DELETE | ✅ | Remove share link |
| `/api/process/identify` | POST | ✅ | Async Claude identification (non-blocking) |
| `/api/process/generate` | POST | ✅ | Claude SOP generation, creates draft |
| `/api/process/regenerate-section` | POST | ✅ | Regenerate single section |
| `/api/process/status/[jobId]` | GET | ✅ | Job polling endpoint |
| `/api/departments` | GET/POST | ✅ | Department CRUD |
| `/api/departments/[id]` | GET/PUT/DELETE | ✅ | Department detail CRUD |
| `/api/upload` | POST | ✅ | File upload to Supabase Storage |
| `/api/transcribe` | POST | ⚠️ STUB | Creates job, no Whisper call |

### Status Transition Rules (`/api/sops/[id]/publish`)
```
draft → [review]
review → [published, draft]
published → [archived]
archived → [draft]
```
On publish: creates `sop_revisions` record, increments version, sets `published_at`.

---

## 8. Important Patterns to Follow

### Lazy Client Initialization
```typescript
const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null
```

### Next.js 16 Route Params
```typescript
// Route params are Promises — must await
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
}
```

### Auth Pattern (all API routes)
```typescript
const supabase = await getSupabaseServerClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
const { data: profile } = await supabase.from('user_profiles').select('org_id').eq('id', user.id).single()
const { org_id } = (profile as Pick<UserProfile, 'org_id'>)
if (!org_id) return NextResponse.json({ error: 'No organization' }, { status: 400 })
```

### Supabase SSR Client (Client Components)
```typescript
const getClient = async () => {
  const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
  return getSupabaseBrowserClient();
};
```

### useDebounce Hook Caveat
The existing `useDebounce.ts` debounces a **callback function**, NOT a value. For debounced values, create an inline `useDebouncedValue` hook:
```typescript
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
```

### Null Safety for SOPContent
SOPs can have partial content (especially during guided input). Always guard:
```typescript
// ✅ Safe
const steps = [...(content.steps ?? [])].sort((a, b) => a.order - b.order)
const branches = step.branches ?? []
const criteria = content.qualityAssurance?.successCriteria ?? []

// ❌ Unsafe — will crash
content.steps.sort(...)  // mutates + may be undefined
step.branches.length     // may be undefined
```

### Claude Generation Pattern (all generators follow this)
1. Build prompt from SOPContent
2. Call Claude with model `claude-sonnet-4-5-20250929`
3. Extract JSON from response using `extractJSON()` helper
4. Parse with `JSON.parse()`, validate structure
5. On failure: retry once with stricter "return only JSON" follow-up message
6. On second failure: throw with both error messages

### Non-Mutating Array Sort
Always use `[...array].sort()` instead of `array.sort()` to avoid mutating state/props.

---

## 9. Phase 5 Scope — Export + Sharing

From CLAUDE.md (Phase 5: Days 16-18):

1. **DOCX export** (docx-js, branding, cover page, ToC)
2. **PDF export** (Puppeteer, branding, page breaks)
3. **Markdown export**
4. **Checklist-only PDF**
5. **Export caching + invalidation**
6. **Share links** (public read-only page)
7. **Onboarding Path builder**

### Detailed Feature Specs (from CLAUDE.md)

**Export System:**
- DOCX (docx-js): professional formatting, cover page, ToC, branding
- PDF (Puppeteer): same content, hyperlinked ToC, print-optimized
- Markdown: clean, Notion/GitHub compatible
- Checklist-only PDF: single page, checkbox format
- Exports cached in Supabase Storage, invalidated on content change

**Share Links:**
- API already exists at `/api/sops/[id]/share` (POST creates, DELETE removes)
- Share ID stored on `sops.share_id` (12-char alphanumeric, UNIQUE)
- Only published SOPs can be shared
- Need: `/share/[shareId]` public page (no auth required, read-only view)
- `sop_views` table exists for tracking share link views

**Onboarding Paths:**
- Drag-and-drop SOP sequence builder
- Assign to department
- Set estimated minutes + required flag per SOP
- View as progress tracker for new hires

### Relevant DB Columns Already in Schema
```sql
-- On sops table:
docx_url TEXT        -- Supabase Storage URL for cached DOCX
pdf_url TEXT         -- Supabase Storage URL for cached PDF
share_id TEXT UNIQUE -- 12-char share identifier (Phase 4 already writes this)

-- sop_outputs table:
file_url TEXT        -- Can store export file URLs

-- sop_views table:
share_link BOOLEAN   -- Whether view was from share link
```

---

## 10. Files to Create for Phase 5

### Dependencies to Install
```bash
# DOCX generation
npm install docx

# PDF generation — consider alternatives to Puppeteer for serverless:
# Option A: Puppeteer (heavy, needs Chrome binary)
npm install puppeteer

# Option B: @react-pdf/renderer (lighter, React-based)
npm install @react-pdf/renderer

# Option C: Use existing SOPPreview component + browser print-to-PDF
# (no dependency needed, but requires client-side approach)
```

### API Routes
| File | Purpose |
|------|---------|
| `src/app/api/sops/[id]/export/route.ts` | POST — Generate DOCX/PDF/MD/Checklist-PDF export, cache to Supabase Storage |

### Pages
| File | Purpose |
|------|---------|
| `src/app/(dashboard)/sops/[id]/export/page.tsx` | Export options UI (format selector, branding options, download) |
| `src/app/share/[shareId]/page.tsx` | **Public** share page (no auth, read-only SOP view using SOPPreview) |
| `src/app/(dashboard)/onboarding-paths/page.tsx` | Replace placeholder with Onboarding Path builder |
| `src/app/(dashboard)/onboarding-paths/[id]/page.tsx` | Onboarding path detail / progress tracker |

### Components
| File | Purpose |
|------|---------|
| `src/components/sops/ExportPanel.tsx` | Export format selector + options + download buttons |
| `src/components/sops/ShareDialog.tsx` | Share link creation/copy dialog |
| `src/components/onboarding-paths/PathBuilder.tsx` | Drag-and-drop SOP sequence builder |
| `src/components/onboarding-paths/PathProgress.tsx` | New hire progress tracker view |

### Export Library
| File | Purpose |
|------|---------|
| `src/lib/export/docx.ts` | DOCX generation using `docx` library |
| `src/lib/export/pdf.ts` | PDF generation |
| `src/lib/export/markdown.ts` | Markdown export |
| `src/lib/export/checklist-pdf.ts` | Checklist-only PDF (single page, checkbox format) |

### Files to MODIFY
| File | Change |
|------|--------|
| `src/app/(dashboard)/sops/[id]/page.tsx` | Wire up Export button to `/sops/[id]/export` page, wire Share button to ShareDialog |
| `src/app/(dashboard)/onboarding-paths/page.tsx` | Replace placeholder with real path list |
| `src/middleware.ts` | Ensure `/share/[shareId]` route is excluded from auth middleware |

---

## 11. SOP Detail Page — Current Button State

The SOP detail page (`sops/[id]/page.tsx`) currently has these action buttons:

| Button | Current State | Phase 5 Action |
|--------|--------------|----------------|
| Preview | ✅ Links to `/sops/[id]/preview` | No change needed |
| Flowchart | ✅ Links to `/sops/[id]/flowchart` | No change needed |
| Checklist | ✅ Links to `/sops/[id]/checklist` | No change needed |
| Quiz | ✅ Links to `/sops/[id]/quiz` | No change needed |
| History | ✅ Links to `/sops/[id]/history` | No change needed |
| Export | ⚠️ Shows "Coming in Phase 5" toast | Wire to `/sops/[id]/export` page |
| Share | ⚠️ Shows "Coming in Phase 5" toast | Wire to ShareDialog component |

---

## 12. Known Issues & Technical Debt

1. **Audio transcription not wired** — Record page blocks with "coming soon", transcribe API is stubbed
2. **Document parsing is basic** — Upload reads files as raw text (no PDF/DOCX parsing)
3. **No background workers** — Claude calls run synchronously in API routes (can timeout for very long inputs)
4. **No usage metering** — Stripe billing config exists but SOP/audio limits not enforced
5. **Middleware deprecation warning** — Next.js 16 suggests using "proxy" instead of "middleware"
6. **No share link public page** — API creates `share_id` but `/share/[shareId]` page doesn't exist yet
7. **Export buttons show "coming soon"** — Need to wire to real export functionality
8. **Onboarding paths page is placeholder** — Empty state only
9. **`sop_outputs.file_url`** — Column exists but nothing writes export file URLs to it yet
10. **`sops.docx_url` and `sops.pdf_url`** — Columns exist but unused (Phase 5 should populate these)
11. **`_move_files.sh`** in `src/components/ui/` — Temp file left from Phase 1, should be cleaned up

---

## 13. Success Criteria for Phase 5

Phase 5 is **COMPLETE** when:

- [ ] DOCX export generates professional document with cover page, ToC, branding
- [ ] PDF export generates print-optimized document with hyperlinked ToC
- [ ] Markdown export generates clean, Notion/GitHub compatible markdown
- [ ] Checklist-only PDF generates single-page checkbox format
- [ ] Exports are cached in Supabase Storage (`docx_url`, `pdf_url` on `sops` table)
- [ ] Export cache is invalidated when SOP content changes
- [ ] Export button on SOP detail page links to export options page
- [ ] Share button on SOP detail page creates/copies share link
- [ ] `/share/[shareId]` public page renders published SOP (no auth required)
- [ ] Share link views tracked in `sop_views` table with `share_link=true`
- [ ] Onboarding Path builder: drag-and-drop SOP sequence creation
- [ ] Onboarding Path: assign to department, set estimated minutes per SOP
- [ ] Onboarding Path: progress tracker view for new hires
- [ ] `npm run build` passes with zero TypeScript/ESLint errors

---

## 14. Reference Files

| File | What It Contains |
|------|-----------------|
| `CLAUDE.md` | Full project spec (948 lines) — prompts, architecture, all phases |
| `PHASE4_HANDOFF.md` | Phase 4 scope and patterns |
| `src/types/database.ts` | All DB table types including SOPContent, SOPStep, SOPOutput |
| `src/types/sop.ts` | SOP-specific types: ChecklistOutput, QuizOutput, FlowchartOutput |
| `src/types/processing.ts` | Processing job types |
| `src/app/api/sops/route.ts` | Zod schema for SOPContent validation |
| `src/app/api/sops/[id]/outputs/route.ts` | Output generation pattern (reference for export route) |
| `src/app/api/sops/[id]/share/route.ts` | Share link API (already built) |
| `src/lib/claude/prompts.ts` | All prompt templates |
| `src/lib/claude/identify-processes.ts` | extractJSON helper |
| `src/lib/utils/constants.ts` | App constants, plan limits |
| `src/components/sops/SOPPreview.tsx` | Print-ready SOP rendering (reuse for share page + PDF base) |
| `src/components/sops/ChecklistView.tsx` | Checklist rendering (reference for checklist PDF) |
| `src/app/(dashboard)/sops/[id]/page.tsx` | SOP detail page (has Export/Share buttons to wire up) |
| `src/middleware.ts` | Auth middleware (needs `/share` route exclusion) |

---

## 15. Build & Development

```bash
npm run dev        # Development server
npx next build     # Type check + build (currently 0 errors, 43 routes)
```

**Path Alias:** `@/*` maps to `./src/*` (configured in `tsconfig.json`)

**Windows Path Notes:**
- Use forward slashes in `find` commands: `"C:/Users/..."`
- Backslash at end of path in `ls` causes bash parse errors on Windows/Git Bash
