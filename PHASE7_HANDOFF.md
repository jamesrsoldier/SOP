# SOPforge Phase 7 Handoff Document

## Executive Summary

SOPforge is an AI-powered SaaS application that transforms unstructured knowledge (voice recordings, documents, brain dumps) into professional Standard Operating Procedures (SOPs). The project has completed Phase 6, with Stripe billing, analytics dashboard, document parsers, gap analysis, and usage metering now functional.

**Current Build Status:**
- **Phase 1 Complete** — Foundation, UI components, auth, database schema
- **Phase 2 Complete** — Input methods (paste, guided interview, file upload, audio recording)
- **Phase 3 Complete** — AI pipeline (Claude integration), SOP generation, structured editor, status workflow
- **Phase 4 Complete** — Secondary outputs (checklist/flowchart/quiz generation), SOP library with search/filters, SOP preview, version history, department detail pages, share link API
- **Phase 5 Complete** — Export system (DOCX/PDF/Markdown/Checklist-PDF), share links (public read-only page), onboarding path builder
- **Phase 6 Complete** — Stripe billing, analytics dashboard, document parsers, gap analysis, usage metering, upgrade modal
- **Phase 7 Ready** — Admin Dashboard (THIS PHASE)

**Build:** `npx next build` passes with 0 errors, 0 warnings, 53 routes registered.

---

## 1. Project Architecture Overview

### Tech Stack
- **Frontend:** Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5.x (strict)
- **Styling:** Tailwind CSS 4.x (CSS custom properties via `@theme` directive in `globals.css`, NO `tailwind.config.js`)
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Claude API via `@anthropic-ai/sdk` ^0.74.0 — model: `claude-sonnet-4-5-20250929`
- **Billing:** Stripe via `stripe` ^20.3.1, `@stripe/stripe-js` ^8.7.0
- **Charts:** Recharts ^3.7.0
- **Document Parsing:** `mammoth` ^1.11.0 (DOCX), `pdf-parse` ^2.4.5 (PDF)
- **Drag-and-drop:** `@dnd-kit/core` ^6.3.1, `@dnd-kit/sortable` ^10.0.0
- **Flowcharts:** `mermaid` ^11.12.2 (dynamic import required — uses browser APIs)
- **DOCX Generation:** `docx` ^9.5.1 (server-side Word document generation)
- **Validation:** Zod ^4.3.6, React Hook Form ^7.71.1
- **Icons:** Lucide React ^0.563.0

### Full Dependency Versions (package.json)
```json
{
  "@anthropic-ai/sdk": "^0.74.0",
  "@dnd-kit/core": "^6.3.1",
  "@dnd-kit/sortable": "^10.0.0",
  "@dnd-kit/utilities": "^3.2.2",
  "@hookform/resolvers": "^5.2.2",
  "@stripe/stripe-js": "^8.7.0",
  "@supabase/ssr": "^0.8.0",
  "@supabase/supabase-js": "^2.95.3",
  "clsx": "^2.1.1",
  "date-fns": "^4.1.0",
  "docx": "^9.5.1",
  "lucide-react": "^0.563.0",
  "mammoth": "^1.11.0",
  "mermaid": "^11.12.2",
  "next": "16.1.6",
  "pdf-parse": "^2.4.5",
  "react": "19.2.3",
  "react-dom": "19.2.3",
  "react-hook-form": "^7.71.1",
  "react-zoom-pan-pinch": "^3.7.0",
  "recharts": "^3.7.0",
  "stripe": "^20.3.1",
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

## 3. Complete File Structure (Post-Phase 6)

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
│   │   │   │   ├── new/upload/page.tsx             # File upload ✅ (uses server-side parsing)
│   │   │   │   ├── new/record/page.tsx             # Audio recorder ✅
│   │   │   │   ├── processing/[jobId]/page.tsx     # Processing status ✅
│   │   │   │   ├── [id]/page.tsx                   # SOP detail ✅
│   │   │   │   ├── [id]/edit/page.tsx              # SOP editor ✅
│   │   │   │   ├── [id]/preview/page.tsx           # Print-ready preview ✅
│   │   │   │   ├── [id]/flowchart/page.tsx         # Mermaid flowchart ✅
│   │   │   │   ├── [id]/checklist/page.tsx         # Quick-reference checklist ✅
│   │   │   │   ├── [id]/quiz/page.tsx              # Training quiz ✅
│   │   │   │   ├── [id]/history/page.tsx           # Version history ✅
│   │   │   │   └── [id]/export/page.tsx            # Export options ✅
│   │   │   ├── departments/
│   │   │   │   ├── page.tsx                        # Department list ✅
│   │   │   │   └── [id]/page.tsx                   # Department detail ✅
│   │   │   ├── onboarding-paths/
│   │   │   │   ├── page.tsx                        # Path list + CRUD ✅
│   │   │   │   └── [id]/page.tsx                   # Path detail editor ✅
│   │   │   ├── analytics/page.tsx                  # Analytics dashboard ✅ (Phase 6)
│   │   │   └── settings/
│   │   │       ├── page.tsx                        # Settings ✅
│   │   │       ├── billing/page.tsx                # Billing + Stripe ✅ (Phase 6)
│   │   │       ├── team/page.tsx                   # Team ✅
│   │   │       └── templates/page.tsx              # Templates ✅
│   │   ├── share/
│   │   │   └── [shareId]/
│   │   │       ├── page.tsx                        # Public share page (server component) ✅
│   │   │       └── ShareSOPView.tsx                # Share view client component ✅
│   │   └── api/
│   │       ├── sops/
│   │       │   ├── route.ts                        # GET (list) + POST (create) ✅
│   │       │   ├── [id]/route.ts                   # GET/PUT/DELETE ✅
│   │       │   ├── [id]/publish/route.ts           # POST status transitions ✅
│   │       │   ├── [id]/outputs/route.ts           # POST (generate) + GET (fetch) outputs ✅
│   │       │   ├── [id]/revisions/route.ts         # GET version history ✅
│   │       │   ├── [id]/share/route.ts             # POST/DELETE share link ✅
│   │       │   └── [id]/export/route.ts            # POST — DOCX/PDF/MD/Checklist export ✅
│   │       ├── onboarding-paths/
│   │       │   └── route.ts                        # GET/POST/PUT/DELETE ✅
│   │       ├── process/
│   │       │   ├── identify/route.ts               # Start identification job ✅ (+ usage check)
│   │       │   ├── generate/route.ts               # Generate SOP ✅ (+ usage metering)
│   │       │   ├── regenerate-section/route.ts     # Regenerate section ✅
│   │       │   └── status/[jobId]/route.ts         # Poll job status ✅
│   │       ├── transcribe/
│   │       │   ├── route.ts                        # ⚠️ STUB (no Whisper call)
│   │       │   └── status/[jobId]/route.ts         # Polling ✅
│   │       ├── upload/route.ts                     # File upload to Supabase ✅
│   │       ├── departments/
│   │       │   ├── route.ts                        # GET/POST ✅
│   │       │   └── [id]/route.ts                   # GET/PUT/DELETE ✅
│   │       ├── analytics/route.ts                  # GET analytics data ✅ (Phase 6)
│   │       ├── gap-analysis/route.ts               # POST gap analysis ✅ (Phase 6)
│   │       ├── parse-document/route.ts             # POST document parsing ✅ (Phase 6)
│   │       ├── stripe/
│   │       │   ├── checkout/route.ts               # POST create checkout session ✅ (Phase 6)
│   │       │   └── portal/route.ts                 # POST create portal session ✅ (Phase 6)
│   │       └── webhooks/
│   │           └── stripe/route.ts                 # POST Stripe webhook handler ✅ (Phase 6)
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
│   │   │   ├── ShareDialog.tsx                     # Share link create/copy/remove ✅
│   │   │   └── editor/                             # SOP editor components ✅
│   │   ├── billing/
│   │   │   └── UpgradeModal.tsx                    # Reusable upgrade prompt ✅ (Phase 6)
│   │   ├── onboarding-paths/
│   │   │   └── PathBuilder.tsx                     # Drag-and-drop SOP sequencer ✅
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
│   │   │   ├── generate-flowchart.ts               # Flowchart generation ✅
│   │   │   └── gap-analysis.ts                     # Gap analysis with Claude ✅ (Phase 6)
│   │   ├── stripe/
│   │   │   ├── plans.ts                            # Plan configs + limit helpers ✅
│   │   │   ├── client.ts                           # Stripe SDK (lazy init) ✅ (Phase 6)
│   │   │   └── helpers.ts                          # Checkout, portal, cancel, reactivate ✅ (Phase 6)
│   │   ├── documents/
│   │   │   ├── parse-docx.ts                       # DOCX parser (mammoth) ✅ (Phase 6)
│   │   │   ├── parse-pdf.ts                        # PDF parser (pdf-parse) ✅ (Phase 6)
│   │   │   └── parse-markdown.ts                   # Markdown stripper ✅ (Phase 6)
│   │   ├── export/
│   │   │   ├── docx.ts                             # DOCX generation ✅
│   │   │   ├── pdf.ts                              # HTML for print-to-PDF ✅
│   │   │   ├── markdown.ts                         # Markdown export ✅
│   │   │   └── checklist-pdf.ts                    # Checklist HTML for print ✅
│   │   └── utils/
│   │       ├── cn.ts                               # clsx wrapper ✅
│   │       ├── constants.ts                        # App constants ✅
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

## 4. What Phase 6 Built (Complete)

### Stripe Billing Integration (5 new files)

**`src/lib/stripe/client.ts`** — Stripe SDK lazy initialization:
- Singleton pattern: creates `Stripe` instance on first call
- Throws if `STRIPE_SECRET_KEY` env var missing
- Key function: `getStripeClient(): Stripe`

**`src/lib/stripe/helpers.ts`** — Stripe operation helpers:
- `getPriceId(plan)` — lazy env var evaluation (reads `STRIPE_STARTER_PRICE_ID`, etc. at call time, not module load)
- `createCheckoutSession({orgId, orgName, plan, customerId, successUrl, cancelUrl})` — creates Stripe Checkout with subscription metadata
- `createPortalSession(customerId, returnUrl)` — creates Stripe Customer Portal session
- `cancelSubscription(subscriptionId)` — sets `cancel_at_period_end: true`
- `reactivateSubscription(subscriptionId)` — sets `cancel_at_period_end: false`

**`src/app/api/stripe/checkout/route.ts`** — POST endpoint:
- Zod validation: `plan: z.enum(['starter', 'growth', 'enterprise'])`
- Auth + org verification, profile null guard
- Passes `org_id` and `plan` as metadata in checkout session
- Returns `{ url }` for client-side redirect

**`src/app/api/stripe/portal/route.ts`** — POST endpoint:
- Auth + org verification, profile null guard
- Requires existing `stripe_customer_id` on org
- Returns `{ url }` for client-side redirect

**`src/app/api/webhooks/stripe/route.ts`** — Stripe webhook handler:
- `export const dynamic = 'force-dynamic'`
- Signature verification via `stripe.webhooks.constructEvent()`
- `updateOrg()` helper uses admin client with `as never` cast for untyped `.update()`
- Handles 5 event types:
  - `checkout.session.completed` — sets `stripe_customer_id`, `stripe_subscription_id`, `subscription_plan`, `subscription_status: 'active'`
  - `invoice.paid` — resets `sops_used_this_month: 0`, sets `subscription_status: 'active'`
  - `invoice.payment_failed` — sets `subscription_status: 'past_due'`
  - `customer.subscription.deleted` — resets to `subscription_plan: 'free'`, clears `stripe_subscription_id`
  - `customer.subscription.updated` — syncs plan and status from subscription metadata
- Invoice events use `any` cast because Stripe SDK changed the `Invoice.subscription` property

### Analytics Dashboard (2 new files)

**`src/app/api/analytics/route.ts`** — GET endpoint:
- Auth + org verification, profile null guard
- Returns aggregated data:
  - `sopCounts` — draft/review/published/archived/total
  - `viewsOverTime` — 30-day view counts grouped by day, scoped to org's SOPs via `.in('sop_id', sopIds)`
  - `quizStats` — average score, total attempts, recent 5 attempts
  - `departmentCoverage` — SOP count per department (includes "Unassigned")
  - `topViewedSops` — top 5 most viewed SOPs in last 30 days

**`src/app/(dashboard)/analytics/page.tsx`** — Full analytics dashboard:
- 4 KPI StatCards: Total SOPs, Published, Views (30d), Avg Quiz Score
- Recharts BarChart: SOPs by status (draft/review/published/archived)
- Recharts PieChart: department coverage with org department colors
- Recharts AreaChart: views over 30 days
- Top viewed SOPs list with clickable links
- Dark mode detection via MutationObserver on `document.documentElement.classList`
- Recharts typing: uses `// eslint-disable-next-line @typescript-eslint/no-explicit-any` with `(props: any)` for callback props
- Loading skeletons and empty state with CTA

### Document Parsers (3 new files)

**`src/lib/documents/parse-docx.ts`** — DOCX parsing via mammoth:
- `parseDOCX(buffer: Buffer): Promise<string>` — extracts raw text from Word documents

**`src/lib/documents/parse-pdf.ts`** — PDF parsing via pdf-parse:
- `parsePDF(buffer: Buffer): Promise<string>` — extracts text from PDF files
- Uses `PDFParse` named import with `any` cast (`.load()` is typed as private but needed)

**`src/lib/documents/parse-markdown.ts`** — Regex-based markdown stripping:
- `parseMarkdown(input: string): string` — strips markdown syntax to plain text

### Gap Analysis (2 new files)

**`src/lib/claude/gap-analysis.ts`** — Claude-powered SOP audit:
- `GapAnalysisResult` interface: overallScore, missingSections, vagueSteps, missingRoles, etc.
- `analyzeDocumentGaps(documentText: string): Promise<GapAnalysisResult>`
- Uses `claude-sonnet-4-5-20250929`, 4096 max_tokens
- Input truncated to 50,000 characters
- Strips markdown code fences from Claude output
- Try/catch around `JSON.parse` for malformed responses

**`src/app/api/gap-analysis/route.ts`** — POST endpoint:
- Auth + org verification, profile null guard
- Accepts file upload via FormData (DOCX, PDF, MD, TXT)
- 50MB file size limit
- Parses document then runs gap analysis via Claude

### Parse Document API (1 new file)

**`src/app/api/parse-document/route.ts`** — POST endpoint:
- Auth + org verification, profile null guard
- Accepts file upload via FormData
- Supports: .docx, .pdf, .md, .txt, .doc (legacy — raw text extraction)
- 50MB file size limit
- Dynamic imports for parsers (`await import()`)
- Returns `{ data: { text, filename } }`

### Billing Page (replaced placeholder)

**`src/app/(dashboard)/settings/billing/page.tsx`** — Full billing page:
- Current plan card with status badge (active/past_due), usage progress bar
- Plan comparison grid (4 cards: free/starter/growth/enterprise)
- Each plan card shows: price, SOP limit, team limit, audio limit, feature list
- Upgrade buttons call `/api/stripe/checkout` → redirect to Stripe
- "Manage Billing" button calls `/api/stripe/portal` (only shown if `stripe_customer_id` exists)
- Stripe redirect handling in `useEffect` with `useRef` guard to prevent infinite loops

### Upgrade Modal (1 new file)

**`src/components/billing/UpgradeModal.tsx`** — Reusable upgrade prompt:
- Props: `isOpen, onClose, feature?, currentPlan`
- Shows current plan vs recommended (next tier up) side-by-side
- Enterprise edge case handled: shows "Contact Support" button instead of upgrade
- Redirects to Stripe Checkout on upgrade click

### Usage Metering (modified existing files)

**`src/app/api/process/generate/route.ts`** — Modified:
- Added `isWithinSOPLimit` import and check before Claude generation call
- Returns 403 with `{ error: 'SOP limit reached', code: 'LIMIT_REACHED' }` if over limit
- Increments `sops_used_this_month` after successful SOP creation
- Expanded org select to include `subscription_plan, sops_used_this_month`

**`src/app/api/process/identify/route.ts`** — Modified:
- Added early usage limit check before creating processing job
- Returns 403 with `{ error: 'SOP limit reached', code: 'LIMIT_REACHED' }` if over limit

**`src/app/(dashboard)/sops/new/upload/page.tsx`** — Modified:
- DOCX/PDF files now sent to `/api/parse-document` as FormData instead of client-side `readFileAsText()`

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

**`organizations`** — Org entity (billing-relevant fields):
```sql
id, name, industry, team_size, logo_url, brand_colors (JSONB),
stripe_customer_id, stripe_subscription_id, subscription_plan, subscription_status,
sops_used_this_month, billing_cycle_reset_at, onboarding_completed, ...
```

**`sop_views`** — Analytics:
```sql
id, sop_id, viewer_id, share_link (BOOLEAN), viewed_at, duration_seconds
```

**`quiz_attempts`** — Quiz tracking:
```sql
id, sop_output_id, org_id, user_id, score_percent, answers (JSONB), completed_at
```

**`admin_audit_log`** — Admin actions (exists but unused):
```sql
id, admin_user_id, action, target_type, target_id, metadata (JSONB), created_at
```

**`user_profiles`** — User entity:
```sql
id (FK auth.users), org_id, full_name, avatar_url, role (admin/editor/viewer),
is_superadmin, onboarding_tooltips_seen (JSONB), created_at
```

All tables have RLS enabled. Users see only their org's data. Superadmin bypass exists for SELECT.

---

## 6. API Routes (Complete as of Phase 6)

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
| `/api/sops/[id]/export` | POST | ✅ | Generate DOCX/PDF/MD/Checklist export |
| `/api/onboarding-paths` | GET/POST/PUT/DELETE | ✅ | Onboarding path CRUD |
| `/api/process/identify` | POST | ✅ | Claude process identification + usage check |
| `/api/process/generate` | POST | ✅ | Claude SOP generation + usage metering |
| `/api/process/regenerate-section` | POST | ✅ | Regenerate single section |
| `/api/process/status/[jobId]` | GET | ✅ | Job polling |
| `/api/departments` | GET/POST | ✅ | Department CRUD |
| `/api/departments/[id]` | GET/PUT/DELETE | ✅ | Department detail CRUD |
| `/api/upload` | POST | ✅ | File upload to Supabase Storage |
| `/api/analytics` | GET | ✅ | Analytics data aggregation (Phase 6) |
| `/api/gap-analysis` | POST | ✅ | Document gap analysis via Claude (Phase 6) |
| `/api/parse-document` | POST | ✅ | Server-side document parsing (Phase 6) |
| `/api/stripe/checkout` | POST | ✅ | Create Stripe Checkout session (Phase 6) |
| `/api/stripe/portal` | POST | ✅ | Create Stripe Customer Portal session (Phase 6) |
| `/api/webhooks/stripe` | POST | ✅ | Stripe webhook handler (Phase 6) |
| `/api/transcribe` | POST | ⚠️ STUB | Creates job, no Whisper call |

---

## 7. Important Patterns to Follow

### Lazy Client Initialization
```typescript
// Stripe (singleton with lazy init)
let stripeClient: Stripe | null = null
export function getStripeClient(): Stripe {
  if (stripeClient) return stripeClient
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('Missing STRIPE_SECRET_KEY env var')
  stripeClient = new Stripe(key)
  return stripeClient
}

// Claude (conditional at module level)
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
if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 400 })
const { org_id } = (profile as Pick<UserProfile, 'org_id'>)
if (!org_id) return NextResponse.json({ error: 'No organization' }, { status: 400 })
```

### Admin Client (untyped — needs casts)
```typescript
// The admin/service-role client is untyped. Use `as never` for .update() calls:
const supabase = getSupabaseAdminClient()
supabase.from('organizations').update(data as never).eq('id', orgId)
```

### Superadmin Check
```typescript
// user_profiles.is_superadmin field exists
// Used for admin dashboard access control
const { data: profile } = await supabase
  .from('user_profiles')
  .select('org_id, is_superadmin')
  .eq('id', user.id)
  .single()
if (!profile?.is_superadmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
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

// StatCard (used in analytics)
<StatCard title="Total SOPs" value={42} icon={FileText} trend={"+12%"} />

// Select
<Select options={[{ value: 'x', label: 'X' }]} value={val} onChange={setVal} />

// Skeleton (loading states)
<Skeleton className="h-40 rounded-xl" />

// DataTable (sortable, filterable, paginated)
<DataTable columns={columns} data={rows} />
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

### Recharts in Dark Mode
```typescript
// Analytics page detects dark mode via MutationObserver on document.documentElement.classList
// Pass dynamic colors to Recharts components based on isDark state
const gridColor = isDark ? '#334155' : '#e5e7eb'
const textColor = isDark ? '#94a3b8' : '#6b7280'
```

---

## 8. Phase 6 Design Decisions

These decisions were made during Phase 6 implementation. Phase 7 agent should be aware:

1. **Lazy Stripe price ID evaluation** — `getPriceId()` reads env vars at call time (not module load) to avoid build failures when env vars aren't set.

2. **Invoice SDK type changes** — Stripe SDK v20 changed `Invoice.subscription` property. Webhook handler uses `any` cast with fallback path: `invoicePaid.subscription ?? invoicePaid.parent?.subscription_details?.subscription`.

3. **Untyped admin client** — `getSupabaseAdminClient()` returns an untyped client. All `.update()` calls require `data as never` cast.

4. **PDF parsing approach** — Uses `PDFParse` named import from `pdf-parse` v2, with `any` cast because `.load()` is typed as private but functionally needed.

5. **Analytics org scoping** — `sop_views` table doesn't have `org_id` directly. Views are scoped to org by first fetching org's SOP IDs, then using `.in('sop_id', sopIds)`.

6. **Billing redirect handling** — URL params from Stripe (`?success=true`, `?canceled=true`) are handled in `useEffect` with a `useRef` guard to prevent infinite render loops.

7. **Usage metering is checked at two points** — Early check in `/api/process/identify` (before creating processing job) and definitive check in `/api/process/generate` (before Claude call + counter increment after success).

8. **File size limits** — 50MB max on both `/api/parse-document` and `/api/gap-analysis` routes.

---

## 9. Phase 7 Scope — Admin Dashboard

From CLAUDE.md (Phase 7: Days 23-25):

1. **Admin layout + middleware** — Protected by `is_superadmin` check
2. **KPI overview** — Total MRR, Active orgs, SOPs generated this month, Churn, Avg SOPs per org, Free→Paid conversion, Audio minutes processed, Claude tokens used
3. **Org management** — Org list, org detail (view/edit subscription, usage, SOPs)
4. **User management** — User list with role, org, last active
5. **Revenue dashboard** — MRR chart, plan distribution, conversion metrics
6. **Usage analytics** — SOPs/day chart, input method breakdown, processing time, department stats, quiz completion, storage usage
7. **System / Feature flags** — System health, feature toggles
8. **Admin audit logging** — Record admin actions to `admin_audit_log` table
9. **Final end-to-end QA**

### Files to Create for Phase 7

| File | Purpose |
|------|---------|
| `src/app/(admin)/layout.tsx` | Admin layout with superadmin check |
| `src/app/(admin)/admin/page.tsx` | Admin KPI overview dashboard |
| `src/app/(admin)/admin/orgs/page.tsx` | Organization list |
| `src/app/(admin)/admin/orgs/[id]/page.tsx` | Organization detail |
| `src/app/(admin)/admin/users/page.tsx` | User management |
| `src/app/(admin)/admin/revenue/page.tsx` | Revenue dashboard |
| `src/app/(admin)/admin/usage/page.tsx` | Usage analytics |
| `src/app/(admin)/admin/system/page.tsx` | System health + feature flags |
| `src/app/api/admin/orgs/route.ts` | Admin org CRUD API |
| `src/app/api/admin/orgs/[id]/route.ts` | Admin org detail API |
| `src/app/api/admin/users/route.ts` | Admin user list API |
| `src/app/api/admin/revenue/route.ts` | Revenue data API |
| `src/app/api/admin/usage/route.ts` | Usage analytics API |
| `src/app/api/admin/system/route.ts` | System status + feature flags API |
| `src/components/admin/AdminKPIGrid.tsx` | KPI card grid |
| `src/components/admin/RevenueChart.tsx` | MRR/revenue chart |
| `src/components/admin/OrgTable.tsx` | Organization data table |
| `src/components/admin/UserTable.tsx` | User data table |
| `src/components/admin/UsageChart.tsx` | Usage analytics charts |
| `src/components/admin/ChurnTable.tsx` | Churn tracking |
| `src/components/admin/SystemHealthCard.tsx` | System status display |
| `src/components/layout/AdminSidebar.tsx` | Admin navigation sidebar |

### Admin API Routes Need

All admin API routes must:
1. Verify user is authenticated
2. Verify `is_superadmin === true` from `user_profiles`
3. Use service role client (`getSupabaseAdminClient()`) for cross-org queries
4. Log actions to `admin_audit_log` table
5. Return 403 for non-superadmin users

### Data Available for Admin KPIs

The database already has the fields needed:
- **MRR:** Calculate from `organizations.subscription_plan` counts × plan prices
- **Active orgs:** Count organizations with `subscription_status = 'active'`
- **SOPs this month:** Sum of `organizations.sops_used_this_month` or count from `sops` table
- **Churn:** Orgs where `subscription_plan` changed from paid to free (track via webhook)
- **Conversion:** Orgs on paid plans vs total orgs
- **Quiz stats:** From `quiz_attempts` table (aggregated across all orgs)
- **SOP views:** From `sop_views` table (aggregated across all orgs)
- **Plan distribution:** Group by `organizations.subscription_plan`

### Existing Components Available for Reuse

- `StatCard` — KPI card with trend indicator
- `DataTable` — Sortable, filterable, paginated table
- `Skeleton` — Loading states
- `EmptyState` — Empty state with CTA
- Recharts — Already installed and used in analytics page

---

## 10. Known Issues & Technical Debt

1. **Audio transcription not wired** — Record page blocks with "coming soon", transcribe API is stubbed
2. **No background workers** — Claude calls run synchronously in API routes (can timeout for long inputs)
3. **Middleware deprecation warning** — Next.js 16 suggests using "proxy" instead of "middleware"
4. **Export caching not implemented** — Exports are generated on-demand each time. `sops.docx_url` and `sops.pdf_url` columns exist but are unused.
5. **`sop_outputs.file_url`** — Column exists but nothing writes export file URLs to it
6. **PDF export uses browser print** — No true PDF file is generated server-side
7. **admin_audit_log table exists but is empty** — Phase 7 should populate this

---

## 11. Reference Files

| File | What It Contains |
|------|-----------------|
| `CLAUDE.md` | Full project spec (948 lines) — prompts, architecture, all phases |
| `PHASE6_HANDOFF.md` | Phase 6 scope and patterns (kept for reference) |
| `src/types/database.ts` | All DB table types including Organization, UserProfile |
| `src/types/sop.ts` | SOP-specific types: ChecklistOutput, QuizOutput, FlowchartOutput |
| `src/lib/stripe/plans.ts` | Plan configs (free, starter, growth, enterprise) + limit check helpers |
| `src/lib/supabase/admin.ts` | Service role admin client (for cross-org queries) |
| `src/components/ui/StatCard.tsx` | KPI card component (useful for admin dashboard) |
| `src/components/ui/DataTable.tsx` | Data table component (useful for org/user lists) |
| `src/app/(dashboard)/analytics/page.tsx` | Recharts usage example (dark mode, responsive) |

---

## 12. Success Criteria for Phase 7

Phase 7 is **COMPLETE** when:

- [ ] Admin layout with `is_superadmin` protection
- [ ] Admin sidebar navigation (separate from user sidebar)
- [ ] KPI overview: MRR, active orgs, SOPs generated, churn rate, conversion rate
- [ ] Org list with search, plan filter, status filter
- [ ] Org detail page: view/edit org, subscription info, SOP count, usage
- [ ] User list with role, org, last active
- [ ] Revenue dashboard: MRR over time chart, plan distribution pie chart
- [ ] Usage analytics: SOPs/day, input method breakdown, processing times
- [ ] System page: feature flags, system health indicators
- [ ] Admin audit logging: all admin actions recorded to `admin_audit_log`
- [ ] Non-superadmin users get 403 on all admin routes
- [ ] All admin pages responsive (320px+) and dark mode compatible
- [ ] All admin pages have loading skeletons and empty states
- [ ] `npm run build` passes with zero TypeScript/ESLint errors

---

## 13. Build & Development

```bash
npm run dev        # Development server
npx next build     # Type check + build (currently 0 errors, 53 routes)
```

**Path Alias:** `@/*` maps to `./src/*` (configured in `tsconfig.json`)

**Windows Path Notes:**
- Use forward slashes in `find` commands: `"C:/Users/..."`
- Backslash at end of path in `ls` causes bash parse errors on Windows/Git Bash
