# SOPForge — Phase 1 Complete

> **Read `CLAUDE.md` first** — it contains the full project spec, all prompts, database schema, and build phases. This document supplements it with what was actually built and decisions made.

---

## What Was Built (Phase 1: Foundation + Design System)

Phase 1 is fully complete and builds clean with zero TypeScript/ESLint errors.

### Stack Versions
- **Next.js 16.1.6** (App Router, Turbopack, `src/` directory)
- **React 19.2.3**
- **TypeScript 5.x** (strict mode)
- **Tailwind CSS 4.x** (new `@theme inline` syntax in `globals.css`, NOT `tailwind.config.js`)
- **Supabase SSR 0.8.0** + **Supabase JS 2.95.3**
- **Zod 4.3.6** (v4 — API is compatible with v3 patterns used in code)
- **React Hook Form 7.71.1** + **@hookform/resolvers 5.2.2**
- **Lucide React 0.563.0**

### Tailwind v4 Notes
- Brand colors defined as CSS custom properties in `src/app/globals.css` under `@theme inline`
- Use `brand-50` through `brand-950` (emerald palette) — NOT `emerald-*`
- Dark mode via `@custom-variant dark (&:is(.dark *))` — uses `.dark` class on `<html>`
- CSS variables for semantic tokens: `--bg-primary`, `--bg-secondary`, `--bg-tertiary`, `--text-primary`, `--text-secondary`, `--text-tertiary`, `--border-primary`, `--border-secondary`
- Dark mode overrides in `.dark {}` block in globals.css

### Next.js 16 Notes
- Middleware works but shows deprecation warning: `"middleware" file convention is deprecated. Please use "proxy" instead.` — This is cosmetic, middleware functions correctly.
- `cookies()` in server components is async (must `await cookies()`)
- Route groups use parentheses: `(auth)`, `(dashboard)`

---

## File Inventory (73 TS/TSX + 13 SQL)

### Types (`src/types/`)
- `database.ts` — All table types (Organization, UserProfile, Department, SOP, SOPOutput, SOPRevision, ProcessingJob, OnboardingPath, SOPView, QuizAttempt, AdminAuditLog) + union types (UserRole, SOPStatus, etc.) + JSON field types (SOPContent, SOPStep, BrandColors, etc.) + Insert/Update partials
- `sop.ts` — SOP-specific types (SOPDefinition, SOPRole, RACIEntry, SOPPrerequisite, SOPException, QualityAssurance, StepBranch, ProcessIdentificationResult, IdentifiedProcess)

### Supabase Lib (`src/lib/supabase/`)
- `client.ts` — Browser client (singleton pattern, lazy init, throws if env vars missing)
- `server.ts` — Server client (async, uses `await cookies()`, try/catch on setAll for server components)
- `admin.ts` — Service-role client (for webhooks/background jobs only)

### Utils (`src/lib/utils/`)
- `cn.ts` — `clsx` wrapper utility
- `constants.ts` — APP_NAME, PLANS (free/starter/growth/enterprise), SOP_STATUSES, DEPARTMENTS_SUGGESTIONS (by industry), MAX_FILE_SIZE, ACCEPTED_AUDIO/VIDEO/DOCUMENT_FORMATS, ONBOARDING_STEPS

### Hooks (`src/hooks/`)
- `useUser.ts` — Returns `{ user, profile, organization, loading, error }` from Supabase auth
- `useToast.ts` — Toast context with `addToast(message, type, duration?)` and `removeToast(id)`. Exports `ToastProvider` and `useToast` hook. Toast types: `success | error | warning | info`
- `useTheme.ts` — Theme context with `theme`, `toggleTheme()`, `setTheme()`. Reads from localStorage, falls back to system preference. Exports `ThemeProvider` and `useTheme` hook.

### Providers (`src/components/providers/`)
- `ThemeScript.tsx` — Inline `<script>` that reads localStorage before paint to prevent dark mode flash
- `ToastProvider.tsx` — `AppToastProvider` wrapping `ToastProvider` + `ToastRenderer` (fixed bottom-right toast display with icons and dismiss)

### UI Components (`src/components/ui/` — 23 files)
All are production-ready with dark mode, accessibility (aria attributes, keyboard nav), and proper TypeScript types:

| Component | Key Props | Notes |
|-----------|-----------|-------|
| `Button` | variant (primary/secondary/ghost/danger), size (sm/md/lg), loading, href | forwardRef, renders as `<a>` when href provided |
| `Input` | label, error, helperText | forwardRef, aria-invalid, aria-describedby |
| `Textarea` | label, error, helperText | forwardRef |
| `Select` | label, error, options: {value, label}[] | forwardRef, native select |
| `Card` | padding (none/sm/md/lg), hover | Simple wrapper |
| `Modal` | isOpen, onClose, title, size (sm/md/lg/xl) | Portal-based, focus trap, escape key, body scroll lock |
| `ConfirmDialog` | isOpen, onClose, onConfirm, variant (danger/warning/info) | Uses Modal internally |
| `Toast` | id, message, type, duration | Individual toast display |
| `ToastContainer` | (reads from context) | Renders active toasts |
| `Skeleton` | variant (line/circle/card/table), width, height | Animated pulse |
| `EmptyState` | icon, title, description, actionLabel, onAction | Centered layout with CTA |
| `Badge` | variant (default/brand/danger/warning/info/success) | Small pill |
| `Avatar` | src, alt, name, size (sm/md/lg) | Image or initials fallback |
| `Tooltip` | content, position (top/bottom/left/right) | Hover/focus trigger |
| `Dropdown` | trigger, items: {label, onClick, icon?, danger?}[] | Keyboard navigable |
| `Tabs` | tabs: {id, label, content}[], defaultTab | aria tablist/tab/tabpanel |
| `Stepper` | steps: {label}[], currentStep | Numbered circles with lines |
| `FileUpload` | accept, maxSize, onFile, label | Drag-and-drop + click |
| `SearchInput` | value, onChange, placeholder | 300ms debounce, clear button |
| `DataTable` | columns, data, pageSize, onRowClick | Sort + pagination |
| `StatCard` | label, value, trend, trendValue, icon | KPI card |
| `ProgressBar` | value (0-100), variant, showPercent | Horizontal bar |
| `ThemeToggle` | (none) | Sun/Moon icon button |

### Layout Components (`src/components/layout/`)
- `DashboardShell.tsx` — Client component managing sidebar collapse + mobile nav state. Exports `DashboardUser` interface.
- `Sidebar.tsx` — Desktop sidebar with nav links (Dashboard, SOPs, Departments, Onboarding Paths, Analytics, Settings), collapse toggle, user section
- `Header.tsx` — Top header with hamburger (mobile), theme toggle, notifications bell, user dropdown with sign-out
- `MobileNav.tsx` — Slide-out overlay nav, escape key + backdrop close, body scroll lock

### Onboarding (`src/components/onboarding/`)
- `OnboardingWizard.tsx` — 6-step wizard with animation, data collection, save to Supabase on complete
- `OnboardingChecklist.tsx` — Persistent checklist widget (company profile, departments, logo, first SOP, flowchart, invite team)
- `steps/WelcomeStep.tsx` — Greeting + intro
- `steps/CompanySetupStep.tsx` — Company name, industry select, team size. Exports `CompanySetupData` type.
- `steps/BrandingStep.tsx` — Logo upload + color picker with preset swatches. Exports `BrandingData` type.
- `steps/DepartmentsStep.tsx` — Industry-suggested checkboxes + custom add
- `steps/FirstSOPStep.tsx` — Optional brain dump textarea
- `steps/ReadyStep.tsx` — Celebration + CTA buttons

### Departments (`src/components/departments/`)
- `DepartmentCard.tsx` — Card with color indicator, icon, name, badge
- `DepartmentForm.tsx` — React Hook Form + Zod for create/edit (name, description, color, icon select)
- `DepartmentPicker.tsx` — Dropdown select for assigning departments
- `DepartmentsListClient.tsx` — Search + grid display with create modal
- `DepartmentDetailClient.tsx` — Detail view with edit/delete

### Pages & Routes (19 routes total)

**Auth:**
- `/login` — Magic link + Google OAuth, Suspense-wrapped useSearchParams
- `/signup` — Full name + email magic link + Google OAuth
- `/callback` — Exchanges code for session, creates org + profile for new users, redirects to `/onboarding` for first-timers

**Dashboard (protected by layout):**
- `/dashboard` — Stats cards (Total SOPs, Published, In Review, Departments) + recent SOPs list + empty state
- `/sops` — SOP library placeholder with empty state
- `/sops/new` — Input method selector (4 cards, all marked "Coming in Phase 2")
- `/departments` — Department list with search + CRUD
- `/departments/[id]` — Department detail
- `/onboarding-paths` — Placeholder with empty state
- `/analytics` — Placeholder with empty state
- `/settings` — Company profile form (name, industry, team size, email, phone, website, brand color)
- `/settings/billing` — Placeholder
- `/settings/team` — Placeholder
- `/settings/templates` — Placeholder

**Other:**
- `/` — Landing page (hero, features, pricing, footer)
- `/onboarding` — Full-screen 6-step onboarding wizard

**API:**
- `GET/POST /api/departments` — List + create departments (Zod validation, auth check)
- `GET/PATCH/DELETE /api/departments/[id]` — CRUD single department

### Middleware (`src/middleware.ts`)
- Refreshes Supabase auth session on every request
- Public routes: `/`, `/login`, `/signup`, `/callback`, `/share/*`
- Skips API webhooks
- Redirects unauthenticated users to `/login?redirectTo=...`

### Database Migrations (`supabase/migrations/`)
All 12 migrations + seed file:
1. `organizations` — Full schema with billing fields
2. `user_profiles` — References auth.users
3. `departments` — With sort_order, color, icon
4. `sops` — Core entity with JSONB content, all metadata fields
5. `sop_outputs` — Checklist, flowchart, quiz
6. `sop_revisions` — Version history snapshots
7. `processing_jobs` — Async job queue tracking
8. `onboarding_paths` — SOP sequences for onboarding
9. `sop_views` — View tracking
10. `quiz_attempts` — Quiz score tracking
11. `admin_audit_log` — Admin action logging
12. `rls_policies` — RLS on all tables + helper functions (`get_user_org_id()`, `is_superadmin()`) + superadmin bypass + all indexes

---

## Architecture Decisions Made

1. **Supabase browser client uses singleton pattern** — One instance reused across all client components to avoid creating multiple GoTrue clients.
2. **Theme uses class-based dark mode** (`dark` class on `<html>`) with an inline script to prevent flash of wrong theme.
3. **Dashboard layout is the auth gate** — Checks user → profile → org → onboarding status, redirecting as needed. Middleware handles the broad strokes, layout handles the details.
4. **Onboarding wizard saves all data on final step** — Not on each step. Data is held in React state until "Create Your First SOP" or "Go to Dashboard" is clicked.
5. **Placeholder pages for future routes** — All sidebar navigation targets have pages (even if just empty states) to prevent 404s.
6. **No `tailwind.config.js`** — Tailwind v4 uses `@theme inline` in CSS. All custom colors are CSS custom properties.

---

## What Phase 2 Needs to Build

Per the spec, Phase 2 covers **Input Methods (Days 4-7)**:

1. **Input Method Selector** — Update `/sops/new` to link to actual input pages
2. **Text Paste input** — `/sops/new/paste` — Large textarea for brain dumps
3. **Guided Interview** — `/sops/new/guided` — 10 questions, one at a time, voice input per question, save/resume to localStorage + DB
4. **File Upload** — `/sops/new/upload` — Drag-and-drop, format validation for audio/video/documents
5. **Audio Recorder** — MediaRecorder API, waveform visualization, playback
6. **Whisper transcription integration** — Whisper API for audio → text
7. **FFmpeg normalization + chunking** — Railway worker for large files (>25MB)
8. **Processing status component** — Real-time progress with job polling API

### Dependencies to Install for Phase 2
- None of the audio/transcription dependencies are installed yet
- Will need: potentially `wavesurfer.js` or similar for waveform visualization
- OpenAI SDK for Whisper API calls
- Processing job API routes at `/api/process/`, `/api/transcribe/`, `/api/upload/`

### Files to Create/Modify
- `src/app/(dashboard)/sops/new/page.tsx` — UPDATE (remove "Coming in Phase 2" labels, make cards clickable)
- `src/app/(dashboard)/sops/new/guided/page.tsx` — NEW
- `src/app/(dashboard)/sops/new/upload/page.tsx` — NEW
- `src/app/(dashboard)/sops/new/paste/page.tsx` — NEW
- `src/components/input/` — All input method components (InputMethodSelector, AudioRecorder, FileUploader, GuidedInterviewForm, GuidedQuestionCard, TextPasteInput)
- `src/components/sops/ProcessingStatus.tsx` — NEW
- `src/app/api/upload/route.ts` — NEW
- `src/app/api/transcribe/route.ts` + `status/[jobId]/route.ts` — NEW
- `src/app/api/process/status/[jobId]/route.ts` — NEW
- `src/hooks/useJobStatus.ts` — NEW (polling hook)
- `src/lib/transcription/` — Whisper, FFmpeg, post-processing

### Key Patterns to Follow
- Use `getSupabaseBrowserClient()` in client components, `getSupabaseServerClient()` in server components/routes
- `cn()` from `@/lib/utils/cn` for class merging
- `useToast()` from `@/hooks/useToast` for notifications — call `addToast(message, type)`
- All form validation with Zod
- UI components are in `@/components/ui/` — use them, don't recreate
- File types in `@/lib/utils/constants` (ACCEPTED_AUDIO_FORMATS, etc.)
- Processing jobs use the `processing_jobs` table — create a job, poll for status

---

## Build Verification

```
$ npm run build

▲ Next.js 16.1.6 (Turbopack)
✓ Compiled successfully in 2.1s
✓ Generating static pages (19/19)

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /analytics
├ ƒ /api/departments
├ ƒ /api/departments/[id]
├ ƒ /callback
├ ƒ /dashboard
├ ƒ /departments
├ ƒ /departments/[id]
├ ○ /login
├ ○ /onboarding
├ ƒ /onboarding-paths
├ ƒ /settings
├ ƒ /settings/billing
├ ƒ /settings/team
├ ƒ /settings/templates
├ ○ /signup
├ ƒ /sops
└ ƒ /sops/new

0 TypeScript errors, 0 ESLint errors
```
