import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Check if user profile exists, if not create one + org
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('id', user.id)
          .single();

        if (!profile) {
          // Create organization
          const orgName = user.user_metadata?.full_name
            ? `${user.user_metadata.full_name}'s Organization`
            : 'My Organization';

          const { data: org } = await supabase
            .from('organizations')
            .insert({ name: orgName })
            .select('id')
            .single();

          if (org) {
            await supabase.from('user_profiles').insert({
              id: user.id,
              org_id: org.id,
              full_name:
                user.user_metadata?.full_name ||
                user.email?.split('@')[0] ||
                'User',
              role: 'admin',
            });
          }

          return NextResponse.redirect(`${origin}/onboarding`);
        }
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
