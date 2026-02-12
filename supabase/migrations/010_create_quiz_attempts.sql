-- Migration: 010_create_quiz_attempts
-- Description: Create quiz_attempts table for tracking quiz completions

CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sop_output_id UUID NOT NULL REFERENCES sop_outputs(id) ON DELETE CASCADE,
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    score_percent INTEGER,
    answers JSONB,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_quiz_output ON quiz_attempts(sop_output_id);
