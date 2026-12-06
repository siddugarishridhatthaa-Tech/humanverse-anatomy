import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { useLearning } from './LearningContext';

interface AuthContextValue {
  user: User | null;
  isGuest: boolean;
  supabaseReady: boolean;
  loading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string, displayName: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  continueAsGuest: (name?: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setActiveUserId } = useLearning();
  const [user, setUser] = useState<User | null>(null);
  const [guestName, setGuestName] = useState<string>('Guest Explorer');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) {
        setActiveUserId(u.id, (u.user_metadata?.display_name as string) || u.email?.split('@')[0], u.email);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        setActiveUserId(u.id, (u.user_metadata?.display_name as string) || u.email?.split('@')[0], u.email);
      } else {
        setActiveUserId(null);
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [setActiveUserId]);

  const signIn = async (email: string, password: string) => {
    setAuthError(null);
    if (!supabase) {
      setAuthError('Supabase credentials are not configured yet in .env; Guest Mode is active.');
      return false;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setAuthError(error.message);
      return false;
    }
    return true;
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    setAuthError(null);
    if (!supabase) {
      setAuthError('Supabase credentials are not configured yet in .env; Guest Mode is active.');
      return false;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    setLoading(false);
    if (error) {
      setAuthError(error.message);
      return false;
    }
    return true;
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setActiveUserId(null);
  };

  const continueAsGuest = (name?: string) => {
    if (name) setGuestName(name);
    setAuthError(null);
    setActiveUserId(null, name || guestName);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isGuest: !user,
        supabaseReady: isSupabaseConfigured,
        loading,
        authError,
        signIn,
        signUp,
        signOut,
        continueAsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
