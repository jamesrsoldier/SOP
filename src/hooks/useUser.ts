'use client'

import { useState, useEffect, useCallback } from 'react'
import type { User, AuthChangeEvent, Session } from '@supabase/supabase-js'
import type { UserProfile, Organization } from '@/types/database'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'

interface UseUserState {
  user: User | null
  profile: UserProfile | null
  organization: Organization | null
  loading: boolean
  error: string | null
}

interface UseUserReturn extends UseUserState {
  refresh: () => Promise<void>
}

export function useUser(): UseUserReturn {
  const [state, setState] = useState<UseUserState>({
    user: null,
    profile: null,
    organization: null,
    loading: true,
    error: null,
  })

  const fetchUserData = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))

    try {
      const supabase = getSupabaseBrowserClient()

      const { data: authData, error: authError } = await supabase.auth.getUser()

      if (authError || !authData.user) {
        setState({
          user: null,
          profile: null,
          organization: null,
          loading: false,
          error: authError?.message ?? null,
        })
        return
      }

      const authUser = authData.user

      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()

      if (profileError) {
        setState({
          user: authUser,
          profile: null,
          organization: null,
          loading: false,
          error: `Failed to load profile: ${profileError.message}`,
        })
        return
      }

      const profile = profileData as UserProfile

      let organization: Organization | null = null

      if (profile.org_id) {
        const { data: orgData, error: orgError } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', profile.org_id)
          .single()

        if (orgError) {
          setState({
            user: authUser,
            profile,
            organization: null,
            loading: false,
            error: `Failed to load organization: ${orgError.message}`,
          })
          return
        }

        organization = orgData as Organization
      }

      setState({
        user: authUser,
        profile,
        organization,
        loading: false,
        error: null,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred'
      setState({
        user: null,
        profile: null,
        organization: null,
        loading: false,
        error: message,
      })
    }
  }, [])

  useEffect(() => {
    fetchUserData()

    const supabase = getSupabaseBrowserClient()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (session?.user) {
        fetchUserData()
      } else {
        setState({
          user: null,
          profile: null,
          organization: null,
          loading: false,
          error: null,
        })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [fetchUserData])

  return {
    ...state,
    refresh: fetchUserData,
  }
}
