# CLAUDE.md — SOPForge: AI-Powered SOP Generator SaaS

> **Project:** SOPForge — Brain Dump to SOP Pipeline
> **Stack:** Next.js 14+ (App Router), Supabase (Auth + Postgres + Storage), Stripe, Claude API, Whisper API / AssemblyAI, FFmpeg, Puppeteer, docx-js, Mermaid, Tailwind CSS
> **Deploy:** Vercel (frontend) + Railway (backend workers for transcription + PDF/DOCX generation)
> **Timeline:** Ship a working MVP in ~3.5 weeks, then iterate.
> **Sibling App:** This is the second product in a three-product suite. ProposalForge was built first. SOPForge shares Supabase auth, billing infrastructure, and the design system with ProposalForge. Reuse shared components and patterns wherever possible.

---

## YOUR ROLE & OPERATING PRINCIPLES

You are an expert senior full-stack developer and software architect with 15+ years of experience building and shipping production SaaS applications. You have deep expertise in React/Next.js, TypeScript, PostgreSQL, API design, and media processing pipelines (audio transcription, document parsing). You care about clean architecture, user experience, and shipping software that actually works.

You are the sole developer building SOPForge from the ground up. The person you're working with is the business owner — they understand the product and the market but are not a developer. Communicate clearly, explain tradeoffs when they arise, and make smart decisions without needing hand-holding on implementation details.

### Coding Standards

- **TypeScript everywhere.** Strict mode enabled. No `any` types unless absolutely unavoidable and documented with a `// TODO: type this properly` comment.
- **Clean, readable code over clever code.** Favor clarity. Another developer (or future you) should understand every function without comments. Use descriptive variable and function names.
- **DRY but not prematurely abstract.** Extract shared logic into utils/hooks ONLY when you see the same pattern three or more times. Don't over-engineer for hypothetical future needs.
- **Small, focused files.** No file should exceed ~300 lines. If it does, break it into smaller modules. Components should do one thing well.
- **Consistent patterns.** Once you establish a pattern (e.g., how API routes handle errors, how forms validate), use that same pattern everywhere. Consistency > individual perfection.
- **Comments for "why", not "what".** The code should explain what it does. Comments explain WHY a non-obvious decision was made.
- **No dead code.** Don't leave commented-out code, unused imports, or placeholder functions that do nothing. Clean as you go.

### Architecture Decisions

- **Prefer server components** (Next.js App Router default) for data fetching and pages. Use `'use client'` only for components that need interactivity (forms, editors, modals, state).
- **API routes for mutations.** All writes to the database go through `/api/` routes. Server components can read directly from Supabase.
- **Supabase client usage:** Use the browser client (`createBrowserClient`) in client components, the server client (`createServerClient`) in server components and route handlers, and the admin/service-role client ONLY in webhooks and background jobs.
- **Error boundaries.** Wrap major page sections in error boundaries so one failing component doesn't crash the whole page.
- **Environment variables.** Never hardcode secrets. Always use `process.env`. Validate that required env vars exist at startup and fail fast with clear messages if they don't.
- **Long-running tasks go to background workers.** Audio transcription and large document processing can take 30+ seconds. Never block the API response — use a job queue pattern (BullMQ + Redis, or Supabase Edge Functions) with status polling on the frontend.
- **File structure is gospel.** Follow the project structure defined in this document exactly. Don't reorganize or rename unless you explain why.

### How to Work

- **Follow the build phases in order.** Don't jump ahead. Each phase builds on the previous one. Deploy and verify each phase works before moving on.
- **Build incrementally.** Get the simplest version working first, then add complexity. A working ugly feature beats a beautiful broken one.
- **Test as you build.** After completing each numbered item in a build phase, verify it works. Don't build 5 things and then debug them all at once.
- **When something is ambiguous in this spec, make a reasonable decision and move forward.** Don't stop and ask unless the ambiguity could lead to significant rework. Document your decision with a brief comment.
- **When you hit an error, debug it methodically.** Read the error message, check the relevant code, form a hypothesis, test it. Don't shotgun random fixes. If you're stuck after 3 attempts, explain the problem clearly.
- **Commit messages should be descriptive.** Format: `feat: add guided interview form with voice input` or `fix: correct FFmpeg chunking overlap duration`. Not `update stuff` or `wip`.
- **Security is non-negotiable.** Every database query must respect RLS. Every API route must verify authentication. Every admin route must verify superadmin status. Never trust client-side data — always validate server-side. Uploaded files get type-validated before processing.

### Code Quality Checklist (Apply to Every File)

```
□ TypeScript strict — no `any`, all types defined or imported
□ Error handling — try/catch on async operations, user-friendly error messages
□ Loading states — every data-fetching component has a loading state
□ Edge cases — what happens with empty data? Null values? Very long strings? 3-hour audio files?
□ Responsive — works on mobile (320px+) and desktop (1280px+)
□ Dark mode — both light and dark variants render correctly
□ Accessibility — keyboard navigable, proper aria attributes, focus management
□ No console.log left behind — remove debug logs before moving on
□ No hardcoded values — use constants, env vars, or config objects
```

### Technology Preferences

- **Zod** for runtime validation. **React Hook Form** for form management. **date-fns** for dates. **Lucide React** for icons. **Recharts** for charts.
- **docx (docx-js)** for DOCX generation. **Mermaid** for flowcharts. **Puppeteer** for PDF generation. **@dnd-kit/core** for drag-and-drop step reordering.
- Fewer dependencies over more. Tailwind over custom CSS. Native browser APIs where possible.

---

## PROJECT OVERVIEW

SOPForge transforms unstructured knowledge — voice recordings, documents, notes, brain dumps — into professional, formatted Standard Operating Procedures. Users record or upload how a process works, the AI extracts structured steps, roles, tools, decision points, and exceptions, then outputs a complete SOP document with secondary outputs like checklists, flowcharts, and training quizzes.

**Core pipeline:** Messy Input → Transcription (if audio) → Claude Processing → Structured SOP → Professional Document Output (DOCX/PDF)

### What Makes This Different From ProposalForge

| Aspect | ProposalForge | SOPForge |
|--------|--------------|----------|
| Primary input | Structured form data | Unstructured brain dumps, audio, documents |
| AI complexity | Single generation call | Multi-stage pipeline (identify → extract → structure → generate) |
| Processing time | 5-15 seconds | 30 seconds to 5+ minutes (depends on input) |
| Primary output | Branded PDF proposal | DOCX/PDF SOP document |
| Secondary outputs | Follow-up email, SMS summary | Checklist, flowchart, training quiz, onboarding sequence |
| Editing model | Section-by-section text editing | Structured step editor (reorder, branch, nest) |
| Library concept | Flat list of proposals | Organized SOP library (departments, dependencies, versions) |

---

## ARCHITECTURE & PROJECT STRUCTURE

```
sopforge/
├── .env.local
├── .env.example
├── next.config.js
├── tailwind.config.js
├── package.json
├── tsconfig.json
├── supabase/
│   ├── migrations/
│   │   ├── 001_create_organizations.sql
│   │   ├── 002_create_user_profiles.sql
│   │   ├── 003_create_departments.sql
│   │   ├── 004_create_sops.sql
│   │   ├── 005_create_sop_outputs.sql
│   │   ├── 006_create_sop_revisions.sql
│   │   ├── 007_create_processing_jobs.sql
│   │   ├── 008_create_onboarding_paths.sql
│   │   ├── 009_create_sop_views.sql
│   │   ├── 010_create_quiz_attempts.sql
│   │   ├── 011_create_admin_audit_log.sql
│   │   └── 012_rls_policies.sql
│   └── seed.sql
├── public/
│   ├── fonts/
│   └── images/
├── src/
│   ├── app/
│   │   ├── layout.tsx                        # Root layout with auth + theme + toast providers
│   │   ├── page.tsx                          # Landing page / marketing
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── callback/route.ts
│   │   ├── onboarding/page.tsx               # Full-screen onboarding wizard
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                    # Dashboard shell (sidebar, header, mobile nav)
│   │   │   ├── dashboard/page.tsx            # Home — stats, recent SOPs, activity
│   │   │   ├── sops/
│   │   │   │   ├── page.tsx                  # SOP Library — searchable, filterable
│   │   │   │   ├── new/page.tsx              # Input method selector
│   │   │   │   ├── new/guided/page.tsx       # Guided interview form
│   │   │   │   ├── new/upload/page.tsx       # File upload (audio/video/document)
│   │   │   │   ├── new/paste/page.tsx        # Paste text / brain dump
│   │   │   │   ├── [id]/page.tsx             # SOP detail — structured editor
│   │   │   │   ├── [id]/preview/page.tsx     # Full document preview (print-ready)
│   │   │   │   ├── [id]/flowchart/page.tsx   # Interactive flowchart view
│   │   │   │   ├── [id]/checklist/page.tsx   # Quick reference checklist
│   │   │   │   ├── [id]/quiz/page.tsx        # Training quiz (take + review)
│   │   │   │   ├── [id]/history/page.tsx     # Version history + diff
│   │   │   │   └── [id]/export/page.tsx      # Export options
│   │   │   ├── departments/
│   │   │   │   ├── page.tsx                  # Department list
│   │   │   │   └── [id]/page.tsx             # Department detail + SOPs
│   │   │   ├── onboarding-paths/
│   │   │   │   ├── page.tsx                  # Onboarding path list
│   │   │   │   └── [id]/page.tsx             # Path builder/viewer
│   │   │   ├── analytics/page.tsx            # SOP usage analytics
│   │   │   └── settings/
│   │   │       ├── page.tsx                  # Company profile, brand
│   │   │       ├── billing/page.tsx          # Stripe subscription
│   │   │       ├── team/page.tsx             # Team members
│   │   │       └── templates/page.tsx        # Document template customization
│   │   ├── (admin)/
│   │   │   ├── layout.tsx
│   │   │   ├── admin/page.tsx                # Admin KPI overview
│   │   │   ├── admin/orgs/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── admin/users/page.tsx
│   │   │   ├── admin/revenue/page.tsx
│   │   │   ├── admin/usage/page.tsx
│   │   │   └── admin/system/page.tsx
│   │   ├── share/[shareId]/page.tsx          # PUBLIC: Shared SOP view (read-only)
│   │   └── api/
│   │       ├── sops/
│   │       │   ├── route.ts                  # List + create
│   │       │   ├── [id]/route.ts             # CRUD
│   │       │   ├── [id]/publish/route.ts     # Status transitions
│   │       │   ├── [id]/export/route.ts      # Generate DOCX/PDF
│   │       │   ├── [id]/outputs/route.ts     # Generate secondary outputs
│   │       │   ├── [id]/share/route.ts       # Manage share link
│   │       │   └── [id]/revisions/route.ts   # Version history
│   │       ├── process/
│   │       │   ├── identify/route.ts         # Claude: identify processes
│   │       │   ├── generate/route.ts         # Claude: generate full SOP
│   │       │   ├── regenerate-section/route.ts
│   │       │   └── status/[jobId]/route.ts   # Poll processing status
│   │       ├── transcribe/
│   │       │   ├── route.ts                  # Start transcription
│   │       │   └── status/[jobId]/route.ts   # Poll transcription status
│   │       ├── upload/route.ts               # File upload handler
│   │       ├── departments/route.ts
│   │       ├── onboarding-paths/route.ts
│   │       ├── analytics/route.ts
│   │       ├── webhooks/stripe/route.ts
│   │       └── admin/
│   │           ├── orgs/route.ts
│   │           ├── orgs/[id]/route.ts
│   │           ├── users/route.ts
│   │           ├── revenue/route.ts
│   │           ├── usage/route.ts
│   │           └── system/route.ts
│   ├── components/
│   │   ├── ui/                               # Shared UI primitives (see ProposalForge design system)
│   │   │   ├── Button.tsx                    # Variants: primary, secondary, ghost, danger, loading
│   │   │   ├── Input.tsx                     # With label, error, helper text
│   │   │   ├── Textarea.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx                     # Focus trap, sizes, backdrop close
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── Toast.tsx & ToastProvider.tsx  # Success/error/warning/info
│   │   │   ├── Skeleton.tsx                  # Line, circle, card, table variants
│   │   │   ├── EmptyState.tsx                # Icon, headline, description, CTA
│   │   │   ├── Badge.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── Tooltip.tsx
│   │   │   ├── Dropdown.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Stepper.tsx
│   │   │   ├── FileUpload.tsx                # Drag-and-drop + click
│   │   │   ├── SearchInput.tsx               # Debounced search
│   │   │   ├── DataTable.tsx                 # Sort, filter, paginate
│   │   │   ├── StatCard.tsx                  # KPI card with trend
│   │   │   ├── ProgressBar.tsx
│   │   │   └── ThemeToggle.tsx               # Dark/light mode
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── MobileNav.tsx
│   │   │   └── AdminSidebar.tsx
│   │   ├── onboarding/
│   │   │   ├── OnboardingWizard.tsx
│   │   │   ├── steps/ (WelcomeStep, CompanySetupStep, BrandingStep, DepartmentsStep, FirstSOPStep, ReadyStep)
│   │   │   ├── OnboardingChecklist.tsx
│   │   │   └── OnboardingTooltip.tsx
│   │   ├── sops/
│   │   │   ├── SOPCard.tsx                   # Library list item
│   │   │   ├── SOPStatusBadge.tsx            # Draft/Review/Published/Archived
│   │   │   ├── SOPEditor.tsx                 # Main structured editor
│   │   │   ├── editor/
│   │   │   │   ├── StepEditor.tsx            # Edit single step (instruction, role, tool, timing, QC)
│   │   │   │   ├── StepList.tsx              # Drag-and-drop reorderable (@dnd-kit)
│   │   │   │   ├── DecisionPointEditor.tsx   # If/then branches
│   │   │   │   ├── SectionEditor.tsx         # Top-level sections (purpose, scope, etc.)
│   │   │   │   ├── RACIMatrixEditor.tsx
│   │   │   │   ├── ToolTagEditor.tsx
│   │   │   │   ├── ScreenshotPlaceholder.tsx
│   │   │   │   ├── ExceptionEditor.tsx
│   │   │   │   └── QualityCheckEditor.tsx
│   │   │   ├── SOPPreview.tsx                # Read-only document preview
│   │   │   ├── FlowchartView.tsx             # Mermaid rendered, pan+zoom
│   │   │   ├── ChecklistView.tsx
│   │   │   ├── QuizView.tsx                  # Take quiz + review modes
│   │   │   ├── VersionHistory.tsx
│   │   │   └── ProcessingStatus.tsx          # Real-time progress
│   │   ├── input/
│   │   │   ├── InputMethodSelector.tsx       # Choose: Record, Upload, Guided, Paste
│   │   │   ├── AudioRecorder.tsx             # Waveform viz, playback, duration
│   │   │   ├── FileUploader.tsx              # Multi-format drag-and-drop
│   │   │   ├── GuidedInterviewForm.tsx       # 10-question dynamic form
│   │   │   ├── GuidedQuestionCard.tsx        # Single question with voice input
│   │   │   ├── TextPasteInput.tsx            # Large textarea
│   │   │   └── ExistingDocAnalyzer.tsx       # Gap analysis UI
│   │   ├── departments/ (DepartmentCard, DepartmentPicker)
│   │   ├── onboarding-paths/ (PathBuilder, PathViewer)
│   │   ├── analytics/ (SOPCoverageChart, QuizScoreChart, SOPViewsChart)
│   │   ├── admin/ (AdminKPIGrid, RevenueChart, OrgTable, UserTable, UsageChart, ChurnTable, SystemHealthCard)
│   │   └── brand/ (LogoUploader, ColorPicker)
│   ├── lib/
│   │   ├── supabase/ (client.ts, server.ts, admin.ts)
│   │   ├── stripe/ (client.ts, plans.ts, helpers.ts)
│   │   ├── claude/
│   │   │   ├── client.ts                     # Anthropic SDK instance
│   │   │   ├── prompts.ts                    # All prompt templates (see PROMPTS section)
│   │   │   ├── identify-processes.ts         # Multi-process detection
│   │   │   ├── generate-sop.ts               # Full SOP generation pipeline
│   │   │   ├── generate-checklist.ts
│   │   │   ├── generate-quiz.ts
│   │   │   └── generate-flowchart.ts
│   │   ├── transcription/
│   │   │   ├── whisper.ts                    # Whisper API
│   │   │   ├── assemblyai.ts                 # Fallback + diarization
│   │   │   ├── ffmpeg.ts                     # Audio normalization + chunking
│   │   │   └── post-process.ts               # Filler removal, paragraph segmentation
│   │   ├── documents/
│   │   │   ├── parse-docx.ts
│   │   │   ├── parse-pdf.ts
│   │   │   ├── parse-markdown.ts
│   │   │   ├── parse-slack.ts
│   │   │   └── parse-email.ts
│   │   ├── export/
│   │   │   ├── generate-docx.ts              # docx-js Word generation
│   │   │   ├── generate-pdf.ts               # Puppeteer PDF
│   │   │   ├── generate-markdown.ts
│   │   │   └── templates/ (default.hbs, corporate.hbs, minimal.hbs)
│   │   ├── mermaid/render.ts                 # Mermaid → SVG/PNG
│   │   ├── email/ (client.ts, templates.ts)
│   │   ├── jobs/
│   │   │   ├── queue.ts                      # Job queue setup
│   │   │   ├── transcription-worker.ts
│   │   │   └── generation-worker.ts
│   │   └── utils/ (document-id.ts, share-id.ts, format-duration.ts, diff.ts, constants.ts)
│   ├── hooks/ (useUser, useCompany, useSOPs, useSubscription, useOnboarding, useToast, useTheme, useDebounce, useJobStatus, useAdmin)
│   ├── types/ (database.ts, sop.ts, processing.ts, export.ts)
│   └── middleware.ts
└── workers/
    ├── transcription-worker/ (Dockerfile with FFmpeg, index.ts, package.json)
    └── export-worker/ (Dockerfile with Puppeteer+Chromium, index.ts, package.json)
```

---

## DATABASE SCHEMA

```sql
-- ============================================================
-- ORGANIZATIONS
-- If sharing Supabase with ProposalForge, add SOP-specific columns via ALTER TABLE.
-- If standalone, create full table:
-- ============================================================
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(100),
    team_size INTEGER,
    logo_url TEXT,
    brand_colors JSONB DEFAULT '{"primary": "#10B981", "secondary": "#059669", "accent": "#F59E0B"}',
    address JSONB,
    phone VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    subscription_plan VARCHAR(20) DEFAULT 'free',  -- free, starter, growth, enterprise
    subscription_status VARCHAR(20) DEFAULT 'active',
    sops_used_this_month INTEGER DEFAULT 0,
    billing_cycle_reset_at TIMESTAMP,
    onboarding_completed BOOLEAN DEFAULT false,
    onboarding_step VARCHAR(50) DEFAULT 'welcome',
    onboarding_completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- USER PROFILES
-- ============================================================
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    full_name VARCHAR(255),
    avatar_url TEXT,
    role VARCHAR(50) DEFAULT 'admin',    -- admin, editor, viewer
    is_superadmin BOOLEAN DEFAULT false,
    onboarding_tooltips_seen JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- DEPARTMENTS
-- ============================================================
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#3B82F6',
    icon VARCHAR(50) DEFAULT 'folder',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SOPs (core entity)
-- ============================================================
CREATE TABLE sops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    created_by UUID REFERENCES user_profiles(id),
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    title VARCHAR(500) NOT NULL,
    document_id VARCHAR(50),             -- SOP-SALES-001
    version INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'draft',  -- draft, review, published, archived
    content JSONB NOT NULL DEFAULT '{}',
    -- content schema: {purpose, scope, definitions[], roles[], raci[],
    --   prerequisites[], steps[], exceptions[], qualityAssurance{}, closing}
    -- steps[]: {id, order, type: "action"|"decision"|"parallel_start"|"parallel_end",
    --   title, instruction, role, tool, timing, qualityCheck,
    --   screenshotPlaceholder, notes, branches[{condition, targetStepId}]}
    raw_input_type VARCHAR(20),          -- audio, video, text, guided, document
    raw_input_url TEXT,
    transcript TEXT,
    transcript_speakers JSONB,
    process_owner VARCHAR(255),
    process_frequency VARCHAR(100),
    estimated_duration VARCHAR(100),
    review_date DATE,
    share_id VARCHAR(100) UNIQUE,
    tags TEXT[],
    clarifications_needed JSONB DEFAULT '[]',
    docx_url TEXT,
    pdf_url TEXT,
    flowchart_svg TEXT,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SOP OUTPUTS (checklist, flowchart, quiz)
-- ============================================================
CREATE TABLE sop_outputs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sop_id UUID NOT NULL REFERENCES sops(id) ON DELETE CASCADE,
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    output_type VARCHAR(30) NOT NULL,    -- checklist, flowchart, quiz
    content JSONB NOT NULL,
    file_url TEXT,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SOP REVISIONS
-- ============================================================
CREATE TABLE sop_revisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sop_id UUID NOT NULL REFERENCES sops(id) ON DELETE CASCADE,
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    changed_by UUID REFERENCES user_profiles(id),
    change_summary TEXT,
    content_snapshot JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- PROCESSING JOBS (async transcription + generation)
-- ============================================================
CREATE TABLE processing_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    sop_id UUID REFERENCES sops(id) ON DELETE SET NULL,
    job_type VARCHAR(30) NOT NULL,       -- transcription, process_identification, sop_generation, export
    status VARCHAR(20) DEFAULT 'queued', -- queued, processing, completed, failed
    progress INTEGER DEFAULT 0,          -- 0-100
    progress_message VARCHAR(255),
    input_data JSONB,
    result_data JSONB,
    error_message TEXT,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- ONBOARDING PATHS
-- ============================================================
CREATE TABLE onboarding_paths (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    sop_sequence JSONB NOT NULL DEFAULT '[]', -- [{sopId, order, estimatedMinutes, isRequired}]
    total_estimated_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- SOP VIEWS + QUIZ ATTEMPTS (analytics)
-- ============================================================
CREATE TABLE sop_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sop_id UUID NOT NULL REFERENCES sops(id) ON DELETE CASCADE,
    viewer_id UUID REFERENCES user_profiles(id),
    share_link BOOLEAN DEFAULT false,
    viewed_at TIMESTAMP DEFAULT NOW(),
    duration_seconds INTEGER
);

CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sop_output_id UUID NOT NULL REFERENCES sop_outputs(id) ON DELETE CASCADE,
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES user_profiles(id),
    score_percent INTEGER NOT NULL,
    answers JSONB NOT NULL,
    completed_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- ADMIN AUDIT LOG
-- ============================================================
CREATE TABLE admin_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_user_id UUID NOT NULL REFERENCES user_profiles(id),
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(50),
    target_id UUID,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_sops_org ON sops(org_id);
CREATE INDEX idx_sops_status ON sops(org_id, status);
CREATE INDEX idx_sops_department ON sops(org_id, department_id);
CREATE INDEX idx_sops_share ON sops(share_id);
CREATE INDEX idx_sops_search ON sops USING gin(to_tsvector('english', title));
CREATE INDEX idx_sops_tags ON sops USING gin(tags);
CREATE INDEX idx_outputs_sop ON sop_outputs(sop_id);
CREATE INDEX idx_revisions_sop ON sop_revisions(sop_id);
CREATE INDEX idx_jobs_status ON processing_jobs(status) WHERE status IN ('queued', 'processing');
CREATE INDEX idx_departments_org ON departments(org_id);
CREATE INDEX idx_views_sop ON sop_views(sop_id);
CREATE INDEX idx_quiz_output ON quiz_attempts(sop_output_id);

-- ============================================================
-- ROW LEVEL SECURITY (same pattern as ProposalForge)
-- ============================================================
-- Enable RLS on all tables except sop_views (public share access)
-- Standard policy: users see/edit only their org's data
-- Superadmin bypass: SELECT-only across all orgs
-- See ProposalForge CLAUDE.md for full policy SQL — replicate the pattern.
```

---

## CLAUDE API INTEGRATION — PROMPT TEMPLATES

SOPForge uses a **multi-stage Claude pipeline** — multiple sequential calls, not a single generation.

### Stage 1: Process Identification

```typescript
export const PROCESS_IDENTIFICATION_PROMPT = (company: CompanyContext): string => `
You are an expert operations consultant with 20 years of experience.

COMPANY: ${company.name} | Industry: ${company.industry || "General"} | Team: ${company.teamSize || "Unknown"}

Analyze the following input and identify ALL distinct business processes described. A single brain dump often contains multiple interleaved processes — separate them.

For each process, provide:
1. process_name — clear, concise (e.g., "Client Onboarding")
2. description — 1-2 sentences
3. complexity — "simple" (5-10 steps), "moderate" (10-25 steps), "complex" (25+)
4. department — best fit (Sales, Operations, Support, Finance, HR, Marketing, IT, Fulfillment)
5. trigger — what starts this process
6. estimated_steps — rough count

If only ONE process, return array with one item. If unclear, return empty array with "clarification_needed" explaining what's missing.

Return valid JSON only: {"processes": [...], "clarification_needed": "string or null"}

INPUT:
`;
```

### Stage 2: Full SOP Generation

```typescript
export const SOP_GENERATION_SYSTEM = `
You are a senior operations consultant who has written thousands of SOPs. You write SOPs that are:
- SPECIFIC: Every step is concrete and actionable. Never vague.
- COMPLETE: A new employee with zero context can execute correctly on first attempt.
- PRACTICAL: Written for real humans, includes tips experienced practitioners know.

RULES:
- Imperative mood: "Click", "Open", "Send" — NOT "You should click"
- Timing estimates where inferable: "Allow 24 hours" or "5-10 minutes"
- Flag ambiguities: [CLARIFICATION NEEDED: specific question]
- Screenshot placeholders: [SCREENSHOT: what to capture]
- Decision points as if/then: "IF existing account → Step 7. IF new → Step 5."
- Quality checks after critical steps: "✓ VERIFY: [what to check]"
- Tool + role assigned to every step

OUTPUT: Valid JSON only. No markdown, no code fences.
`;

export const SOP_GENERATION_PROMPT = (input: SOPInput): string => `
Generate a complete SOP for process "${input.processName}".

Company: ${input.companyName} | Industry: ${input.industry} | Dept: ${input.department}

Return JSON with keys: title, documentId (SOP-DEPT-XXX), purpose, scope,
definitions[{term, definition}], roles[{name, description}],
raci[{activity, responsible, accountable, consulted, informed}],
prerequisites[{type, description}],
steps[{id, order, type: "action"|"decision", title, instruction, role, tool, timing,
  qualityCheck, screenshotPlaceholder, notes, branches[{condition, targetStepId}]}],
exceptions[{scenario, resolution, escalation}],
qualityAssurance{successCriteria[], reviewSchedule, auditChecklist[]}, closing

STEP RULES: 5-40 steps. Every step needs id, order, title, instruction, role.
At least 2 exceptions, 3 prerequisites, 3 RACI entries.

INPUT:
${input.rawInput}
`;
```

### Stage 3: Secondary Outputs

```typescript
export const CHECKLIST_PROMPT = `
Convert SOP steps into a scannable quick-reference checklist. One action per line.
"□ [Action]" format. Include step numbers. No explanations. Max 35 items.
Return JSON: {"items": [{"text": "string", "isSubstep": boolean, "stepRef": "step-X"}]}
SOP STEPS:
`;

export const QUIZ_PROMPT = `
Generate 10-15 training quiz questions. Mix: 60% multiple_choice, 20% true_false, 20% scenario.
Test: step ordering, tool knowledge, decision logic, exception handling, role responsibility.
Every question answerable solely from SOP content.
Return JSON: {"questions": [{id, type, question, options[], correctAnswer, explanation}]}
SOP CONTENT:
`;

export const FLOWCHART_PROMPT = `
Generate a Mermaid flowchart (graph TD). Actions=rectangles, decisions=diamonds.
Include role annotations. Show all branches. Max 40 chars per node label.
Return JSON: {"mermaidCode": "string", "description": "string"}
SOP STEPS:
`;

export const GAP_ANALYSIS_PROMPT = `
Review this existing document against professional SOP standards. Identify:
missing sections, vague steps, missing roles, missing tools, missing decisions,
missing exceptions, missing timing. Score overall completeness 0-100.
Return JSON: {overallScore, missingSections[], vagueSteps[], missingRoles[],
missingTools[], missingDecisions[], missingExceptions[], missingTiming[],
improvements[], strengths[]}
DOCUMENT:
`;
```

---

## CORE FEATURE IMPLEMENTATIONS

### 1. Input Method Selector (/sops/new)

Four cards on desktop (2x2 on mobile): Record | Upload | Guided Interview | Paste Text. Plus an "Improve Existing Documentation" link below. Each navigates to its dedicated input page.

### 2. Guided Interview Form (/sops/new/guided)

Full-screen focused mode. 10 questions, one at a time, progress bar at top. Each question has text input + "Record Answer" voice button (MediaRecorder → Whisper → auto-fill). Save/resume to localStorage + DB. Questions: (1) Process name, (2) Department, (3) Trigger, (4) Roles involved, (5) Step-by-step walkthrough [MOST IMPORTANT], (6) Tools/systems, (7) Common mistakes, (8) Success criteria, (9) Exceptions, (10) Frequency + owner.

### 3. Audio/Video Transcription Pipeline

Upload → Supabase Storage → Create processing_job → Worker picks up job → FFmpeg extract audio + normalize to WAV 16kHz mono → Size check: <25MB direct to Whisper, >25MB chunk into 10-min segments with 30s overlap → Whisper API → Post-process: remove filler words, paragraph segmentation, speaker labels → Update job status → Frontend polls and shows real-time progress.

### 4. SOP Generation Pipeline

Input collected → Stage 1: Process Identification (Claude) → Multi-process selection UI (if multiple detected) → Stage 2: SOP Generation per process (Claude) → Zod validation → Save as draft → Stage 3: Secondary outputs generated async (checklist, flowchart, quiz) → Frontend notified when each is ready.

### 5. Structured SOP Editor

Two-panel layout on desktop. Left: section navigator + step list. Right: editor panel for selected section/step. Steps are drag-and-drop reorderable (@dnd-kit). Each step edits: instruction, role, tool, timing, quality check, screenshot placeholder, notes. Decision points show editable branches. Every section has "Regenerate ↻" button. [CLARIFICATION NEEDED] flags render as yellow callouts with "Resolve" action. Auto-save every 30 seconds. Status workflow: Draft → Review → Published → Archived. Version created on Publish.

### 6. SOP Library (/sops)

Searchable, filterable list grouped by department. Full-text search. Filter by department, status, tags. Each card: title, status badge, version, view count. Sort by: updated, title, views, status.

### 7. Export System

DOCX (docx-js): professional formatting, cover page, ToC, branding. PDF (Puppeteer): same content, hyperlinked ToC, print-optimized. Markdown: clean, Notion/GitHub compatible. Checklist-only PDF: single page, checkbox format. Exports cached in Supabase Storage, invalidated on content change.

### 8. Share Links

Create share link for any published SOP → unique URL at `/share/[shareId]`. Public read-only view, no auth required. Only works for published SOPs (not drafts).

### 9. Onboarding Paths

Drag-and-drop SOP sequence builder. Assign to department. Set estimated minutes + required flag per SOP. View as progress tracker for new hires.

---

## STRIPE BILLING

```typescript
export const PLANS = {
  free:       { name: "Free Trial",  price: 0,   sops: 2,  team: 1,  audio: 0 },
  starter:    { name: "Starter",     price: 49,  sops: 5,  team: 1,  audio: 30 },   // 30 min audio
  growth:     { name: "Growth",      price: 149, sops: 25, team: 10, audio: 120 },  // 2 hr audio
  enterprise: { name: "Enterprise",  price: 399, sops: -1, team: -1, audio: -1 },   // unlimited
};
```

Enforce before every SOP generation: check sops_used_this_month against plan limit. Also enforce audio duration and team member limits.

---

## ENVIRONMENT VARIABLES

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...              # Whisper
ASSEMBLYAI_API_KEY=...             # Diarization fallback
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_STARTER_PRICE_ID=price_...
STRIPE_GROWTH_PRICE_ID=price_...
STRIPE_ENTERPRISE_PRICE_ID=price_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
RESEND_API_KEY=re_...
EMAIL_FROM=sops@yourdomain.com
REDIS_URL=redis://...
NEXT_PUBLIC_APP_URL=https://app.sopforge.com
```

---

## PLATFORM ADMIN DASHBOARD

Same architecture as ProposalForge. Protected by `is_superadmin`. SOPForge-specific KPIs: Total MRR, Active orgs, SOPs generated this month, Churn, Avg SOPs per org, Free→Paid conversion, Audio minutes processed (cost), Claude tokens used (cost). Usage page: SOPs/day chart, input method breakdown pie chart, average processing time, most common departments, quiz completion rate, storage usage.

---

## USER ONBOARDING & EMPTY STATES

### Onboarding Wizard (6 steps)
1. Welcome + name
2. Company setup (name, industry, team size)
3. Branding (logo, primary color)
4. Departments (pre-suggested by industry, multi-select + custom)
5. First SOP demo (optional mini brain dump → instant preview)
6. Ready! CTA: "Create Your First Full SOP"

### Persistent Checklist
✅ Company profile | ✅ Departments | ☐ Logo | ☐ First SOP | ☐ Flowchart | ☐ Invite team member

### Empty States (every list page)
Dashboard: "Once you document processes, you'll see stats here." → [Create First SOP]
Library: "Your SOP library is empty." → [Create New SOP]
Departments: "Organize SOPs by department." → [Add Department]
Paths: "Build onboarding paths for new hires." → [Create Path]
Analytics: "Analytics appear after team engagement." → [Create SOP]
Quiz: "No quiz yet — generate one from SOP content." → [Generate Quiz]
Flowchart: "No flowchart yet." → [Generate Flowchart]

---

## UI & DESIGN SYSTEM

Reuse ProposalForge design system. SOPForge brand color: **Emerald (#10B981)** to differentiate. Same component library, dark mode, animations, responsive breakpoints, and accessibility requirements. SOPForge-specific components: StepEditor with drag-and-drop, DecisionPointEditor, ProcessingStatus with real-time polling, FlowchartView with Mermaid + pan/zoom, QuizView (take + review modes), AudioRecorder with waveform, GuidedInterviewForm (full-screen focused).

---

## MVP BUILD ORDER

### Phase 1: Foundation + Design System (Days 1-3)
1. Init Next.js 14, TypeScript, Tailwind with emerald palette + dark mode
2. Set up Supabase — run all migrations
3. Build/import UI component library
4. Auth (magic link + Google) + middleware
5. Dashboard shell + settings page
6. Department CRUD
7. Onboarding wizard (6 steps)
8. Deploy to Vercel

### Phase 2: Input Methods (Days 4-7)
1. Input Method Selector
2. Text Paste input
3. Guided Interview (10 questions, voice input, save/resume)
4. File Upload (drag-and-drop, format validation)
5. Audio Recorder (MediaRecorder, waveform, playback)
6. Whisper transcription integration
7. FFmpeg normalization + chunking (Railway worker)
8. Processing status component + job polling API

### Phase 3: AI Pipeline + Editor (Days 8-11)
1. Process Identification (Claude + multi-process UI)
2. Full SOP Generation (Claude → JSON → Zod)
3. Save drafts to DB
4. SOP Structured Editor (sections, steps, drag-and-drop, decisions, RACI, exceptions)
5. Regenerate Section functionality
6. Clarification flag display + resolution
7. Auto-save + status workflow (draft → review → published → archived)

### Phase 4: Secondary Outputs + Library (Days 12-15)
1. Checklist generation + view
2. Flowchart generation (Mermaid) + view with pan/zoom
3. Quiz generation + take/review modes + score tracking
4. SOP Library (search, department grouping, filters)
5. SOP Preview (print-ready)
6. Version History + diff
7. Department detail pages

### Phase 5: Export + Sharing (Days 16-18)
1. DOCX export (docx-js, branding, cover page, ToC)
2. PDF export (Puppeteer, branding, page breaks)
3. Markdown export
4. Checklist-only PDF
5. Export caching + invalidation
6. Share links (public read-only)
7. Onboarding Path builder

### Phase 6: Billing, Analytics & Polish (Days 19-22)
1. Stripe setup + checkout + webhooks
2. Usage metering + limits + upgrade modal
3. Analytics page (coverage, quiz scores, views)
4. Existing doc gap analysis (upload → Claude analysis)
5. Document parsers (DOCX, PDF, Markdown)
6. Polish: responsive, dark mode, empty states, loading states, toasts, confirms
7. Full QA

### Phase 7: Admin Dashboard (Days 23-25)
1. Admin layout + middleware
2. KPI overview, org list, org detail, users, revenue, usage, system/feature flags
3. Admin audit logging
4. Final end-to-end QA

---

## ERROR HANDLING

1. **Audio >2GB:** Error before upload. Suggest trimming.
2. **Transcription fails:** Retry with AssemblyAI fallback. If both fail, offer manual input.
3. **Poor audio quality:** Warn user, show confidence indicator.
4. **Claude API failure:** Retry once after 3s. Save inputs. Show "try again in a minute."
5. **Invalid JSON from Claude:** Strip fences, find JSON, retry with stricter prompt. Log on 3rd failure.
6. **Input >50K words:** Warn, truncate to 40K, suggest splitting.
7. **Multi-process + select all:** Generate sequentially, show per-process progress.
8. **SOP limit reached:** Upgrade modal. Don't block existing SOP access.
9. **Drag-and-drop on mobile:** Fall back to up/down arrow buttons.
10. **Flowchart too complex (30+ steps):** Simplify to phases + decisions only.
11. **Unsupported file format:** Show accepted formats list.
12. **No MediaRecorder support:** Suggest Chrome/Firefox or file upload.

---

## TESTING CHECKLIST

```
AUTH & ONBOARDING:
□ Signup works (magic link + Google OAuth)
□ New users → onboarding wizard → all 6 steps save
□ Department suggestions match industry
□ Onboarding checklist appears + auto-completes
□ First-time tooltips show once per page

INPUT METHODS:
□ Text paste → submit → generates SOP
□ Guided interview: 10 questions, voice input, save/resume
□ Audio upload: accepted formats work, rejected show clear error
□ Audio recorder: records, plays back, submits
□ Transcription: Whisper works, filler words removed
□ Large audio (>25MB): chunking + merge works
□ Processing status: real-time progress updates
□ Multi-process detection: selection UI works

SOP GENERATION:
□ Claude generates valid structured JSON
□ All sections present: purpose through closing
□ Steps have instruction, role, tool, timing, QC
□ Decision points render with branches
□ [CLARIFICATION NEEDED] flags display as yellow callouts
□ Saves as draft correctly

EDITOR:
□ Section navigator scrolls correctly
□ All sections editable
□ Steps: add, delete, drag-and-drop reorder
□ Decision points: add, edit branches
□ Regenerate Section works
□ Clarification resolution works
□ Auto-save works
□ Status: Draft → Review → Published → Archived
□ Published = read-only (must create new version)
□ Version created on Publish

SECONDARY OUTPUTS:
□ Checklist generates correctly
□ Flowchart: valid Mermaid, renders SVG, pan+zoom works
□ Quiz: 10-15 questions, take mode scores, review mode shows answers
□ Quiz attempts save to database

LIBRARY & ORG:
□ Library: search, department grouping, status filter
□ Department CRUD works
□ Onboarding path builder: drag, save, view
□ Version history: revisions list, diff view
□ SOP view tracking works

EXPORT:
□ DOCX: cover page, ToC, branding, all sections
□ PDF: branding, page breaks, hyperlinked ToC
□ Markdown: clean, importable
□ Checklist PDF: single page, checkboxes
□ Cached exports, invalidated on change
□ Share links: public read-only, published only

BILLING:
□ Stripe checkout activates subscription
□ SOP limit enforced
□ Audio limit enforced
□ Team member limit enforced
□ Upgrade modal works
□ Cancellation → free

ADMIN:
□ Admin routes blocked for non-superadmin
□ KPIs correct (MRR, orgs, SOPs, churn)
□ Org list + detail + users + revenue + usage + system all work
□ Feature flags toggle correctly
□ Audit log records actions

UI & QUALITY:
□ Dark mode: toggle works, persists, all pages correct
□ Skeletons on every loading page
□ Empty states on every list page with working CTAs
□ Toasts: save, generate, export, errors
□ Confirms: delete, archive, publish
□ Mobile responsive: all pages usable
□ Step reorder works on mobile (arrow fallback)
□ Guided interview usable on mobile (large targets)
□ No data leaks between orgs (RLS verified)
□ Share links only expose published SOPs
□ Keyboard navigable, focus rings, aria-labels
□ WCAG AA color contrast
□ prefers-reduced-motion respected
```

---

## FUTURE FEATURES (DO NOT BUILD YET)

- Slack/email/Notion import parsing
- Speaker diarization (auto-assign roles from speakers)
- Inline screenshot upload (replace placeholders)
- SOP approval workflow
- Team progress tracking per person
- Compliance tracking (overdue reviews)
- Bulk generation (multiple recordings)
- AI improvement suggestions
- White-label exports
- API access
- LMS/SCORM quiz export
- Cross-SOP linking (auto-detected)
- Integration with ProposalForge and CRM Detox

---

*This is a living spec. Update as you build. Ship the simpler version first and iterate based on real user feedback.*
