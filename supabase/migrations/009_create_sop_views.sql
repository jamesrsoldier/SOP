-- Migration: 009_create_sop_views
-- Description: Create sop_views table for tracking SOP view analytics (supports anonymous share link views)

CREATE TABLE sop_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sop_id UUID NOT NULL REFERENCES sops(id) ON DELETE CASCADE,
    viewer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    share_link BOOLEAN DEFAULT false,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    duration_seconds INTEGER
);

CREATE INDEX idx_views_sop ON sop_views(sop_id);
