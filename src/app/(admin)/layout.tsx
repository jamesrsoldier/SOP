import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { UserProfile } from '@/types/database';
import { AdminShell } from '@/components/layout/AdminShell';

export default async function AdminLayout({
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

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    redirect('/login');
  }

  const userProfile = profile as UserProfile;

  if (!userProfile.is_superadmin) {
    redirect('/dashboard');
  }

  return (
    <AdminShell
      user={{
        fullName: userProfile.full_name ?? 'Admin',
        email: user.email ?? '',
      }}
    >
      {children}
    </AdminShell>
  );
}
