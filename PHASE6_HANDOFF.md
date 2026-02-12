# SOPforge Phase 6 Handoff Document

## Executive Summary

SOPforge is an AI-powered SaaS application that transforms unstructured knowledge (voice recordings, documents, brain dumps) into professional Standard Operating Procedures (SOPs). The project has completed Phase 5, with all export formats, share links, and onboarding path builder now functional.

**Current Build Status:**
- **Phase 1 Complete** — Foundation, UI components, auth, database schema
- **Phase 2 Complete** — Input methods (paste, guided interview, file upload, audio recording)
- **Phase 3 Complete** — AI pipeline (Claude integration), SOP generation, structured editor, status workflow
- **Phase 4 Complete** — Secondary outputs (checklist/flowchart/quiz generation), SOP library with search/filters, SOP preview, version history, department detail pages, share link API
- **Phase 5 Complete** — Export system (DOCX/PDF/Markdown/Checklist-PDF), share links (public read-only page), onboarding path builder
- **Phase 6 Ready** — Billing, Analytics & Polish (THIS PHASE)

**Build:** `npx next build` passes with 0 errors, 0 warnings, 48 routes registered.

---

## 1. Project Architecture Overview

### Tech Stack
- **Frontend:** Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5.x (strict)
- **Styling:** Tailwind CSS 4.x (CSS custom properties via `@theme` directive in `globals.css`, NO `tailwind.config.js`)
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Claude API via `@anthropic-ai/sdk` ^0.74.0 — model: `claude-sonnet-4-5-20250929`
- **Drag-and-drop:** `@dnd-kit/core` ^6.3.1, `@dnd-kit/sortable` ^10.0.0
- **Flowcharts:** `mermaid` ^11.12.2 (dynamic import required — uses browser APIs)
- **DOCX Generation:** `docx` ^9.x (server-side Word document generation)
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
  "docx": "^9.x",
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

## 3. Complete File Structure (Post-Phase 5)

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
│   │   │   │   ├── page.tsx                        # SOP Library ✅
│   │   │   │   ├── new/page.tsx                    # Input method selector ✅
│   │   │   │   ├── new/guided/page.tsx             # Guided interview ✅
│   │   │   │   ├── new/paste/page.tsx              # Paste text ✅
│   │   │   │   ├── new/upload/page.tsx             # File upload ✅
│   │   │   │   ├── new/record/page.tsx             # Audio recorder ✅
│   │   │   │   ├── processing/[jobId]/page.tsx     # Processing status ✅
│   │   │   │   ├── [id]/page.tsx                   # SOP detail ✅ — Export/Share buttons wired
│   │   │   │   ├── [id]/edit/page.tsx              # SOP editor ✅
│   │   │   │   ├── [id]/preview/page.tsx           # Print-ready preview ✅
│   │   │   │   ├── [id]/flowchart/page.tsx         # Mermaid flowchart ✅
│   │   │   │   ├── [id]/checklist/page.tsx         # Quick-reference checklist ✅
│   │   │   │   ├── [id]/quiz/page.tsx              # Training quiz ✅
│   │   │   │   ├── [id]/history/page.tsx           # Version history ✅
│   │   │   │   └── [id]/export/page.tsx            # Export options ✅ (Phase 5)
│   │   │   ├── departments/
│   │   │   │   ├── page.tsx                        # Department list ✅
│   │   │   │   └── [id]/page.tsx                   # Department detail ✅
│   │   │   ├── onboarding-paths/
│   │   │   │   ├── page.tsx                        # Path list + CRUD ✅ (Phase 5)
│   │   │   │   └── [id]/page.tsx                   # Path detail editor ✅ (Phase 5)
│   │   │   ├── analytics/page.tsx                  # ⚠️ PLACEHOLDER (Phase 6 builds this)
│   │   │   └── settings/
│   │   │       ├── page.tsx                        # Settings ✅
│   │   │       ├── billing/page.tsx                # Billing ✅ (UI only — Phase 6 wires Stripe)
│   │   │       ├── team/page.tsx                   # Team ✅
│   │   │       └── templates/page.tsx              # Templates ✅
│   │   ├── share/
│   │   │   └── [shareId]/
│   │   │       ├── page.tsx                        # Public share page (server component) ✅ (Phase 5)
│   │   │       └── ShareSOPView.tsx                # Share view client component ✅ (Phase 5)
│   │   └── api/
│   │       ├── sops/
│   │       │   ├── route.ts                        # GET (list) + POST (create) ✅
│   │       │   ├── [id]/route.ts                   # GET/PUT/DELETE ✅
│   │       │   ├── [id]/publish/route.ts           # POST status transitions ✅
│   │       │   ├── [id]/outputs/route.ts           # POST (generate) + GET (fetch) outputs ✅
│   │       │   ├── [id]/revisions/route.ts         # GET version history ✅
│   │       │   ├── [id]/share/route.ts             # POST/DELETE share link ✅
│   │       │   └── [id]/export/route.ts            # POST — DOCX/PDF/MD/Checklist export ✅ (Phase 5)
│   │       ├── onboarding-paths/
│   │       │   └── route.ts                        # GET/POST/PUT/DELETE ✅ (Phase 5)
│   │       ├── process/
│   │       │   ├── identify/route.ts               # Start identification job ✅
│   │       │   ├── generate/route.ts               # Generate SOP ✅
│   │       │   ├── regenerate-section/route.ts     # Regenerate section ✅
│   │       │   └── status/[jobId]/route.ts         # Poll job status ✅
│   │       ├── transcribe/
│   │       │   ├── route.ts                        # ⚠️ STUB (no Whisper call)
│   │       │   └── status/[jobId]/route.ts         # Polling ✅
│   │       ├── upload/route.ts                     # File upload to Supabase ✅
│   │       └── departments/
│   │           ├── route.ts                        # GET/POST ✅
│   │           └── [id]/route.ts                   # GET/PUT/DELETE ✅
│   │       # PHASE 6 API ROUTES NEEDED:
│   │       # ├── analytics/route.ts                # GET analytics data
│   │       # └── webhooks/stripe/route.ts          # Stripe webhook handler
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
│   │   ├── sops/
│   │   │   ├── ProcessingStatus.tsx                # Real-time job status ✅
│   │   │   ├── ProcessSelector.tsx                 # Multi-process selection ✅
│   │   │   ├── SOPStatusBadge.tsx                  # Status badge mapping ✅
│   │   │   ├── SOPCard.tsx                         # Library card ✅
│   │   │   ├── SOPPreview.tsx                      # Print-ready preview ✅
│   │   │   ├── FlowchartView.tsx                   # Mermaid renderer ✅
│   │   │   ├── ChecklistView.tsx                   # Interactive checklist ✅
│   │   │   ├── QuizView.tsx                        # Quiz take/review ✅
│   │   │   ├── VersionHistory.tsx                  # Version timeline ✅
│   │   │   ├── ShareDialog.tsx                     # Share link create/copy/remove ✅ (Phase 5)
│   │   │   └── editor/                             # SOP editor components ✅
│   │   ├── onboarding-paths/
│   │   │   └── PathBuilder.tsx                     # Drag-and-drop SOP sequencer + PathProgress ✅ (Phase 5)
│   │   ├── departments/
│   │   │   └── DepartmentDetailClient.tsx          # Dept detail with SOPCard grid ✅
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
│   │   │   ├── identify-processes.ts               # Process identification ✅
│   │   │   ├── generate-sop.ts                     # SOP generation ✅
│   │   │   ├── generate-checklist.ts               # Checklist generation ✅
│   │   │   ├── generate-quiz.ts                    # Quiz generation ✅
│   │   │   └── generate-flowchart.ts               # Flowchart generation ✅
│   │   ├── export/                                 # ✅ (Phase 5 — all new)
│   │   │   ├── docx.ts                             # DOCX generation (docx library)
│   │   │   ├── pdf.ts                              # Full SOP HTML for print-to-PDF
│   │   │   ├── markdown.ts                         # Markdown export
│   │   │   └── checklist-pdf.ts                    # Checklist HTML for print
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
│   │   ├── useDebounce.ts                          # Debounce utility ✅
│   │   └── useJobStatus.ts                         # Job polling hook ✅
│   ├── types/
│   │   ├── database.ts                             # All DB types ✅
│   │   ├── sop.ts                                  # SOP-specific types ✅
│   │   └── processing.ts                           # Processing job types ✅
│   └── middleware.ts                               # Auth middleware ✅
└── supabase/
    └── migrations/                                 # 12 migration files ✅
```

---

## 4. What Phase 5 Built (Complete)

### Export Library (4 new files in `src/lib/export/`)

**`src/lib/export/docx.ts`** — DOCX generation using the `docx` library:
- Professional cover page with title, document ID, version, dates, process owner
- Manual table of contents (section listing)
- Branded section headings with emerald (#10B981) color
- Tables for definitions, roles, RACI matrix, exceptions
- Step formatting with decision point highlighting (amber for decisions)
- Quality check markers (✓ VERIFY) and notes
- Decision branches with arrow indicators
- Sections array typed as `(Paragraph | Table)[]` to support mixed content
- Key function: `export async function generateDOCX(sop: SOP): Promise<Buffer>`

**`src/lib/export/pdf.ts`** — Full SOP HTML for browser print-to-PDF:
- Complete HTML document with inline CSS (no external dependencies)
- Cover page with page-break-after
- Hyperlinked table of contents
- All 10 SOP sections rendered with print-optimized styles
- `escapeHtml()` for XSS protection on all user content
- Key function: `export function generatePDFHTML(sop: SOP): string`

**`src/lib/export/markdown.ts`** — Clean GitHub/Notion-compatible markdown:
- Full SOP rendered as standard markdown
- Tables for definitions, roles, RACI, exceptions
- `escapePipe()` utility to escape `|` characters in table cell content
- Blockquote formatting for step metadata and quality checks
- Key function: `export function generateMarkdown(sop: SOP): string`

**`src/lib/export/checklist-pdf.ts`** — Single-page checklist HTML:
- Compact checklist format with checkbox squares
- Decision steps marked with [DECISION] prefix
- Role annotations per step
- `escapeHtml()` for XSS protection on titles, roles, document IDs
- Print-optimized A4 layout
- Key function: `export function generateChecklistHTML(sop: SOP): string`

### Export API Route

**`src/app/api/sops/[id]/export/route.ts`** — POST endpoint:
- Zod validation: `format: z.enum(['docx', 'pdf', 'markdown', 'checklist-pdf'])`
- Auth + org verification (standard pattern)
- DOCX returns binary via `new NextResponse(new Uint8Array(buffer), {...})`
- PDF and checklist-pdf return JSON `{ data: { html, filename } }` for client-side print
- Markdown returns text download with `Content-Disposition: attachment`
- Validates SOP has steps before exporting

### Export Page

**`src/app/(dashboard)/sops/[id]/export/page.tsx`** — Client component:
- 4 format cards (DOCX, PDF, Markdown, Checklist PDF) in a 2-column grid
- Download tracking with checkmark state per format
- `openPrintableHTML()` helper for PDF formats — opens new window and triggers `window.print()`
- Popup blocker fallback: if `window.open()` returns null, downloads HTML file as fallback
- DOCX and Markdown use blob download via programmatic `<a>` click

### Share System (3 new files)

**`src/components/sops/ShareDialog.tsx`** — Modal component:
- Creates/copies/removes share links via existing `/api/sops/${sopId}/share` API
- SSR-safe: `typeof window !== 'undefined'` guard on `window.location.origin`
- Copy-to-clipboard with checkmark feedback
- Open link in new tab button
- Remove link with danger button
- Shows warning if SOP is not published

**`src/app/share/[shareId]/page.tsx`** — Server component:
- Fetches SOP by `share_id` using admin client (bypasses RLS for public access)
- Only shows published SOPs (returns 404 otherwise)
- Fire-and-forget view tracking: inserts into `sop_views` with `share_link: true`
- Uses `(supabase.from('sop_views') as any)` cast for untyped admin client

**`src/app/share/[shareId]/ShareSOPView.tsx`** — Client component:
- Wraps `SOPPreview` with clean public header/footer layout
- Branded header with SOPForge name
- No authentication UI shown

### Onboarding Paths (3 new files + 1 replaced)

**`src/app/api/onboarding-paths/route.ts`** — Full CRUD API:
- GET: list all paths for org
- POST: create new path with Zod validation (name, description, sop_sequence)
- PUT: update path (via `?id=` query param)
- DELETE: delete path (via `?id=` query param)
- Auto-calculates `total_estimated_minutes` from sequence items

**`src/components/onboarding-paths/PathBuilder.tsx`** — Drag-and-drop SOP sequencer:
- Uses `@dnd-kit` for drag-and-drop reordering
- `SortableSOPItem` sub-component with mobile arrow fallbacks
- Also exports `PathProgress` component for viewing path completion status
- Filters available SOPs to only published ones not already in sequence
- Per-SOP settings: estimated minutes (number input) and required flag (checkbox)
- Add/remove SOPs from sequence

**`src/app/(dashboard)/onboarding-paths/page.tsx`** — Path listing page (replaced placeholder):
- Grid display of path cards with SOP count and estimated time
- Create modal with name and description fields
- Delete confirmation dialog
- Empty state with CTA

**`src/app/(dashboard)/onboarding-paths/[id]/page.tsx`** — Path detail editor:
- Editable name and description fields
- PathBuilder integration for SOP sequence management
- Auto-save on changes via PUT API

### Files Modified in Phase 5

| File | Change |
|------|--------|
| `src/app/(dashboard)/sops/[id]/page.tsx` | Export button now links to `/sops/[id]/export`. Share button opens `ShareDialog` with `onShareChanged` callback. Added `showShareDialog` state and `ShareDialog` component. |
| `src/app/(dashboard)/onboarding-paths/page.tsx` | Replaced static placeholder with full CRUD listing page |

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

**`onboarding_paths`** — Onboarding sequences:
```sql
id, org_id, name, description, department_id,
sop_sequence (JSONB - [{sopId, order, estimatedMinutes, isRequired}]),
total_estimated_minutes, created_at, updated_at
```

**`organizations`** — Org entity (billing-relevant fields):
```sql
id, name, industry, team_size, logo_url, brand_colors (JSONB),
stripe_customer_id, stripe_subscription_id, subscription_plan, subscription_status,
sops_used_this_month, billing_cycle_reset_at, onboarding_completed, ...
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

### Key DB Types
```typescript
type OutputType = 'checklist' | 'flowchart' | 'quiz'
type SOPStatus = 'draft' | 'review' | 'published' | 'archived'

interface OnboardingPath {
  id: string; org_id: string; name: string; description: string | null;
  department_id: string | null;
  sop_sequence: OnboardingPathItem[];
  total_estimated_minutes: number;
  created_at: string; updated_at: string;
}

interface OnboardingPathItem {
  sopId: string; order: number; estimatedMinutes: number; isRequired: boolean;
}
```

---

## 7. API Routes (Complete as of Phase 5)

| Route | Method | Status | Notes |
|-------|--------|--------|-------|
| `/api/sops` | GET | ✅ | List with search/filter/sort/pagination |
| `/api/sops` | POST | ✅ | Create SOP draft |
| `/api/sops/[id]` | GET | ✅ | Fetch single SOP (org_id verified) |
| `/api/sops/[id]` | PUT | ✅ | Update SOP |
| `/api/sops/[id]` | DELETE | ✅ | Delete SOP |
| `/api/sops/[id]/publish` | POST | ✅ | Status transitions with revision snapshots |
| `/api/sops/[id]/outputs` | POST | ✅ | Generate checklist/flowchart/quiz via Claude |
| `/api/sops/[id]/outputs` | GET | ✅ | Fetch outputs |
| `/api/sops/[id]/revisions` | GET | ✅ | Version history |
| `/api/sops/[id]/share` | POST | ✅ | Create/retrieve share link |
| `/api/sops/[id]/share` | DELETE | ✅ | Remove share link |
| `/api/sops/[id]/export` | POST | ✅ | Generate DOCX/PDF/MD/Checklist export (Phase 5) |
| `/api/onboarding-paths` | GET/POST/PUT/DELETE | ✅ | Onboarding path CRUD (Phase 5) |
| `/api/process/identify` | POST | ✅ | Claude process identification |
| `/api/process/generate` | POST | ✅ | Claude SOP generation |
| `/api/process/regenerate-section` | POST | ✅ | Regenerate single section |
| `/api/process/status/[jobId]` | GET | ✅ | Job polling |
| `/api/departments` | GET/POST | ✅ | Department CRUD |
| `/api/departments/[id]` | GET/PUT/DELETE | ✅ | Department detail CRUD |
| `/api/upload` | POST | ✅ | File upload to Supabase Storage |
| `/api/transcribe` | POST | ⚠️ STUB | Creates job, no Whisper call |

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

### UI Component API (CRITICAL — follow exactly)
```typescript
// Modal
<Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Title" size="md">

// ConfirmDialog
<ConfirmDialog
  isOpen={!!confirmTarget}
  onClose={() => setConfirmTarget(null)}
  title="Confirm Action"
  message="Are you sure?"
  confirmText="Confirm"
  variant="danger"
  onConfirm={() => handleAction()}
/>

// Button variants: primary, secondary, ghost, danger
// Button props: loading, disabled, href, onClick, size (sm/md/lg)

// EmptyState
<EmptyState icon={IconComponent} headline="..." description="..." actionLabel="..." onAction={() => {}} />

// Select
<Select options={[{ value: 'x', label: 'X' }]} value={val} onChange={setVal} />
```

### Null Safety for SOPContent
```typescript
// ✅ Safe
const steps = [...(content.steps ?? [])].sort((a, b) => a.order - b.order)
const branches = step.branches ?? []
const criteria = content.qualityAssurance?.successCriteria ?? []

// ❌ Unsafe
content.steps.sort(...)  // mutates + may be undefined
```

### Non-Mutating Array Sort
Always use `[...array].sort()` instead of `array.sort()` to avoid mutating state/props.

---

## 9. Phase 6 Scope — Billing, Analytics & Polish

From CLAUDE.md (Phase 6: Days 19-22):

1. **Stripe setup + checkout + webhooks**
2. **Usage metering + limits + upgrade modal**
3. **Analytics page** (coverage, quiz scores, views)
4. **Existing doc gap analysis** (upload → Claude analysis)
5. **Document parsers** (DOCX, PDF, Markdown)
6. **Polish:** responsive, dark mode, empty states, loading states, toasts, confirms
7. **Full QA**

### Detailed Feature Specs

**Stripe Billing:**
- Plan config already exists in `src/lib/stripe/plans.ts`
- Organization table has `stripe_customer_id`, `stripe_subscription_id`, `subscription_plan`, `subscription_status`, `sops_used_this_month`, `billing_cycle_reset_at`
- Billing settings page exists at `/settings/billing` (needs Stripe integration)
- Need: Stripe checkout flow, webhook handler (`/api/webhooks/stripe`), subscription management
- Need: Usage metering — enforce SOP count, audio minutes, team member limits per plan
- Need: Upgrade modal when limits are reached

```typescript
// From src/lib/stripe/plans.ts
export const PLANS = {
  free:       { name: "Free Trial",  price: 0,   sops: 2,  team: 1,  audio: 0 },
  starter:    { name: "Starter",     price: 49,  sops: 5,  team: 1,  audio: 30 },
  growth:     { name: "Growth",      price: 149, sops: 25, team: 10, audio: 120 },
  enterprise: { name: "Enterprise",  price: 399, sops: -1, team: -1, audio: -1 },
};
```

**Analytics Page (`/analytics`):**
- Currently a placeholder page
- Need: SOP coverage chart, quiz score trends, SOP view counts
- Data sources: `sop_views` table, `quiz_attempts` table, `sops` table
- Use Recharts for charts (listed in CLAUDE.md technology preferences)
- Recharts typing note: use `// eslint-disable-next-line @typescript-eslint/no-explicit-any` with `(props: any)` for callback props

**Gap Analysis:**
- Upload existing SOP document → Claude analyzes against professional SOP standards
- Prompt template exists in `src/lib/claude/prompts.ts` (`GAP_ANALYSIS_PROMPT`)
- Returns: `overallScore`, `missingSections[]`, `vagueSteps[]`, `missingRoles[]`, etc.
- Need: UI for uploading existing docs + displaying analysis results

**Document Parsers:**
- Currently file upload reads files as raw text (basic)
- Need proper parsing for: DOCX, PDF, Markdown formats
- CLAUDE.md spec mentions: `parse-docx.ts`, `parse-pdf.ts`, `parse-markdown.ts` in `src/lib/documents/`

**Polish:**
- Verify all pages responsive on mobile (320px+) and desktop (1280px+)
- Verify dark mode renders correctly on all pages
- Verify all list pages have proper empty states
- Verify all data-fetching pages have loading skeletons
- Verify toasts for all user actions
- Verify confirmation dialogs for destructive actions

### Files to Create for Phase 6

| File | Purpose |
|------|---------|
| `src/app/api/webhooks/stripe/route.ts` | Stripe webhook handler (subscription events) |
| `src/app/api/analytics/route.ts` | GET analytics data (views, quiz scores, coverage) |
| `src/lib/stripe/client.ts` | Stripe SDK client (lazy init) |
| `src/lib/stripe/helpers.ts` | Stripe checkout, portal session, subscription helpers |
| `src/lib/documents/parse-docx.ts` | DOCX document parser |
| `src/lib/documents/parse-pdf.ts` | PDF document parser |
| `src/lib/documents/parse-markdown.ts` | Markdown document parser |
| `src/components/analytics/SOPCoverageChart.tsx` | Coverage visualization |
| `src/components/analytics/QuizScoreChart.tsx` | Quiz score trends |
| `src/components/analytics/SOPViewsChart.tsx` | SOP view counts |

### Files to Modify

| File | Change |
|------|--------|
| `src/app/(dashboard)/analytics/page.tsx` | Replace placeholder with real analytics dashboard |
| `src/app/(dashboard)/settings/billing/page.tsx` | Wire up Stripe checkout/portal |
| `src/app/api/process/generate/route.ts` | Add usage metering check before SOP generation |
| `src/app/(dashboard)/sops/new/upload/page.tsx` | Integrate proper document parsers |
| Various pages | Polish: responsive, dark mode, empty states, loading states |

### Dependencies to Install

```bash
# Stripe
npm install stripe @stripe/stripe-js

# Recharts (for analytics charts)
npm install recharts

# Document parsing (evaluate options)
# Option A: mammoth (DOCX parsing)
npm install mammoth
# Option B: pdf-parse (PDF text extraction)
npm install pdf-parse
```

---

## 10. Known Issues & Technical Debt

1. **Audio transcription not wired** — Record page blocks with "coming soon", transcribe API is stubbed
2. **Document parsing is basic** — Upload reads files as raw text (no DOCX/PDF parsing)
3. **No background workers** — Claude calls run synchronously in API routes (can timeout for long inputs)
4. **No usage metering** — Stripe billing config exists but SOP/audio limits not enforced
5. **Middleware deprecation warning** — Next.js 16 suggests using "proxy" instead of "middleware"
6. **Export caching not implemented** — Exports are generated on-demand each time. `sops.docx_url` and `sops.pdf_url` columns exist but are unused. Phase 5 chose client-side print-to-PDF over server-side Puppeteer, so PDF caching would require a different approach.
7. **`sop_outputs.file_url`** — Column exists but nothing writes export file URLs to it
8. **Analytics page is placeholder** — Phase 6 builds this
9. **Billing page UI only** — No Stripe integration yet
10. **PDF export uses browser print** — Chose `window.open()` + `window.print()` over Puppeteer for serverless compatibility. No true PDF file is generated server-side.

---

## 11. Phase 5 Design Decisions

These decisions were made during Phase 5 implementation. Phase 6 agent should be aware:

1. **Client-side PDF over Puppeteer** — PDF/checklist-pdf exports return HTML to the client and use `window.open()` + `window.print()` for PDF generation. This avoids Puppeteer's Chrome binary dependency and works on serverless (Vercel). The tradeoff: no server-side PDF file is generated for caching.

2. **No export caching** — Because PDFs are generated client-side, there's no server-side file to cache. DOCX is generated server-side but returned directly without caching to Supabase Storage. If caching is needed later, the DOCX buffer can be uploaded to Supabase Storage and the URL stored in `sops.docx_url`.

3. **`docx` library for DOCX** — Uses the `docx` npm package (docx-js). Generates professional documents with cover page, manual TOC, branded tables, and step formatting. The `Packer` is dynamically imported for tree-shaking.

4. **Onboarding paths use `@dnd-kit`** — Same drag-and-drop library used in the SOP step editor. PathBuilder filters to only published SOPs for the available pool.

5. **Share page uses admin client** — `/share/[shareId]` is a server component that uses `getSupabaseAdminClient()` to bypass RLS, since unauthenticated users need to view shared SOPs. Only published SOPs are served.

6. **XSS protection** — `checklist-pdf.ts` and `pdf.ts` both have `escapeHtml()` functions for all user-generated content injected into HTML templates. Markdown export uses `escapePipe()` for table cell content.

---

## 12. Success Criteria for Phase 6

Phase 6 is **COMPLETE** when:

- [ ] Stripe checkout creates subscription, updates org
- [ ] Stripe webhook handles: `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.deleted`
- [ ] Usage metering enforced: SOP count per plan, upgrade modal when limit reached
- [ ] Analytics page shows: SOP count by status, views over time, quiz scores, department coverage
- [ ] Analytics charts use Recharts with proper dark mode support
- [ ] Gap analysis: upload existing doc → Claude analysis → structured report
- [ ] Document parsers: DOCX and PDF upload properly extract text content
- [ ] All pages responsive on mobile (320px+) and desktop (1280px+)
- [ ] Dark mode renders correctly on all Phase 5 + Phase 6 pages
- [ ] All empty states have working CTAs
- [ ] All loading states show proper skeletons
- [ ] All destructive actions have confirmation dialogs
- [ ] `npm run build` passes with zero TypeScript/ESLint errors

---

## 13. Reference Files

| File | What It Contains |
|------|-----------------|
| `CLAUDE.md` | Full project spec (948 lines) — prompts, architecture, all phases |
| `PHASE5_HANDOFF.md` | Phase 5 scope and patterns |
| `src/types/database.ts` | All DB table types including SOPContent, SOPStep, SOPOutput, OnboardingPath |
| `src/types/sop.ts` | SOP-specific types: ChecklistOutput, QuizOutput, FlowchartOutput |
| `src/lib/stripe/plans.ts` | Plan configs (free, starter, growth, enterprise) |
| `src/lib/claude/prompts.ts` | All prompt templates including GAP_ANALYSIS_PROMPT |
| `src/app/(dashboard)/analytics/page.tsx` | Analytics placeholder (needs replacement) |
| `src/app/(dashboard)/settings/billing/page.tsx` | Billing page (needs Stripe wiring) |
| `src/app/api/process/generate/route.ts` | SOP generation endpoint (needs usage check) |
| `src/lib/utils/constants.ts` | App constants, plan limits |
| `src/components/ui/StatCard.tsx` | KPI card component (useful for analytics) |

---

## 14. Build & Development

```bash
npm run dev        # Development server
npx next build     # Type check + build (currently 0 errors, 48 routes)
```

**Path Alias:** `@/*` maps to `./src/*` (configured in `tsconfig.json`)

**Windows Path Notes:**
- Use forward slashes in `find` commands: `"C:/Users/..."`
- Backslash at end of path in `ls` causes bash parse errors on Windows/Git Bash
