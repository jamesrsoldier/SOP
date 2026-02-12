# SOPforge — Full Application Testing Handoff

> **Purpose:** This document provides all context needed for a new Claude Code agent to perform a comprehensive end-to-end test of the SOPforge application.
> **Date:** February 11, 2026
> **Build Status:** `npx next build` passes with 0 errors, 0 warnings, 67 routes.
> **All 7 phases are complete.**

---

## 1. Project Overview

SOPForge is an AI-powered SaaS that transforms unstructured knowledge (voice recordings, documents, brain dumps) into professional Standard Operating Procedures (SOPs).

**Core pipeline:** Messy Input → Transcription (if audio) → Claude Processing → Structured SOP → Professional Document Output (DOCX/PDF)

### Tech Stack
- **Framework:** Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5.x (strict)
- **Styling:** Tailwind CSS 4.x (CSS custom properties via `@theme` in `globals.css`, NO `tailwind.config.js`)
- **Database:** Supabase (PostgreSQL + Auth + Storage + RLS)
- **AI:** Claude API via `@anthropic-ai/sdk` ^0.74.0 (model: `claude-sonnet-4-5-20250929`)
- **Billing:** Stripe ^20.3.1
- **Charts:** Recharts ^3.7.0
- **DOCX Generation:** `docx` ^9.5.1
- **Drag-and-drop:** `@dnd-kit/core` ^6.3.1, `@dnd-kit/sortable` ^10.0.0
- **Flowcharts:** Mermaid ^11.12.2 (dynamic import)
- **Validation:** Zod ^4.3.6, React Hook Form ^7.71.1
- **Icons:** Lucide React ^0.563.0

### Environment Variables Required
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
ASSEMBLYAI_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_STARTER_PRICE_ID=
STRIPE_GROWTH_PRICE_ID=
STRIPE_ENTERPRISE_PRICE_ID=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
RESEND_API_KEY=
EMAIL_FROM=sops@yourdomain.com
REDIS_URL=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 2. Phase Completion Summary

| Phase | Scope | Status |
|-------|-------|--------|
| **Phase 1** | Foundation, UI components, auth, database, onboarding | Complete |
| **Phase 2** | Input methods (paste, guided interview, file upload, audio recording) | Complete |
| **Phase 3** | AI pipeline (Claude integration), SOP generation, structured editor | Complete |
| **Phase 4** | Secondary outputs (checklist, flowchart, quiz), SOP library, version history | Complete |
| **Phase 5** | Export system (DOCX/PDF/Markdown/Checklist-PDF), share links, onboarding paths | Complete |
| **Phase 6** | Stripe billing, analytics dashboard, document parsers, gap analysis, usage metering | Complete |
| **Phase 7** | Admin dashboard (KPIs, org/user management, revenue, usage, system health, audit log) | Complete |

---

## 3. Complete Route Map (67 routes)

### Public Routes (no auth required)
| Route | Type | Description |
|-------|------|-------------|
| `/` | Static | Landing page / marketing |
| `/login` | Static | Login page |
| `/signup` | Static | Signup page |
| `/callback` | Dynamic | Auth callback (Supabase) |
| `/share/[shareId]` | Dynamic | Public read-only SOP view |

### Dashboard Routes (auth required)
| Route | Description |
|-------|-------------|
| `/dashboard` | Home — stats, recent SOPs, activity |
| `/sops` | SOP Library — searchable, filterable, department-grouped |
| `/sops/new` | Input method selector (paste, guided, upload, record) |
| `/sops/new/paste` | Paste text / brain dump input |
| `/sops/new/guided` | Guided 10-question interview |
| `/sops/new/upload` | File upload (audio/video/document) |
| `/sops/new/record` | Audio recorder |
| `/sops/processing/[jobId]` | Real-time processing status |
| `/sops/[id]` | SOP detail view |
| `/sops/[id]/edit` | Structured SOP editor |
| `/sops/[id]/preview` | Print-ready document preview |
| `/sops/[id]/flowchart` | Mermaid flowchart view |
| `/sops/[id]/checklist` | Quick-reference checklist |
| `/sops/[id]/quiz` | Training quiz (take + review modes) |
| `/sops/[id]/history` | Version history + diff |
| `/sops/[id]/export` | Export options (DOCX/PDF/MD/Checklist) |
| `/departments` | Department list |
| `/departments/[id]` | Department detail + SOPs |
| `/onboarding-paths` | Onboarding path list + CRUD |
| `/onboarding-paths/[id]` | Path detail editor |
| `/analytics` | SOP usage analytics |
| `/settings` | Company profile, branding |
| `/settings/billing` | Stripe subscription management |
| `/settings/team` | Team members |
| `/settings/templates` | Document template customization |
| `/onboarding` | Full-screen onboarding wizard (6 steps) |

### Admin Routes (superadmin required)
| Route | Description |
|-------|-------------|
| `/admin` | KPI overview dashboard |
| `/admin/orgs` | Organization list with search/filters |
| `/admin/orgs/[id]` | Organization detail (subscription edit, users, SOPs) |
| `/admin/users` | User list across all organizations |
| `/admin/revenue` | Revenue dashboard (MRR chart, plan distribution) |
| `/admin/usage` | Usage analytics (SOPs/day, input methods, processing stats) |
| `/admin/system` | System health, admin actions, audit log |

### API Routes
| Route | Methods | Description |
|-------|---------|-------------|
| `/api/sops` | GET, POST | List + create SOPs |
| `/api/sops/[id]` | GET, PUT, DELETE | SOP CRUD |
| `/api/sops/[id]/publish` | POST | Status transitions (draft→review→published→archived) |
| `/api/sops/[id]/outputs` | GET, POST | Generate/fetch checklist, flowchart, quiz |
| `/api/sops/[id]/revisions` | GET | Version history |
| `/api/sops/[id]/share` | POST, DELETE | Share link management |
| `/api/sops/[id]/export` | POST | Generate DOCX/PDF/MD/Checklist export |
| `/api/process/identify` | POST | Claude process identification + usage check |
| `/api/process/generate` | POST | Claude SOP generation + usage metering |
| `/api/process/regenerate-section` | POST | Regenerate single SOP section |
| `/api/process/status/[jobId]` | GET | Poll processing job status |
| `/api/transcribe` | POST | STUB — creates job, no Whisper call |
| `/api/transcribe/status/[jobId]` | GET | Poll transcription status |
| `/api/upload` | POST | File upload to Supabase Storage |
| `/api/departments` | GET, POST | Department CRUD |
| `/api/departments/[id]` | GET, PUT, DELETE | Department detail CRUD |
| `/api/onboarding-paths` | GET, POST, PUT, DELETE | Onboarding path CRUD |
| `/api/analytics` | GET | Analytics data aggregation |
| `/api/gap-analysis` | POST | Document gap analysis via Claude |
| `/api/parse-document` | POST | Server-side document parsing |
| `/api/stripe/checkout` | POST | Create Stripe Checkout session |
| `/api/stripe/portal` | POST | Create Stripe Customer Portal session |
| `/api/webhooks/stripe` | POST | Stripe webhook handler |
| `/api/admin/orgs` | GET | List all organizations (admin) |
| `/api/admin/orgs/[id]` | GET, PUT | Org detail + subscription management (admin) |
| `/api/admin/users` | GET | List all users across orgs (admin) |
| `/api/admin/revenue` | GET | Revenue metrics (admin) |
| `/api/admin/usage` | GET | Usage analytics (admin) |
| `/api/admin/system` | GET, POST | System health + admin actions (admin) |

---

## 4. Database Schema (12 tables)

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `organizations` | Org entity with billing | `id`, `name`, `industry`, `subscription_plan`, `subscription_status`, `sops_used_this_month`, `stripe_customer_id` |
| `user_profiles` | Users linked to auth.users | `id` (FK), `org_id`, `full_name`, `role` (admin/editor/viewer), `is_superadmin` |
| `departments` | SOP organization | `id`, `org_id`, `name`, `color`, `icon` |
| `sops` | Core SOP entity | `id`, `org_id`, `title`, `status` (draft/review/published/archived), `content` (JSONB), `raw_input_type`, `share_id` |
| `sop_outputs` | Checklist/flowchart/quiz | `id`, `sop_id`, `output_type`, `content` (JSONB) |
| `sop_revisions` | Version history | `id`, `sop_id`, `version`, `content_snapshot` (JSONB), `change_summary` |
| `processing_jobs` | Async job tracking | `id`, `sop_id`, `job_type`, `status` (queued/processing/completed/failed), `progress` |
| `onboarding_paths` | Training sequences | `id`, `org_id`, `name`, `sop_sequence` (JSONB) |
| `sop_views` | View analytics | `id`, `sop_id`, `viewer_id`, `share_link` (bool) |
| `quiz_attempts` | Quiz score tracking | `id`, `sop_output_id`, `user_id`, `score_percent`, `answers` (JSONB) |
| `admin_audit_log` | Admin action logging | `id`, `admin_user_id`, `action`, `target_type`, `target_id`, `metadata` |

All tables have RLS enabled. Users see only their own org's data. Superadmin has SELECT bypass.

---

## 5. Key Architecture Patterns

### Auth Flow
1. Middleware (`src/middleware.ts`) intercepts all routes
2. Public routes (`/`, `/login`, `/signup`, `/callback`, `/share/*`) bypass auth
3. Unauthenticated users → redirect to `/login?redirectTo=...`
4. Admin routes (`/admin/*`) → additional superadmin check in `(admin)/layout.tsx` server component
5. All API routes verify auth via `supabase.auth.getUser()` + profile lookup

### Superadmin Gate
- `user_profiles.is_superadmin` boolean field
- Middleware allows through to `/admin/*` but notes superadmin check happens in layout
- `(admin)/layout.tsx` is a server component that fetches profile and redirects to `/dashboard` if not superadmin
- Every admin API route independently verifies `is_superadmin === true`

### API Route Pattern
```typescript
// Standard auth pattern used in all API routes:
const supabase = await getSupabaseServerClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
const { data: profile } = await supabase.from('user_profiles').select('org_id').eq('id', user.id).single()
if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 400 })
```

### Admin API Pattern (extends standard with superadmin + admin client)
```typescript
// Admin routes additionally check:
if (!profile?.is_superadmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
const adminClient = getSupabaseAdminClient() // service role client for cross-org queries
// Log all actions:
await adminClient.from('admin_audit_log').insert({ admin_user_id, action, ... })
```

### Next.js 16 Route Params
```typescript
// Params are Promises in Next.js 16 — must await
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
}
```

### Styling
- CSS custom properties: `text-[var(--text-primary)]`, `bg-[var(--bg-secondary)]`, etc.
- Brand color: Emerald (`brand-50` through `brand-950`)
- Dark mode: `.dark` class on `<html>`, toggled via ThemeToggle component
- Recharts dark mode: MutationObserver on `document.documentElement.classList`

### Supabase Clients
- `createBrowserClient()` — client components (singleton)
- `getSupabaseServerClient()` — server components + API routes (per-request, uses cookies)
- `getSupabaseAdminClient()` — service role, cross-org queries (admin only, untyped — needs `as never` casts)

---

## 6. Complete File Structure (Post-Phase 7)

```
src/
├── app/
│   ├── layout.tsx                           # Root layout
│   ├── page.tsx                             # Landing page
│   ├── globals.css                          # Tailwind theme + CSS vars
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── callback/route.ts
│   ├── onboarding/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx                       # Dashboard shell (auth check)
│   │   ├── dashboard/page.tsx
│   │   ├── sops/
│   │   │   ├── page.tsx                     # SOP Library
│   │   │   ├── new/page.tsx                 # Input method selector
│   │   │   ├── new/guided/page.tsx
│   │   │   ├── new/paste/page.tsx
│   │   │   ├── new/upload/page.tsx
│   │   │   ├── new/record/page.tsx
│   │   │   ├── processing/[jobId]/page.tsx
│   │   │   ├── [id]/page.tsx               # SOP detail
│   │   │   ├── [id]/edit/page.tsx          # SOP editor
│   │   │   ├── [id]/preview/page.tsx
│   │   │   ├── [id]/flowchart/page.tsx
│   │   │   ├── [id]/checklist/page.tsx
│   │   │   ├── [id]/quiz/page.tsx
│   │   │   ├── [id]/history/page.tsx
│   │   │   └── [id]/export/page.tsx
│   │   ├── departments/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── onboarding-paths/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── analytics/page.tsx
│   │   └── settings/
│   │       ├── page.tsx
│   │       ├── billing/page.tsx
│   │       ├── team/page.tsx
│   │       └── templates/page.tsx
│   ├── (admin)/                             # Phase 7
│   │   ├── layout.tsx                       # Server component — superadmin gate
│   │   └── admin/
│   │       ├── page.tsx                     # KPI overview
│   │       ├── orgs/
│   │       │   ├── page.tsx                 # Org list
│   │       │   └── [id]/page.tsx            # Org detail
│   │       ├── users/page.tsx
│   │       ├── revenue/page.tsx
│   │       ├── usage/page.tsx
│   │       └── system/page.tsx
│   ├── share/
│   │   └── [shareId]/
│   │       ├── page.tsx
│   │       └── ShareSOPView.tsx
│   └── api/
│       ├── sops/
│       │   ├── route.ts
│       │   └── [id]/ (route, publish, outputs, revisions, share, export)
│       ├── process/ (identify, generate, regenerate-section, status/[jobId])
│       ├── transcribe/ (route, status/[jobId])
│       ├── upload/route.ts
│       ├── departments/ (route, [id]/route)
│       ├── onboarding-paths/route.ts
│       ├── analytics/route.ts
│       ├── gap-analysis/route.ts
│       ├── parse-document/route.ts
│       ├── stripe/ (checkout, portal)
│       ├── webhooks/stripe/route.ts
│       └── admin/                           # Phase 7
│           ├── orgs/ (route, [id]/route)
│           ├── users/route.ts
│           ├── revenue/route.ts
│           ├── usage/route.ts
│           └── system/route.ts
├── components/
│   ├── ui/ (23 components: Avatar, Badge, Button, Card, ConfirmDialog, DataTable, Dropdown, EmptyState, FileUpload, Input, Modal, ProgressBar, SearchInput, Select, Skeleton, StatCard, Stepper, Tabs, Textarea, ThemeToggle, Toast, ToastContainer, Tooltip)
│   ├── layout/ (Sidebar, Header, MobileNav, DashboardShell, AdminSidebar, AdminHeader, AdminShell)
│   ├── input/ (InputMethodSelector, AudioRecorder, FileUploader, GuidedInterviewForm, GuidedQuestionCard, TextPasteInput, ExistingDocAnalyzer)
│   ├── sops/ (SOPCard, SOPStatusBadge, SOPPreview, FlowchartView, ChecklistView, QuizView, VersionHistory, ShareDialog, ProcessingStatus, ProcessSelector, editor/*)
│   ├── onboarding/ (OnboardingWizard + step components)
│   ├── departments/ (DepartmentDetailClient)
│   ├── onboarding-paths/ (PathBuilder)
│   ├── billing/ (UpgradeModal)
│   ├── admin/ (AdminKPIGrid, RevenueChart, UsageChart, SystemHealthCard)  # Phase 7
│   └── providers/ (ThemeScript, ToastProvider)
├── lib/
│   ├── supabase/ (client, server, admin)
│   ├── claude/ (client, prompts, identify-processes, generate-sop, generate-checklist, generate-quiz, generate-flowchart, gap-analysis)
│   ├── stripe/ (client, plans, helpers)
│   ├── documents/ (parse-docx, parse-pdf, parse-markdown)
│   ├── export/ (docx, pdf, markdown, checklist-pdf)
│   └── utils/ (cn, constants, document-id, format-duration, share-id)
├── hooks/ (useUser, useToast, useTheme, useDebounce, useJobStatus)
├── types/ (database.ts, sop.ts, processing.ts)
└── middleware.ts
```

---

## 7. Comprehensive Testing Checklist

### A. Build & Compilation
- [ ] `npx next build` passes with 0 TypeScript errors
- [ ] `npx next build` passes with 0 ESLint errors
- [ ] All 67 routes compile successfully
- [ ] No unused imports or dead code warnings

### B. Authentication & Authorization
- [ ] `/login` page renders correctly
- [ ] `/signup` page renders correctly
- [ ] Unauthenticated access to `/dashboard` redirects to `/login`
- [ ] Unauthenticated access to `/admin` redirects to `/login`
- [ ] Authenticated non-superadmin accessing `/admin` redirects to `/dashboard`
- [ ] All API routes return 401 for unauthenticated requests
- [ ] All admin API routes return 403 for non-superadmin users
- [ ] Auth callback (`/callback`) handles Supabase redirect correctly
- [ ] Public routes (`/`, `/login`, `/signup`, `/share/*`) are accessible without auth

### C. Onboarding
- [ ] New user → onboarding wizard renders all 6 steps
- [ ] Company setup step saves org details
- [ ] Branding step saves logo/colors
- [ ] Department suggestions load based on industry
- [ ] Onboarding checklist appears and tracks completion

### D. Dashboard
- [ ] `/dashboard` shows stats, recent SOPs, activity
- [ ] Empty state displays with CTA when no SOPs exist
- [ ] Loading skeletons show while data loads
- [ ] Dark mode renders correctly

### E. Input Methods
- [ ] `/sops/new` shows 4 input method cards
- [ ] **Paste text** (`/sops/new/paste`): accepts text, submits to process
- [ ] **Guided interview** (`/sops/new/guided`): 10 questions, progress bar, save/resume
- [ ] **File upload** (`/sops/new/upload`): drag-and-drop, format validation, DOCX/PDF parsed server-side
- [ ] **Audio recorder** (`/sops/new/record`): shows "coming soon" (transcription not wired)
- [ ] Processing status (`/sops/processing/[jobId]`): real-time progress display

### F. SOP Generation (requires ANTHROPIC_API_KEY)
- [ ] Process identification returns valid processes from text input
- [ ] Multi-process detection shows selection UI
- [ ] Full SOP generation produces structured JSON
- [ ] Generated SOP saves as draft
- [ ] Usage metering increments `sops_used_this_month`
- [ ] SOP limit enforcement works (403 when over limit)

### G. SOP Editor
- [ ] `/sops/[id]/edit`: section navigator, step list, editor panel
- [ ] Steps are drag-and-drop reorderable
- [ ] Each step edits: instruction, role, tool, timing, quality check, notes
- [ ] Decision points show editable branches
- [ ] Regenerate section calls Claude API
- [ ] `[CLARIFICATION NEEDED]` flags display as yellow callouts
- [ ] Auto-save works
- [ ] Status workflow: Draft → Review → Published → Archived
- [ ] Version created on Publish

### H. SOP Library
- [ ] `/sops`: search works (full-text)
- [ ] Filter by department, status, tags
- [ ] Sort by updated, title, views, status
- [ ] SOP cards show title, status badge, version, view count
- [ ] Empty state shows when no SOPs exist

### I. Secondary Outputs
- [ ] **Checklist** (`/sops/[id]/checklist`): generates, displays checkable items
- [ ] **Flowchart** (`/sops/[id]/flowchart`): Mermaid renders SVG, pan+zoom works
- [ ] **Quiz** (`/sops/[id]/quiz`): take mode with scoring, review mode with answers
- [ ] Quiz attempts save to database

### J. Export System
- [ ] **DOCX export**: generates with cover page, ToC, branding
- [ ] **PDF export**: generates print-ready document
- [ ] **Markdown export**: clean, importable format
- [ ] **Checklist PDF**: single page with checkboxes
- [ ] Export options page (`/sops/[id]/export`) renders all options

### K. Share Links
- [ ] Create share link for published SOP → unique URL
- [ ] `/share/[shareId]` renders public read-only view
- [ ] Share links only work for published SOPs
- [ ] Delete share link removes access

### L. Departments
- [ ] Department CRUD (create, read, update, delete)
- [ ] Department detail page shows SOPs in that department
- [ ] Color and icon customization works

### M. Onboarding Paths
- [ ] Path CRUD works
- [ ] Drag-and-drop SOP sequencer
- [ ] Estimated minutes and required flag per SOP

### N. Version History
- [ ] `/sops/[id]/history` shows revision timeline
- [ ] Each version has change summary and timestamp
- [ ] Diff view between versions

### O. Analytics (Phase 6)
- [ ] `/analytics` shows 4 KPI StatCards
- [ ] Bar chart: SOPs by status
- [ ] Pie chart: department coverage
- [ ] Area chart: views over 30 days
- [ ] Top viewed SOPs list
- [ ] Dark mode compatible charts

### P. Billing (Phase 6)
- [ ] `/settings/billing` shows current plan with usage
- [ ] Plan comparison grid (free/starter/growth/enterprise)
- [ ] Upgrade button → Stripe Checkout redirect
- [ ] Manage Billing → Stripe Customer Portal (if customer exists)
- [ ] Stripe webhook handler processes 5 event types correctly
- [ ] Usage metering enforces SOP limits

### Q. Gap Analysis (Phase 6)
- [ ] Upload existing document for analysis
- [ ] Claude returns gap analysis with scores
- [ ] Supported formats: DOCX, PDF, MD, TXT

### R. Admin Dashboard (Phase 7)
- [ ] **Layout**: Admin sidebar with 7 nav items, collapsible
- [ ] **Auth**: Non-superadmin → redirect to `/dashboard`
- [ ] **Overview** (`/admin`): 8 KPI cards (MRR, Active Orgs, SOPs This Month, Total Users, Conversion Rate, Avg SOPs/Org, Total SOPs, Paid Orgs) + RevenueChart
- [ ] **Organizations** (`/admin/orgs`): search, plan filter, status filter, DataTable with sortable columns, row click → detail
- [ ] **Org Detail** (`/admin/orgs/[id]`): quick stats, subscription plan/status editing with Save, team members with initials, SOP status breakdown, recent processing jobs
- [ ] **Users** (`/admin/users`): search, role filter, DataTable with avatar initials, role badges, org name/plan
- [ ] **Revenue** (`/admin/revenue`): MRR/ARR/conversion KPIs + MRR area chart + plan distribution pie chart
- [ ] **Usage** (`/admin/usage`): SOPs/day bar chart + input method pie chart + processing stats (success rate, failed jobs, avg time) + department popularity
- [ ] **System** (`/admin/system`): DB health indicator (green/yellow/red), entity counts, failed jobs list, reset usage counters action (with confirm), audit log viewer
- [ ] **Audit logging**: All admin API calls logged to `admin_audit_log`
- [ ] **Empty data handling**: PieCharts show "No data" message instead of crashing
- [ ] **Initials handling**: Empty names display "U" fallback, not crash
- [ ] **Dark mode**: All admin pages theme-aware
- [ ] **Loading states**: Skeleton placeholders on all admin pages

### S. UI & Design System
- [ ] Dark mode toggle works + persists across sessions
- [ ] All pages render correctly in light mode
- [ ] All pages render correctly in dark mode
- [ ] Mobile responsive: all pages usable at 320px+
- [ ] Desktop: all pages usable at 1280px+
- [ ] Loading skeletons on every data-fetching page
- [ ] Empty states on every list page with working CTAs
- [ ] Toast notifications for success/error actions
- [ ] Confirm dialogs for destructive actions (delete, archive, publish)
- [ ] Focus rings and keyboard navigability

### T. Security
- [ ] RLS verified: users cannot see other org's data
- [ ] Share links only expose published SOPs
- [ ] Admin routes fully gated (middleware + layout + API)
- [ ] No data leaks between organizations
- [ ] File upload validates types before processing
- [ ] 50MB file size limit on document parsing endpoints

---

## 8. Known Issues & Technical Debt

| Issue | Severity | Notes |
|-------|----------|-------|
| Audio transcription not wired | Medium | Record page shows "coming soon", `/api/transcribe` is stubbed (no Whisper call) |
| No background workers | Medium | Claude calls run synchronously in API routes (can timeout for long inputs) |
| Middleware deprecation warning | Low | Next.js 16 suggests "proxy" instead of "middleware" |
| Export caching not implemented | Low | Exports generated on-demand each time; `sops.docx_url`/`pdf_url` columns unused |
| PDF export uses browser print | Low | No true server-side PDF generation (Puppeteer not integrated) |
| `sop_outputs.file_url` unused | Low | Column exists but nothing writes to it |

---

## 9. Key File References

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Full project spec (948 lines) — prompts, architecture, all phases, testing checklist |
| `src/types/database.ts` | All DB table TypeScript types |
| `src/types/sop.ts` | SOP-specific types (ChecklistOutput, QuizOutput, FlowchartOutput) |
| `src/lib/stripe/plans.ts` | Plan configs + limit helpers |
| `src/lib/supabase/admin.ts` | Service role admin client |
| `src/lib/supabase/server.ts` | Per-request server client |
| `src/lib/claude/prompts.ts` | All Claude prompt templates |
| `src/middleware.ts` | Auth middleware with public route allowlist |
| `src/app/(admin)/layout.tsx` | Superadmin gate (server component) |
| `src/components/ui/DataTable.tsx` | Generic sortable/paginated table |
| `src/components/ui/StatCard.tsx` | KPI card with trend indicator |

---

## 10. Build & Run Commands

```bash
npm run dev         # Development server (http://localhost:3000)
npx next build      # TypeScript check + production build
npm run lint        # ESLint check
```

**Path Alias:** `@/*` → `./src/*` (in `tsconfig.json`)

**Windows Notes:**
- Use forward slashes in `find` commands: `"C:/Users/..."`
- Backslash at end of path in `ls` causes bash parse errors on Git Bash

---

## 11. Stripe Billing Plans

| Plan | Price | SOPs/month | Team Members | Audio Minutes |
|------|-------|------------|--------------|---------------|
| Free | $0 | 2 | 1 | 0 |
| Starter | $49 | 5 | 1 | 30 |
| Growth | $149 | 25 | 10 | 120 |
| Enterprise | $399 | Unlimited | Unlimited | Unlimited |

---

## 12. Testing Priority Order

1. **Build verification** — `npx next build` must pass clean
2. **Auth flow** — Login, signup, middleware redirects, superadmin gate
3. **Core pipeline** — Paste text → process identification → SOP generation → editor
4. **Library & navigation** — SOP list, department grouping, search/filter
5. **Secondary outputs** — Checklist, flowchart, quiz generation and viewing
6. **Export system** — DOCX, PDF, Markdown, checklist export
7. **Billing** — Stripe checkout, usage metering, plan limits
8. **Admin dashboard** — All 7 admin pages, KPIs, CRUD operations
9. **UI polish** — Dark mode, responsive, loading states, empty states
10. **Security** — RLS, share link restrictions, admin access control
