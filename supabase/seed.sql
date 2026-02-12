-- Seed data for SOPforge
-- Description: Insert test organization and default departments

-- Insert test organization
INSERT INTO organizations (
    id,
    name,
    industry,
    team_size,
    brand_colors,
    subscription_plan,
    subscription_status,
    onboarding_completed,
    onboarding_step
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'SOPforge Demo Company',
    'Technology',
    25,
    '{"primary": "#10B981", "secondary": "#059669", "accent": "#F59E0B"}',
    'free',
    'active',
    false,
    'welcome'
);

-- Insert suggested departments for the test organization
INSERT INTO departments (org_id, name, description, color, icon) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Sales', 'Sales processes and customer acquisition workflows', '#3B82F6', 'trending-up'),
    ('00000000-0000-0000-0000-000000000001', 'Operations', 'Day-to-day operational procedures and logistics', '#10B981', 'settings'),
    ('00000000-0000-0000-0000-000000000001', 'Support', 'Customer support and service desk procedures', '#F59E0B', 'headphones'),
    ('00000000-0000-0000-0000-000000000001', 'Finance', 'Financial processes, billing, and accounting workflows', '#EF4444', 'dollar-sign'),
    ('00000000-0000-0000-0000-000000000001', 'HR', 'Human resources, hiring, and employee management', '#8B5CF6', 'users'),
    ('00000000-0000-0000-0000-000000000001', 'Marketing', 'Marketing campaigns, content creation, and branding', '#EC4899', 'megaphone'),
    ('00000000-0000-0000-0000-000000000001', 'IT', 'Information technology, infrastructure, and security', '#6366F1', 'monitor'),
    ('00000000-0000-0000-0000-000000000001', 'Fulfillment', 'Order fulfillment, shipping, and inventory management', '#14B8A6', 'package');
