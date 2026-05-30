"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import {
  getSupabaseBrowserClient,
  supabaseConfigured,
} from "@/lib/supabase/client";
import { ensureUserProfile } from "@/lib/supabase/products";

type AuthContextValue = {
  isLoading: boolean;
  session: Session | null;
  signOut: () => Promise<void>;
  supabaseConfigured: boolean;
  user: User | null;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(supabaseConfigured);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      return;
    }

    const client = supabase;
    let isMounted = true;

    async function syncSession() {
      const {
        data: { session: currentSession },
      } = await client.auth.getSession();

      if (!isMounted) {
        return;
      }

      setSession(currentSession ?? null);

      if (currentSession?.user) {
        await ensureUserProfile(currentSession.user.id, currentSession.user.email);
      }

      setIsLoading(false);
    }

    void syncSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession ?? null);
      setIsLoading(false);

      if (currentSession?.user) {
        void ensureUserProfile(currentSession.user.id, currentSession.user.email);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      session,
      signOut: async () => {
        const supabase = getSupabaseBrowserClient();

        if (!supabase) {
          return;
        }

        await supabase.auth.signOut();
      },
      supabaseConfigured,
      user: session?.user ?? null,
    }),
    [isLoading, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
