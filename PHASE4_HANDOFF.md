# SOPforge Phase 4 Handoff Document

## Executive Summary

SOPforge is an AI-powered SaaS application that transforms unstructured knowledge (voice recordings, documents, brain dumps) into professional Standard Operating Procedures (SOPs). The project has completed Phase 3, with the full AI pipeline and structured editor now functional.

**Current Build Status:**
- **Phase 1 Complete** — Foundation, UI components, auth, database schema
- **Phase 2 Complete** — Input methods (paste, guided interview, file upload, audio recording)
- **Phase 3 Complete** — AI pipeline (Claude integration), SOP generation, structured editor, status workflow
- **Phase 4 Ready** — Secondary outputs + SOP library (THIS PHASE)

**Build:** `npx next build` passes with 0 errors, 0 warnings, 36 routes registered.

---

## 1. Project Architecture Overview

### Tech Stack
- **Frontend:** Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5.x (strict)
- **Styling:** Tailwind CSS 4.x (CSS custom properties via `@theme` directive in `globals.css`, NO `tailwind.config.js`)
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Claude API via `@anthropic-ai/sdk` ^0.74.0 — model: `claude-sonnet-4-5-20250929`
- **Drag-and-drop:** `@dnd-kit/core` ^6.3.1, `@dnd-kit/sortable` ^10.0.0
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
  "next": "16.1.6",
  "react": "19.2.3",
  "react-dom": "19.2.3",
  "react-hook-form": "^7.71.1",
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

## 3. Complete File Structure

```
C:\Users\james\Documents\Apps\SOPforge\
├── src/
│   ├── app/
│   │   ├── layout.tsx                              # Root layout
│   │   ├── page.tsx                                # Landing page (static)
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx                      # Login ✅
│   │   │   ├── signup/page.tsx                     # Signup ✅
│   │   │   └── callback/route.ts                   # Auth callback ✅
│   │   ├── onboarding/page.tsx                     # Onboarding wizard ✅
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                          # Dashboard shell ✅
│   │   │   ├── dashboard/page.tsx                  # Home dashboard ✅
│   │   │   ├── sops/
│   │   │   │   ├── page.tsx                        # SOP Library — ⚠️ PLACEHOLDER (empty state only)
│   │   │   │   ├── new/page.tsx                    # Input method selector ✅
│   │   │   │   ├── new/guided/page.tsx             # Guided interview → identify flow ✅
│   │   │   │   ├── new/paste/page.tsx              # Paste text → identify flow ✅
│   │   │   │   ├── new/upload/page.tsx             # File upload → identify flow ✅ (text only, audio blocked)
│   │   │   │   ├── new/record/page.tsx             # Audio recorder ✅ (transcription coming soon)
│   │   │   │   ├── processing/[jobId]/page.tsx     # Processing status + process selector ✅
│   │   │   │   ├── [id]/page.tsx                   # SOP detail (read-only view) ✅
│   │   │   │   └── [id]/edit/page.tsx              # SOP editor with auto-save ✅
│   │   │   │   # PHASE 4 PAGES NEEDED:
│   │   │   │   # ├── [id]/preview/page.tsx         # Print-ready preview
│   │   │   │   # ├── [id]/flowchart/page.tsx       # Interactive flowchart
│   │   │   │   # ├── [id]/checklist/page.tsx       # Quick-reference checklist
│   │   │   │   # ├── [id]/quiz/page.tsx            # Training quiz
│   │   │   │   # ├── [id]/history/page.tsx         # Version history + diff
│   │   │   │   # └── [id]/export/page.tsx          # Export options
│   │   │   ├── departments/
│   │   │   │   ├── page.tsx                        # Department list ✅
│   │   │   │   └── [id]/page.tsx                   # Department detail ✅
│   │   │   ├── onboarding-paths/page.tsx           # ✅ (placeholder)
│   │   │   ├── analytics/page.tsx                  # ✅ (placeholder)
│   │   │   └── settings/
│   │   │       ├── page.tsx                        # Settings ✅
│   │   │       ├── billing/page.tsx                # Billing ✅
│   │   │       ├── team/page.tsx                   # Team ✅
│   │   │       └── templates/page.tsx              # Templates ✅
│   │   └── api/
│   │       ├── sops/
│   │       │   ├── route.ts                        # GET (list) + POST (create) ✅
│   │       │   ├── [id]/route.ts                   # GET/PUT/DELETE ✅
│   │       │   └── [id]/publish/route.ts           # POST status transitions ✅
│   │       │   # PHASE 4 API ROUTES NEEDED:
│   │       │   # ├── [id]/export/route.ts          # Generate DOCX/PDF
│   │       │   # ├── [id]/outputs/route.ts         # Generate secondary outputs
│   │       │   # ├── [id]/share/route.ts           # Manage share link
│   │       │   # └── [id]/revisions/route.ts       # Version history
│   │       ├── process/
│   │       │   ├── identify/route.ts               # Start identification job ✅
│   │       │   ├── generate/route.ts               # Generate SOP from process ✅
│   │       │   ├── regenerate-section/route.ts     # Regenerate single section ✅
│   │       │   └── status/[jobId]/route.ts         # Poll job status ✅
│   │       ├── transcribe/
│   │       │   ├── route.ts                        # ⚠️ STUB (no Whisper call)
│   │       │   └── status/[jobId]/route.ts         # Polling ✅
│   │       ├── upload/route.ts                     # File upload to Supabase ✅
│   │       └── departments/
│   │           ├── route.ts                        # GET/POST ✅
│   │           └── [id]/route.ts                   # GET/PUT/DELETE ✅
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
│   │   │   └── editor/                             # SOP editor components ✅
│   │   │       ├── SOPEditor.tsx                   # Main editor container (370 lines)
│   │   │       ├── SectionEditor.tsx               # Text section editor
│   │   │       ├── StepEditor.tsx                  # Single step editor (252 lines)
│   │   │       ├── StepList.tsx                    # Drag-and-drop step list (259 lines)
│   │   │       ├── DefinitionEditor.tsx            # Definitions array editor
│   │   │       ├── RoleEditor.tsx                  # Roles array editor
│   │   │       ├── RACIMatrixEditor.tsx            # RACI table editor
│   │   │       ├── PrerequisiteEditor.tsx          # Prerequisites array editor
│   │   │       ├── ExceptionEditor.tsx             # Exceptions card editor
│   │   │       ├── QualityAssuranceEditor.tsx      # QA criteria editor
│   │   │       └── ClarificationBanner.tsx         # [CLARIFICATION NEEDED] flags UI
│   │   │   # PHASE 4 COMPONENTS NEEDED:
│   │   │   # ├── SOPPreview.tsx                    # Print-ready document preview
│   │   │   # ├── FlowchartView.tsx                 # Mermaid flowchart + pan/zoom
│   │   │   # ├── ChecklistView.tsx                 # Quick-reference checklist
│   │   │   # ├── QuizView.tsx                      # Training quiz (take + review)
│   │   │   # ├── VersionHistory.tsx                # Version list + diff
│   │   │   # └── SOPCard.tsx                       # Library list item card
│   │   ├── layout/                                 # Sidebar, Header, MobileNav, DashboardShell ✅
│   │   └── onboarding/                             # OnboardingWizard + steps ✅
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                           # Browser client (singleton) ✅
│   │   │   ├── server.ts                           # Server client (cookies) ✅
│   │   │   └── admin.ts                            # Service role client ✅
│   │   ├── claude/
│   │   │   ├── client.ts                           # Anthropic SDK (lazy init) ✅
│   │   │   ├── prompts.ts                          # All prompt templates ✅
│   │   │   ├── identify-processes.ts               # Process identification + extractJSON ✅
│   │   │   └── generate-sop.ts                     # SOP generation + section regeneration ✅
│   │   │   # PHASE 4 CLAUDE FILES NEEDED:
│   │   │   # ├── generate-checklist.ts
│   │   │   # ├── generate-quiz.ts
│   │   │   # └── generate-flowchart.ts
│   │   ├── stripe/
│   │   │   └── plans.ts                            # Plan configs ✅
│   │   └── utils/
│   │       ├── cn.ts                               # clsx wrapper ✅
│   │       └── constants.ts                        # App constants, plan limits ✅
│   ├── hooks/
│   │   ├── useUser.ts                              # Auth hook ✅
│   │   ├── useToast.ts                             # Toast notifications ✅
│   │   ├── useTheme.ts                             # Dark mode ✅
│   │   ├── useDebounce.ts                          # Debounce utility ✅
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

## 4. What Phase 3 Built (Complete)

### Claude AI Library (`src/lib/claude/`)

**`client.ts`** — Anthropic SDK with lazy initialization pattern.
```typescript
const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null
export function getClaudeClient(): Anthropic { ... }
```

**`prompts.ts`** — Four prompt templates:
- `PROCESS_IDENTIFICATION_PROMPT(company)` — System prompt for Stage 1
- `SOP_GENERATION_SYSTEM` — System prompt for Stage 2 (imperative mood, timing, quality checks, screenshot placeholders)
- `SOP_GENERATION_PROMPT(input)` — User prompt with full JSON structure spec
- `REGENERATE_SECTION_PROMPT(sectionName, currentContent, fullSopContext)` — Section regeneration

**`identify-processes.ts`** — Exports:
- `extractJSON(text: string): string` — Strips markdown fences, finds JSON objects
- `identifyProcesses(rawInput, company)` — Calls Claude, validates, retries once on parse failure

**`generate-sop.ts`** — Exports:
- `generateSOP(input)` — Full SOP generation (max_tokens: 8192), validates 5-40 steps, min exceptions/prerequisites/RACI
- `regenerateSection(sectionName, currentContent, fullSopContext)` — Single section regeneration

### API Routes

| Route | Method | Status | Notes |
|-------|--------|--------|-------|
| `/api/sops` | GET | ✅ | List with search/filter/sort/pagination |
| `/api/sops` | POST | ✅ | Create SOP draft |
| `/api/sops/[id]` | GET | ✅ | Fetch single SOP (org_id verified) |
| `/api/sops/[id]` | PUT | ✅ | Update SOP (content, title, tags, metadata) |
| `/api/sops/[id]` | DELETE | ✅ | Delete SOP |
| `/api/sops/[id]/publish` | POST | ✅ | Status transitions with revision snapshots |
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

### Pages

| Route | Status | Description |
|-------|--------|-------------|
| `/sops` | ⚠️ PLACEHOLDER | Shows empty state only, no SOP list |
| `/sops/new` | ✅ | Input method selector (4 cards) |
| `/sops/new/paste` | ✅ | Text paste → identify → processing |
| `/sops/new/guided` | ✅ | 10-question interview → identify → processing |
| `/sops/new/upload` | ✅ | Text file upload → identify (audio blocked with "coming soon") |
| `/sops/new/record` | ✅ | Audio recorder UI (transcription blocked with "coming soon") |
| `/sops/processing/[jobId]` | ✅ | Real-time processing status → process selector → generation → redirect to editor |
| `/sops/[id]` | ✅ | Read-only SOP detail with all sections rendered |
| `/sops/[id]/edit` | ✅ | Full structured editor with auto-save (30s), regenerate, status workflow |

### Editor Components (`src/components/sops/editor/`)

**SOPEditor.tsx** (main container, 370 lines):
```typescript
interface SOPEditorProps {
  sop: SOP
  onSave: (content: SOPContent) => Promise<void>
  onRegenerate: (sectionName: string) => Promise<Record<string, unknown>>
  onPublish: (status: SOPStatus) => Promise<void>
  clarifications: ClarificationItem[]
  onResolveClarification: (id: string, answer: string) => void
  saving?: boolean
}
```
- Two-panel desktop layout (sidebar nav + editor area), single-panel mobile
- 9 sections: Overview, Definitions, Roles, RACI, Prerequisites, Steps, Exceptions, Quality Assurance, Closing
- Status badges + workflow action buttons
- ClarificationBanner at top for unresolved flags
- Each section has "Regenerate" button

**StepList.tsx** — Drag-and-drop via @dnd-kit, mobile arrow fallback, add/delete steps
**StepEditor.tsx** — Collapsible step card, decision branch editing, role autocomplete
**ClarificationBanner.tsx** — Yellow callouts for `[CLARIFICATION NEEDED: ...]` flags with resolve UI

### Processing Flow (End-to-End)
1. User inputs text via paste/guided/upload → POST `/api/process/identify`
2. API creates processing_job, fires async Claude call, returns jobId immediately
3. User redirected to `/sops/processing/[jobId]`
4. ProcessingStatus polls `/api/process/status/[jobId]` every 3s
5. Claude identifies processes → job completed with result_data
6. ProcessSelector shows identified processes (auto-generates if only 1)
7. User selects process(es) → POST `/api/process/generate` per process
8. Claude generates full SOP → saves as draft → returns sopId
9. User redirected to `/sops/[sopId]/edit`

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

### Processing Types (from `src/types/processing.ts`)
```typescript
interface SOPGenerationResponse {
  title: string; documentId: string; purpose: string; scope: string;
  definitions[]; roles[]; raci[]; prerequisites[];
  steps[]; exceptions[]; qualityAssurance; closing: string;
}

interface ProcessIdentificationResponse {
  processes: Array<{ process_name; description; complexity; department; trigger; estimated_steps }>
  clarification_needed: string | null
}
```

---

## 7. Claude Prompt Templates for Phase 4

These prompts are defined in CLAUDE.md but NOT yet implemented in code:

**Checklist Generation:**
```
Convert SOP steps into a scannable quick-reference checklist. One action per line.
"□ [Action]" format. Include step numbers. No explanations. Max 35 items.
Return JSON: {"items": [{"text": "string", "isSubstep": boolean, "stepRef": "step-X"}]}
```

**Quiz Generation:**
```
Generate 10-15 training quiz questions. Mix: 60% multiple_choice, 20% true_false, 20% scenario.
Test: step ordering, tool knowledge, decision logic, exception handling, role responsibility.
Every question answerable solely from SOP content.
Return JSON: {"questions": [{id, type, question, options[], correctAnswer, explanation}]}
```

**Flowchart Generation:**
```
Generate a Mermaid flowchart (graph TD). Actions=rectangles, decisions=diamonds.
Include role annotations. Show all branches. Max 40 chars per node label.
Return JSON: {"mermaidCode": "string", "description": "string"}
```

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

### useSearchParams Must Be Wrapped in Suspense
```typescript
<Suspense fallback={<div>Loading...</div>}>
  <ComponentThatUsesSearchParams />
</Suspense>
```

### Job Polling (useJobStatus hook)
Stage progress mapping:
```
uploading:    [0, 15]
transcribing: [15, 45]
identifying:  [45, 70]
generating:   [70, 90]
finalizing:   [90, 100]
complete:     [100, 100]
error:        [0, 0]
```

---

## 9. Phase 4 Scope — Secondary Outputs + Library

From CLAUDE.md (Phase 4: Days 12-15):

1. **Checklist generation + view** — Claude generates checklist from SOP steps, ChecklistView component, `/sops/[id]/checklist` page
2. **Flowchart generation (Mermaid) + view with pan/zoom** — Claude generates Mermaid code, FlowchartView component with SVG render, `/sops/[id]/flowchart` page
3. **Quiz generation + take/review modes + score tracking** — Claude generates 10-15 questions, QuizView component (take mode + review mode), score saved to `quiz_attempts` table, `/sops/[id]/quiz` page
4. **SOP Library (search, department grouping, filters)** — Make `/sops` page functional with SOPCard component, search, filter by department/status, sort
5. **SOP Preview (print-ready)** — Full document preview at `/sops/[id]/preview`
6. **Version History + diff** — Show revisions from `sop_revisions` table, `/sops/[id]/history` page
7. **Department detail pages** — Show SOPs grouped by department at `/departments/[id]`

---

## 10. Files to Create for Phase 4

### Claude Library (`src/lib/claude/`)
| File | Purpose |
|------|---------|
| `generate-checklist.ts` | Checklist generation from SOP steps |
| `generate-quiz.ts` | Quiz question generation |
| `generate-flowchart.ts` | Mermaid flowchart generation |

### API Routes
| File | Purpose |
|------|---------|
| `src/app/api/sops/[id]/outputs/route.ts` | POST — Generate secondary outputs (checklist/flowchart/quiz) |
| `src/app/api/sops/[id]/revisions/route.ts` | GET — Version history |
| `src/app/api/sops/[id]/share/route.ts` | POST/DELETE — Manage share link |

### Pages
| File | Purpose |
|------|---------|
| `src/app/(dashboard)/sops/[id]/checklist/page.tsx` | Checklist view |
| `src/app/(dashboard)/sops/[id]/flowchart/page.tsx` | Interactive flowchart |
| `src/app/(dashboard)/sops/[id]/quiz/page.tsx` | Training quiz (take + review) |
| `src/app/(dashboard)/sops/[id]/preview/page.tsx` | Print-ready preview |
| `src/app/(dashboard)/sops/[id]/history/page.tsx` | Version history + diff |

### Components
| File | Purpose |
|------|---------|
| `src/components/sops/SOPCard.tsx` | Library list item card |
| `src/components/sops/SOPPreview.tsx` | Read-only document preview |
| `src/components/sops/FlowchartView.tsx` | Mermaid render + pan/zoom |
| `src/components/sops/ChecklistView.tsx` | Checklist display |
| `src/components/sops/QuizView.tsx` | Quiz take + review modes |
| `src/components/sops/VersionHistory.tsx` | Revision list + diff |
| `src/components/sops/SOPStatusBadge.tsx` | Status badge component |

### Files to MODIFY
| File | Change |
|------|--------|
| `src/app/(dashboard)/sops/page.tsx` | Replace placeholder with real SOP library (fetch from /api/sops, search, filter, SOPCard grid) |
| `src/app/(dashboard)/sops/[id]/page.tsx` | Wire up action buttons (Flowchart, Checklist, Quiz, Export, Share) to link to actual pages instead of "coming soon" toasts |
| `src/app/(dashboard)/departments/[id]/page.tsx` | Show department's SOPs |

---

## 11. Dependencies to Install for Phase 4

```bash
# Mermaid for flowchart rendering
npm install mermaid

# Potentially for pan/zoom on flowcharts
npm install react-zoom-pan-pinch
```

---

## 12. Known Issues & Technical Debt

1. **SOP Library page is a placeholder** — Shows empty state only, doesn't fetch SOPs
2. **Audio transcription not wired** — Record page blocks with "coming soon", transcribe API is stubbed
3. **Document parsing is basic** — Upload reads files as raw text (no PDF/DOCX parsing)
4. **No background workers** — Claude calls run synchronously in API routes (can timeout for very long inputs)
5. **No usage metering** — Stripe billing config exists but SOP/audio limits not enforced
6. **Middleware deprecation warning** — Next.js 16 suggests using "proxy" instead of "middleware"
7. **SOP detail page action buttons** — Export, Share, Flowchart, Checklist all show "coming soon" toasts
8. **No share link functionality** — `/share/[shareId]` public page not built
9. **`sop_outputs` table** — Exists in schema but nothing writes to it yet (Phase 4 will use it)

---

## 13. Success Criteria for Phase 4

Phase 4 is **COMPLETE** when:

- [ ] Checklist generates from SOP steps via Claude, displays in ChecklistView
- [ ] Flowchart generates Mermaid code via Claude, renders as interactive SVG with pan/zoom
- [ ] Quiz generates 10-15 questions via Claude, take mode with scoring, review mode with answers
- [ ] Quiz attempts saved to `quiz_attempts` table
- [ ] All secondary outputs saved to `sop_outputs` table
- [ ] SOP Library page fetches and displays SOPs with search, department filter, status filter
- [ ] SOPCard shows title, status badge, department, version, view count
- [ ] SOP Preview page renders print-ready document
- [ ] Version History page lists revisions with basic diff
- [ ] Department detail pages show department's SOPs
- [ ] Action buttons on SOP detail page link to real pages
- [ ] `npm run build` passes with zero TypeScript/ESLint errors

---

## 14. Reference Files

| File | What It Contains |
|------|-----------------|
| `CLAUDE.md` | Full project spec (948 lines) — prompts, architecture, all phases |
| `PHASE3_HANDOFF.md` | Previous handoff document |
| `src/types/database.ts` | All DB table types including SOPContent, SOPStep |
| `src/types/sop.ts` | SOP-specific types: ChecklistOutput, QuizOutput, FlowchartOutput, etc. |
| `src/types/processing.ts` | Processing job types |
| `src/app/api/sops/route.ts` | Zod schema for SOPContent validation |
| `src/lib/claude/prompts.ts` | All existing prompt templates |
| `src/lib/claude/identify-processes.ts` | extractJSON helper (reuse for new output parsers) |
| `src/lib/utils/constants.ts` | App constants, plan limits |
| `src/hooks/useJobStatus.ts` | Job polling hook |
| `src/components/sops/editor/SOPEditor.tsx` | Main editor (reference for section structure) |

---

## 15. Build & Development

```bash
npm run dev        # Development server
npx next build     # Type check + build (currently 0 errors, 36 routes)
```

**Path Alias:** `@/*` maps to `./src/*` (configured in `tsconfig.json`)
