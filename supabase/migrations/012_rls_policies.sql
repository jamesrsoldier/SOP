-- Migration: 012_rls_policies
-- Description: Enable RLS on all tables, create helper functions, and define access policies

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Returns the org_id for the currently authenticated user
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS UUID AS $$
    SELECT org_id FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Returns true if the currently authenticated user is a superadmin
CREATE OR REPLACE FUNCTION is_superadmin()
RETURNS BOOLEAN AS $$
    SELECT COALESCE(
        (SELECT is_superadmin FROM user_profiles WHERE id = auth.uid()),
        false
    );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Returns the role of the currently authenticated user
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS VARCHAR AS $$
    SELECT role FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================================

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE sops ENABLE ROW LEVEL SECURITY;
ALTER TABLE sop_outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sop_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE sop_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_log ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ORGANIZATIONS POLICIES
-- ============================================================================

-- Users can view their own organization
CREATE POLICY "organizations_select_own"
    ON organizations FOR SELECT
    USING (id = get_user_org_id());

-- Superadmins can view all organizations
CREATE POLICY "organizations_select_superadmin"
    ON organizations FOR SELECT
    USING (is_superadmin());

-- Users can insert their own organization (during signup)
CREATE POLICY "organizations_insert"
    ON organizations FOR INSERT
    WITH CHECK (true);

-- Users can update their own organization
CREATE POLICY "organizations_update_own"
    ON organizations FOR UPDATE
    USING (id = get_user_org_id())
    WITH CHECK (id = get_user_org_id());

-- Only admins can delete their own organization
CREATE POLICY "organizations_delete_admin"
    ON organizations FOR DELETE
    USING (id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- USER_PROFILES POLICIES
-- ============================================================================

-- Users can view profiles in their own org
CREATE POLICY "user_profiles_select_own_org"
    ON user_profiles FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all profiles
CREATE POLICY "user_profiles_select_superadmin"
    ON user_profiles FOR SELECT
    USING (is_superadmin());

-- Users can insert their own profile
CREATE POLICY "user_profiles_insert_own"
    ON user_profiles FOR INSERT
    WITH CHECK (id = auth.uid());

-- Users can update their own profile
CREATE POLICY "user_profiles_update_own"
    ON user_profiles FOR UPDATE
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- Admins can update profiles in their org (e.g., changing roles)
CREATE POLICY "user_profiles_update_admin"
    ON user_profiles FOR UPDATE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin')
    WITH CHECK (org_id = get_user_org_id());

-- Admins can delete profiles in their org
CREATE POLICY "user_profiles_delete_admin"
    ON user_profiles FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- DEPARTMENTS POLICIES
-- ============================================================================

-- Users can view departments in their org
CREATE POLICY "departments_select_own_org"
    ON departments FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all departments
CREATE POLICY "departments_select_superadmin"
    ON departments FOR SELECT
    USING (is_superadmin());

-- Users can insert departments for their org
CREATE POLICY "departments_insert_own_org"
    ON departments FOR INSERT
    WITH CHECK (org_id = get_user_org_id());

-- Users can update departments in their org
CREATE POLICY "departments_update_own_org"
    ON departments FOR UPDATE
    USING (org_id = get_user_org_id())
    WITH CHECK (org_id = get_user_org_id());

-- Admins can delete departments in their org
CREATE POLICY "departments_delete_admin"
    ON departments FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- SOPS POLICIES
-- ============================================================================

-- Users can view SOPs in their org
CREATE POLICY "sops_select_own_org"
    ON sops FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all SOPs
CREATE POLICY "sops_select_superadmin"
    ON sops FOR SELECT
    USING (is_superadmin());

-- Public share link access: anyone can view a SOP if they have the share_id
-- (handled at the API level via share_id lookup, no auth required)

-- Users can insert SOPs for their org
CREATE POLICY "sops_insert_own_org"
    ON sops FOR INSERT
    WITH CHECK (org_id = get_user_org_id());

-- Users can update SOPs in their org
CREATE POLICY "sops_update_own_org"
    ON sops FOR UPDATE
    USING (org_id = get_user_org_id())
    WITH CHECK (org_id = get_user_org_id());

-- Admins can delete SOPs in their org
CREATE POLICY "sops_delete_admin"
    ON sops FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- SOP_OUTPUTS POLICIES
-- ============================================================================

-- Users can view outputs in their org
CREATE POLICY "sop_outputs_select_own_org"
    ON sop_outputs FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all outputs
CREATE POLICY "sop_outputs_select_superadmin"
    ON sop_outputs FOR SELECT
    USING (is_superadmin());

-- Users can insert outputs for their org
CREATE POLICY "sop_outputs_insert_own_org"
    ON sop_outputs FOR INSERT
    WITH CHECK (org_id = get_user_org_id());

-- Users can update outputs in their org
CREATE POLICY "sop_outputs_update_own_org"
    ON sop_outputs FOR UPDATE
    USING (org_id = get_user_org_id())
    WITH CHECK (org_id = get_user_org_id());

-- Admins can delete outputs in their org
CREATE POLICY "sop_outputs_delete_admin"
    ON sop_outputs FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- SOP_REVISIONS POLICIES
-- ============================================================================

-- Users can view revisions in their org
CREATE POLICY "sop_revisions_select_own_org"
    ON sop_revisions FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all revisions
CREATE POLICY "sop_revisions_select_superadmin"
    ON sop_revisions FOR SELECT
    USING (is_superadmin());

-- Users can insert revisions for their org
CREATE POLICY "sop_revisions_insert_own_org"
    ON sop_revisions FOR INSERT
    WITH CHECK (org_id = get_user_org_id());

-- Users can update revisions in their org
CREATE POLICY "sop_revisions_update_own_org"
    ON sop_revisions FOR UPDATE
    USING (org_id = get_user_org_id())
    WITH CHECK (org_id = get_user_org_id());

-- Admins can delete revisions in their org
CREATE POLICY "sop_revisions_delete_admin"
    ON sop_revisions FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- PROCESSING_JOBS POLICIES
-- ============================================================================

-- Users can view jobs in their org
CREATE POLICY "processing_jobs_select_own_org"
    ON processing_jobs FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all jobs
CREATE POLICY "processing_jobs_select_superadmin"
    ON processing_jobs FOR SELECT
    USING (is_superadmin());

-- Users can insert jobs for their org
CREATE POLICY "processing_jobs_insert_own_org"
    ON processing_jobs FOR INSERT
    WITH CHECK (org_id = get_user_org_id());

-- Users can update jobs in their org
CREATE POLICY "processing_jobs_update_own_org"
    ON processing_jobs FOR UPDATE
    USING (org_id = get_user_org_id())
    WITH CHECK (org_id = get_user_org_id());

-- Admins can delete jobs in their org
CREATE POLICY "processing_jobs_delete_admin"
    ON processing_jobs FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- ONBOARDING_PATHS POLICIES
-- ============================================================================

-- Users can view onboarding paths in their org
CREATE POLICY "onboarding_paths_select_own_org"
    ON onboarding_paths FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all onboarding paths
CREATE POLICY "onboarding_paths_select_superadmin"
    ON onboarding_paths FOR SELECT
    USING (is_superadmin());

-- Users can insert onboarding paths for their org
CREATE POLICY "onboarding_paths_insert_own_org"
    ON onboarding_paths FOR INSERT
    WITH CHECK (org_id = get_user_org_id());

-- Users can update onboarding paths in their org
CREATE POLICY "onboarding_paths_update_own_org"
    ON onboarding_paths FOR UPDATE
    USING (org_id = get_user_org_id())
    WITH CHECK (org_id = get_user_org_id());

-- Admins can delete onboarding paths in their org
CREATE POLICY "onboarding_paths_delete_admin"
    ON onboarding_paths FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- SOP_VIEWS POLICIES
-- No RLS restrictions: public share access requires anonymous inserts/reads
-- ============================================================================

-- Anyone can insert a view record (for share link tracking)
CREATE POLICY "sop_views_insert_public"
    ON sop_views FOR INSERT
    WITH CHECK (true);

-- Anyone can read view records (for analytics)
CREATE POLICY "sop_views_select_public"
    ON sop_views FOR SELECT
    USING (true);

-- ============================================================================
-- QUIZ_ATTEMPTS POLICIES
-- ============================================================================

-- Users can view quiz attempts in their org
CREATE POLICY "quiz_attempts_select_own_org"
    ON quiz_attempts FOR SELECT
    USING (org_id = get_user_org_id());

-- Superadmins can view all quiz attempts
CREATE POLICY "quiz_attempts_select_superadmin"
    ON quiz_attempts FOR SELECT
    USING (is_superadmin());

-- Users can insert quiz attempts for their org
CREATE POLICY "quiz_attempts_insert_own_org"
    ON quiz_attempts FOR INSERT
    WITH CHECK (org_id = get_user_org_id());

-- Users can update their own quiz attempts
CREATE POLICY "quiz_attempts_update_own"
    ON quiz_attempts FOR UPDATE
    USING (user_id = auth.uid() AND org_id = get_user_org_id())
    WITH CHECK (user_id = auth.uid() AND org_id = get_user_org_id());

-- Admins can delete quiz attempts in their org
CREATE POLICY "quiz_attempts_delete_admin"
    ON quiz_attempts FOR DELETE
    USING (org_id = get_user_org_id() AND get_user_role() = 'admin');

-- ============================================================================
-- ADMIN_AUDIT_LOG POLICIES
-- ============================================================================

-- Only superadmins can view audit logs
CREATE POLICY "admin_audit_log_select_superadmin"
    ON admin_audit_log FOR SELECT
    USING (is_superadmin());

-- Only superadmins can insert audit log entries
CREATE POLICY "admin_audit_log_insert_superadmin"
    ON admin_audit_log FOR INSERT
    WITH CHECK (is_superadmin());

-- No UPDATE or DELETE on audit logs (immutable)
