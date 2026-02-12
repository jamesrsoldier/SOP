import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { UserProfile, Organization } from '@/types/database';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await getSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    redirect('/onboarding');
  }

  const userProfile = profile as UserProfile;

  // Fetch organization
  let organization: Organization | null = null;
  if (userProfile.org_id) {
    const { data: org } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', userProfile.org_id)
      .single();

    organization = org as Organization | null;
  }

  // Check onboarding status
  if (organization && !organization.onboarding_completed) {
    redirect('/onboarding');
  }

  return (
    <DashboardShell
      user={{
        id: user.id,
        email: user.email ?? '',
        avatarUrl: userProfile.avatar_url,
        fullName: userProfile.full_name ?? 'User',
        role: userProfile.role,
      }}
      orgName={organization?.name ?? 'My Organization'}
    >
      {children}
    </DashboardShell>
  );
}
