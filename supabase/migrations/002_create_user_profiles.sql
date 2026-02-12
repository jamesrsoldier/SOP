-- Migration: 002_create_user_profiles
-- Description: Create user_profiles table linked to Supabase auth.users

CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    full_name VARCHAR(255),
    avatar_url TEXT,
    role VARCHAR(50) DEFAULT 'admin',
    is_superadmin BOOLEAN DEFAULT false,
    onboarding_tooltips_seen JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for looking up users by org
CREATE INDEX idx_user_profiles_org ON user_profiles(org_id);
