-- Migration: 004_create_sops
-- Description: Create the main SOPs table with all fields

CREATE TABLE sops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    title VARCHAR(500) NOT NULL,
    document_id VARCHAR(50),
    version INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'draft',
    content JSONB,
    raw_input_type VARCHAR(20),
    raw_input_url TEXT,
    transcript TEXT,
    transcript_speakers JSONB,
    process_owner VARCHAR(255),
    process_frequency VARCHAR(100),
    estimated_duration VARCHAR(100),
    review_date DATE,
    share_id VARCHAR(50) UNIQUE,
    tags TEXT[],
    clarifications_needed JSONB,
    docx_url TEXT,
    pdf_url TEXT,
    flowchart_svg TEXT,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for the sops table
CREATE INDEX idx_sops_org ON sops(org_id);
CREATE INDEX idx_sops_status ON sops(org_id, status);
CREATE INDEX idx_sops_department ON sops(org_id, department_id);
CREATE INDEX idx_sops_share ON sops(share_id);
CREATE INDEX idx_sops_search ON sops USING gin(to_tsvector('english', title));
CREATE INDEX idx_sops_tags ON sops USING gin(tags);

CREATE TRIGGER update_sops_updated_at
    BEFORE UPDATE ON sops
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
