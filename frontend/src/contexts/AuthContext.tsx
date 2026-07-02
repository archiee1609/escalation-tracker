import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import type { StaffRow } from '@/types/database.types';
import { friendlyAuthError } from '@/utils/validation';

interface AuthContextValue {
  /** True while the initial session is being restored from storage. */
  initializing: boolean;
  session: Session | null;
  user: User | null;
  /** The matching row in public.staff — null until it has loaded. */
  staffProfile: StaffRow | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initializing, setInitializing] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [staffProfile, setStaffProfile] = useState<StaffRow | null>(null);

  // Load the public.staff row for the signed-in user. Separate from the
  // auth session itself because auth.users and public.staff are two
  // different tables — we never assume auth success implies profile data.
  async function loadStaffProfile(userId: string) {
    const { data, error } = await supabase
      .from('staff')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[AuthContext] Failed to load staff profile:', error.message);
      setStaffProfile(null);
      return;
    }
    setStaffProfile(data ?? null);
  }

  useEffect(() => {
    let isMounted = true;

    // 1. Restore any existing session on first load.
    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      setSession(data.session);
      if (data.session?.user) {
        loadStaffProfile(data.session.user.id).finally(() => {
          if (isMounted) setInitializing(false);
        });
      } else {
        setInitializing(false);
      }
    });

    // 2. Subscribe to future auth changes (login, logout, token refresh)
    //    so state stays correct even if the session changes in another tab.
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!isMounted) return;
      setSession(newSession);
      if (newSession?.user) {
        loadStaffProfile(newSession.user.id);
      } else {
        setStaffProfile(null);
      }
    });

    return () => {
      isMounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function signIn(email: string, password: string): Promise<{ error: string | null }> {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { error: friendlyAuthError(error.message) };
    }
    return { error: null };
  }

  async function signOut(): Promise<void> {
    await supabase.auth.signOut();
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      initializing,
      session,
      user: session?.user ?? null,
      staffProfile,
      isAuthenticated: Boolean(session?.user),
      signIn,
      signOut,
    }),
    [initializing, session, staffProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an <AuthProvider>.');
  }
  return ctx;
}
