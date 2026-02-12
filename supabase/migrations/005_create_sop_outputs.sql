-- Migration: 005_create_sop_outputs
-- Description: Create sop_outputs table for generated output variants (quiz, checklist, flowchart, etc.)

CREATE TABLE sop_outputs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sop_id UUID NOT NULL REFERENCES sops(id) ON DELETE CASCADE,
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    output_type VARCHAR(50) NOT NULL,
    content JSONB,
    file_url TEXT,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_outputs_sop ON sop_outputs(sop_id);

CREATE TRIGGER update_sop_outputs_updated_at
    BEFORE UPDATE ON sop_outputs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
