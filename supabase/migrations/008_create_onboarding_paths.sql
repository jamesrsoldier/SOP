-- Migration: 008_create_onboarding_paths
-- Description: Create onboarding_paths table for structured SOP learning sequences

CREATE TABLE onboarding_paths (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    sop_sequence JSONB,
    total_estimated_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_onboarding_paths_org ON onboarding_paths(org_id);

CREATE TRIGGER update_onboarding_paths_updated_at
    BEFORE UPDATE ON onboarding_paths
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
